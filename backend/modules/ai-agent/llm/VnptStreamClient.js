// backend/modules/ai-agent/llm/VnptStreamClient.js
// Client kết nối VNPT AI Gateway (VNPT GenAI — chuẩn OpenAI-compatible)
// Hỗ trợ: Streaming SSE thật kèm PII Holdback Buffer + OpenAI Tool Calling + Structured JSON Extraction (kèm retry)
// Tích hợp sẵn Reversible PII Token Vault cho cả systemInstruction và user messages.

import axios from 'axios';
import { createPiiVault } from '../../../services/ReversiblePiiVault.js';

export class VnptStreamClient {
  constructor() {
    this.gatewayUrl = (process.env.VNPT_AI_GATEWAY_URL || 'https://api.vnptai.io').replace(/\/+$/, '');
    this.apiKey = (process.env.VNPT_AI_API_KEY || '').trim();
    this.defaultModel = (process.env.VNPT_GENAI_MODEL || 'vnpt-genai-default').trim();
  }

  isConfigured() {
    return Boolean(this.apiKey && this.gatewayUrl);
  }

  _buildChatEndpoint() {
    if (this.gatewayUrl.endsWith('/v1/chat/completions') || this.gatewayUrl.endsWith('/chat/completions')) {
      return this.gatewayUrl;
    }
    return `${this.gatewayUrl}/v1/chat/completions`;
  }

  _convertContentsToMessages(contents = [], systemInstruction = '', vault = null) {
    const messages = [];
    if (systemInstruction) {
      messages.push({
        role: 'system',
        content: vault ? vault.maskText(systemInstruction) : systemInstruction,
      });
    }
    for (const item of contents || []) {
      const role = item.role === 'model' || item.role === 'assistant' ? 'assistant' : 'user';
      const parts = Array.isArray(item.parts) ? item.parts : [{ text: item.content || '' }];
      const rawText = parts.map((p) => p?.text || '').filter(Boolean).join('\n');
      if (!rawText) continue;
      messages.push({
        role,
        content: vault ? vault.maskText(rawText) : rawText,
      });
    }
    return messages;
  }

  _convertTools(functionDeclarations = []) {
    if (!Array.isArray(functionDeclarations) || functionDeclarations.length === 0) return undefined;
    return functionDeclarations.map((fn) => ({
      type: 'function',
      function: {
        name: fn.name,
        description: fn.description || '',
        parameters: fn.parameters || { type: 'object', properties: {} },
      },
    }));
  }

  /**
   * Đọc SSE ReadableStream kèm Holdback Buffer giải mã [PII_*] an toàn khi token bị cắt ngang qua nhiều chunk
   */
  async _consumeSseStream(readableStream, vault, onChunk) {
    let fullText = '';
    let buffer = '';
    let emittedAny = false;

    const unmasker = vault.createStreamUnmasker((cleanPiece) => {
      if (cleanPiece) {
        emittedAny = true;
        fullText += cleanPiece;
        if (onChunk) onChunk(cleanPiece);
      }
    });

    const processLine = (line) => {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) return;
      const dataStr = trimmed.slice(5).trim();
      if (dataStr === '[DONE]') return;
      try {
        const parsed = JSON.parse(dataStr);
        const delta = parsed?.choices?.[0]?.delta?.content || '';
        if (delta) {
          unmasker.push(delta);
        }
      } catch {
        // Bỏ qua chunk JSON chưa hoàn chỉnh
      }
    };

