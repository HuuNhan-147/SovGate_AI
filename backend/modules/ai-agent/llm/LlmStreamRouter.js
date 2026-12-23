// backend/modules/ai-agent/llm/LlmStreamRouter.js
// Bộ điều phối Sovereign-First: Ưu tiên VNPT GenAI khi có VNPT_AI_API_KEY.
// Bọc ReversiblePiiVault ngay tại tầng Router trước khi fallback sang Gemini/OpenAI
// để đảm bảo tuyệt đối không rò PII thô ra đám mây bên ngoài (Nghị định 13/2023/NĐ-CP).

import GeminiStreamClient from './GeminiStreamClient.js';
import OpenAIStreamClient from './OpenAIStreamClient.js';
import VnptStreamClient from './VnptStreamClient.js';
import { createPiiVault } from '../../../services/ReversiblePiiVault.js';

function maskContentsWithVault(contents, vault) {
  if (!Array.isArray(contents)) return contents;
  return contents.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const cloned = { ...item };
    if (typeof cloned.content === 'string') {
      cloned.content = vault.maskText(cloned.content);
    }
    if (Array.isArray(cloned.parts)) {
      cloned.parts = cloned.parts.map((part) => {
        if (part && typeof part.text === 'string') {
          return { ...part, text: vault.maskText(part.text) };
        }
        return part;
      });
    }
    return cloned;
  });
}

export class LlmStreamRouter {
  constructor() {
    this.vnptClient = new VnptStreamClient();
    this.geminiClient = new GeminiStreamClient();
    this.openaiClient = new OpenAIStreamClient();
  }

  /**
   * Xác định provider tương ứng dựa vào tên model
   */
  detectProvider(modelName = '') {
    const m = (modelName || '').toLowerCase().trim();
    if (!m || m === 'auto') return 'auto';
    if (m.startsWith('vnpt') || m.startsWith('sovereign')) {
      return 'vnpt';
    }
    if (m.startsWith('gpt-') || m.startsWith('o1-') || m.startsWith('o3-') || m.startsWith('chatgpt-')) {
      return 'openai';
    }
    if (m.startsWith('gemini-')) {
      return 'gemini';
    }
    return 'gemini';
  }

  /**
   * Gọi external client (Gemini / OpenAI) qua lớp bảo vệ ReversiblePiiVault + Holdback Stream Unmasker
   */
  async _invokeProtectedCloudClient(client, contents, functionDeclarations, systemInstruction, onChunk, signal, targetModel) {
    const vault = createPiiVault();
    try {
      const maskedContents = maskContentsWithVault(contents, vault);
      const maskedSystem = typeof systemInstruction === 'string' ? vault.maskText(systemInstruction) : systemInstruction;
      const unmasker = onChunk ? vault.createStreamUnmasker(onChunk) : null;
      const wrappedOnChunk = unmasker ? (delta) => unmasker.push(delta) : null;

      const result = await client.streamGenerateContent(
        maskedContents,
        functionDeclarations,
        maskedSystem,
        wrappedOnChunk,
        signal,
        targetModel
      );

      if (unmasker) unmasker.flush();

      if (result && typeof result === 'object') {
        return {
          ...result,
          text: typeof result.text === 'string' ? vault.unmask(result.text) : result.text,
          functionCalls: Array.isArray(result.functionCalls) ? vault.unmask(result.functionCalls) : result.functionCalls,
          piiMaskSummary: vault.getSummary(),
        };
      }
      return result;
    } finally {
      vault.destroy();
    }
  }

  /**
   * Điều phối stream gọi LLM theo đúng provider yêu cầu
   * Ưu tiên VNPT GenAI khi có VNPT_AI_API_KEY, tự động Fallback liên đám mây (VNPT -> Gemini -> OpenAI) có che PII 100%
   */
  async streamGenerateContent(contents, functionDeclarations = [], systemInstruction = '', onChunk = null, signal = null, requestedModel = null) {
    const provider = this.detectProvider(requestedModel);

    // 0. Chỉ định rõ VNPT GenAI (đã tích hợp PII Vault nội bộ)
    if (provider === 'vnpt') {
      return await this.vnptClient.streamGenerateContent(
        contents,
        functionDeclarations,
        systemInstruction,
        onChunk,
        signal,
        requestedModel
      );
    }

    // 1. Chỉ định rõ OpenAI (bọc PII Vault trước khi gửi)
    if (provider === 'openai') {
      return await this._invokeProtectedCloudClient(
        this.openaiClient,
        contents,
        functionDeclarations,
        systemInstruction,
        onChunk,
        signal,
        requestedModel
      );
    }

    // 2. Chỉ định rõ Gemini (bọc PII Vault trước khi gửi)
    if (provider === 'gemini') {
      return await this._invokeProtectedCloudClient(
        this.geminiClient,
        contents,
        functionDeclarations,
        systemInstruction,
        onChunk,
        signal,
        requestedModel
      );
    }

    // 3. Chế độ Tự động (Sovereign-First Auto Resilient)
    if (this.vnptClient.isConfigured()) {
      try {
        return await this.vnptClient.streamGenerateContent(
          contents,
          functionDeclarations,
          systemInstruction,
          onChunk,
          signal,
          'auto'
        );
      } catch (vnptError) {
        if (signal?.aborted || vnptError?.emittedAny) {
          throw vnptError;
        }
        console.warn('⚠️ [LlmStreamRouter] VNPT AI Gateway tạm thời gián đoạn, chuyển sang Fallback Cluster (có PII Vault):', vnptError.message);
      }
    }

    // Fallback sang Gemini (có bọc PII Vault)
    try {
      return await this._invokeProtectedCloudClient(
        this.geminiClient,
        contents,
        functionDeclarations,
        systemInstruction,
        onChunk,
        signal,
        'auto'
      );
    } catch (geminiError) {
      if (signal?.aborted || geminiError?.emittedAny) {
        throw geminiError;
      }
      console.warn('⚠️ [LlmStreamRouter] Toàn bộ cluster Gemini bị quá tải/lỗi. Tự động kích hoạt OpenAI Fallback Cluster (có PII Vault)...');

      return await this._invokeProtectedCloudClient(
        this.openaiClient,
        contents,
        functionDeclarations,
        systemInstruction,
        onChunk,
        signal,
        'gpt-4o-mini'
      );
    }
  }
}

export default LlmStreamRouter;