    await new Promise((resolve, reject) => {
      readableStream.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          processLine(line);
        }
      });
      readableStream.on('end', () => {
        // Parse nốt dữ liệu còn dư trong buffer nếu chunk cuối không kết thúc bằng '\n'
        if (buffer.trim()) {
          processLine(buffer);
          buffer = '';
        }
        unmasker.flush();
        if (!fullText) {
          const emptyErr = new Error('VNPT SSE stream kết thúc nhưng không nhận được nội dung SSE hợp lệ.');
          emptyErr.emittedAny = emittedAny;
          return reject(emptyErr);
        }
        resolve();
      });
      readableStream.on('error', (err) => {
        err.emittedAny = emittedAny;
        reject(err);
      });
    });

    return { fullText, emittedAny };
  }

  /**
   * Gọi VNPT GenAI hỗ trợ OpenAI-compatible Tool Calling & Streaming SSE
   */
  async streamGenerateContent(
    contents,
    functionDeclarations = [],
    systemInstruction = '',
    onChunk = null,
    signal = null,
    requestedModel = null
  ) {
    if (!this.isConfigured()) {
      throw new Error('VNPT_AI_API_KEY chưa được cấu hình trong .env');
    }

    const vault = createPiiVault();
    try {
      const model = requestedModel && requestedModel !== 'auto' ? requestedModel : this.defaultModel;
      const messages = this._convertContentsToMessages(contents, systemInstruction, vault);
      const tools = this._convertTools(functionDeclarations);

      const useStream = !tools && Boolean(onChunk);
      const payload = {
        model,
        messages,
        temperature: 0.2,
        stream: useStream,
        ...(tools ? { tools, tool_choice: 'auto' } : {}),
      };

      if (useStream) {
        try {
          const streamRes = await axios.post(this._buildChatEndpoint(), payload, {
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
            },
            responseType: 'stream',
            timeout: Number(process.env.VNPT_AI_TIMEOUT_MS || 20000),
            signal,
          });

          const { fullText } = await this._consumeSseStream(streamRes.data, vault, onChunk);

          return {
            text: fullText,
            functionCalls: [],
            modelUsed: `vnpt:${model}`,
            piiMaskSummary: vault.getSummary(),
          };
        } catch (streamErr) {
          // Không fallback non-stream nếu đã emit một phần chunk ra client (tránh lặp nội dung)
          if (signal?.aborted || streamErr?.emittedAny) throw streamErr;
          console.warn('⚠️ [VnptStreamClient] SSE stream thất bại trước khi emit chunk, fallback sang non-stream:', streamErr.message);
        }
      }

      const response = await axios.post(
        this._buildChatEndpoint(),
        { ...payload, stream: false },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: Number(process.env.VNPT_AI_TIMEOUT_MS || 20000),
          signal,
        }
      );

      const messageObj = response?.data?.choices?.[0]?.message || {};
      const rawReply = messageObj.content || '';
      const unmaskedReply = vault.unmask(rawReply);

      const rawToolCalls = Array.isArray(messageObj.tool_calls) ? messageObj.tool_calls : [];
      const functionCalls = rawToolCalls
        .filter((tc) => tc?.function?.name)
        .map((tc) => {
          let parsedArgs = {};
          try {
            parsedArgs = JSON.parse(tc.function.arguments || '{}');
          } catch {
            parsedArgs = {};
          }
          return {
            name: tc.function.name,
            args: vault.unmask(parsedArgs),
          };
        });

      if (onChunk && unmaskedReply) {
        onChunk(unmaskedReply);
      }

      return {
        text: unmaskedReply,
        functionCalls,
        modelUsed: `vnpt:${model}`,
        piiMaskSummary: vault.getSummary(),
      };
    } finally {
      vault.destroy();
    }
  }

  /**
   * Ép JSON Schema (Structured Output Guard) kèm 1 lượt retry không dùng response_format nếu Gateway trả 400 hoặc JSON lỗi
   */
  async generateStructuredJson({ systemPrompt, userPrompt, maskPii = true, signal = null, model = null }) {
    if (!this.isConfigured()) {
      throw new Error('VNPT_AI_API_KEY chưa được cấu hình');
    }

    const vault = maskPii ? createPiiVault() : null;
    try {
      const targetModel = model || this.defaultModel;
      const safeSystemPrompt = vault ? vault.maskText(systemPrompt) : systemPrompt;
      const safeUserPrompt = vault ? vault.maskText(userPrompt) : userPrompt;

      const attempts = [
        { includeResponseFormat: true },
        { includeResponseFormat: false },
      ];

      let lastErr = null;
      for (const attempt of attempts) {
        try {
          const body = {
            model: targetModel,
            messages: [
              {
                role: 'system',
                content: `${safeSystemPrompt}\nCHỈ TRẢ VỀ JSON HỢP LỆ, KHÔNG KÈM GIẢI THÍCH HAY MARKDOWN.`,
              },
              { role: 'user', content: safeUserPrompt },
            ],
            temperature: 0.1,
            ...(attempt.includeResponseFormat ? { response_format: { type: 'json_object' } } : {}),
          };

          const response = await axios.post(this._buildChatEndpoint(), body, {
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: Number(process.env.VNPT_AI_TIMEOUT_MS || 25000),
            signal,
          });

          const content = response?.data?.choices?.[0]?.message?.content || '{}';
          const parsed = VnptStreamClient.repairAndParseJson(content);
          return {
            data: vault ? vault.unmask(parsed) : parsed,
            modelUsed: `vnpt:${targetModel}`,
            piiMaskSummary: vault ? vault.getSummary() : null,
          };
        } catch (err) {
          lastErr = err;
          if (signal?.aborted) throw err;
          const httpStatus = err?.response?.status;
          const isJsonParseError = err instanceof SyntaxError || /parse JSON/i.test(String(err?.message || ''));
          const isRetryableSchemaError = httpStatus === 400 || httpStatus === 422 || isJsonParseError;
          // Chỉ retry khi Gateway không hỗ trợ response_format (400/422) hoặc LLM trả JSON lỗi; không retry 401/403/500/timeout
          if (!isRetryableSchemaError) {
            throw err;
          }
        }
      }

      throw lastErr || new Error('Không thể gọi VNPT GenAI Structured JSON.');
    } finally {
      if (vault) vault.destroy();
    }
  }

  /**
   * Structured Output Guard: sửa nhanh markdown fence ```json ... ``` hoặc text thừa quanh JSON
   */
  static repairAndParseJson(rawText) {
    const cleaned = String(rawText || '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end > start) {
        return JSON.parse(cleaned.slice(start, end + 1));
      }
      throw new Error('Không thể parse JSON từ phản hồi LLM.');
    }
  }
}

export default VnptStreamClient;
