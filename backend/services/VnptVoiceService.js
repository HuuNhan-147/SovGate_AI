// backend/services/VnptVoiceService.js
// Phase 4 — Adapter VNPT SmartVoice (STT Voice-to-Form & TTS Kiosk Accessibility)
// Tuân thủ Nghị định 13/2023/NĐ-CP:
// - Audio buffer chỉ xử lý trong RAM và hủy ngay trong finally (Zero-Retention).
// - Che PII (CCCD, SĐT, Email, Địa chỉ) trước khi gọi TTS để không gửi PII ra dịch vụ TTS và không đọc to tại Kiosk công cộng.
// - Whitelist voice & mimeType + Graceful Fallback an toàn.

import axios from 'axios';
import { createPiiVault } from './ReversiblePiiVault.js';

const MAX_TTS_TEXT_LEN = 600;
const MAX_AUDIO_BASE64_LEN = 4 * 1024 * 1024; // Giới hạn 4MB base64 (~3MB audio ngắn)

export const ALLOWED_VOICES = new Set([
  'female_south',
  'male_south',
  'female_north',
  'male_north',
  'female_central',
  'male_central',
]);

export const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/wav',
  'audio/mp3',
  'audio/mpeg',
  'audio/ogg',
]);

function maskPiiForSpeech(text = '') {
  const vault = createPiiVault();
  try {
    const masked = vault.maskText(String(text || ''));
    return masked.replace(/\[PII_(?:CCCD|PHONE|EMAIL|ADDRESS)_\d+_[a-f0-9]{4}\]/g, 'thông tin bảo mật');
  } finally {
    vault.destroy();
  }
}

export class VnptVoiceService {
  static getStatus() {
    const enabled = String(process.env.VNPT_SMARTVOICE_ENABLED || 'false').toLowerCase() === 'true';
    const hasApiKey = Boolean((process.env.VNPT_AI_API_KEY || '').trim());
    const hasSttEndpoint = Boolean((process.env.VNPT_SMARTVOICE_STT_ENDPOINT || '').trim());
    const hasTtsEndpoint = Boolean((process.env.VNPT_SMARTVOICE_TTS_ENDPOINT || '').trim());

    return {
      enabled,
      sttMode: enabled && hasApiKey && hasSttEndpoint ? 'VNPT_SMARTVOICE_LIVE' : 'BROWSER_STT_FALLBACK',
      ttsMode: enabled && hasApiKey && hasTtsEndpoint ? 'VNPT_SMARTVOICE_LIVE' : 'BROWSER_TTS_FALLBACK',
      zeroRetention: true,
    };
  }

  /**
   * Speech-to-Text (STT): chuyển giọng nói sang văn bản và hủy buffer âm thanh gốc ngay sau xử lý
   */
  static async transcribeAudio({ audioBase64 = '', mimeType = 'audio/webm', fallbackText = '' } = {}) {
    let audioBuffer = null;
    try {
      const status = this.getStatus();
      const rawB64 = String(audioBase64 || '').trim();
      if (rawB64.length > MAX_AUDIO_BASE64_LEN) {
        const err = new Error('Tệp âm thanh vượt quá giới hạn cho phép (tối đa 3MB).');
        err.statusCode = 400;
        throw err;
      }

      const normalizedMime = String(mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
      const safeMime = ALLOWED_AUDIO_MIMES.has(normalizedMime) ? normalizedMime : 'audio/webm';

      if (rawB64) {
        audioBuffer = Buffer.from(rawB64.includes(',') ? rawB64.split(',')[1] : rawB64, 'base64');
      }

      if (status.sttMode === 'VNPT_SMARTVOICE_LIVE' && audioBuffer && audioBuffer.length > 0) {
        try {
          const response = await axios.post(
            process.env.VNPT_SMARTVOICE_STT_ENDPOINT.trim(),
            {
              audio_base64: audioBuffer.toString('base64'),
              mime_type: safeMime,
              language: 'vi-VN',
              zero_retention: true,
            },
            {
              headers: {
                Authorization: `Bearer ${process.env.VNPT_AI_API_KEY.trim()}`,
                'Content-Type': 'application/json',
              },
              timeout: 15000,
            }
          );

          const transcript = String(response?.data?.text || response?.data?.data?.transcript || '').trim();
          if (transcript) {
            return {
              text: transcript,
              mode: 'VNPT_SMARTVOICE_LIVE',
              audioPurged: true,
            };
          }
        } catch (err) {
          console.warn('⚠️ [VnptVoiceService] VNPT SmartVoice STT lỗi, chuyển sang Fallback:', err.message);
        }
      }

      const safeFallback = String(fallbackText || '').trim().slice(0, 1000);
      return {
        text: safeFallback,
        mode: 'BROWSER_STT_FALLBACK',
        audioPurged: true,
      };
    } finally {
      if (audioBuffer) {
        audioBuffer.fill(0);
        audioBuffer = null;
      }
    }
  }

  /**
   * Text-to-Speech (TTS): che PII trước khi tổng hợp giọng đọc tiếng Việt (hỗ trợ Kiosk / Accessibility Mode)
   */
  static async synthesizeSpeech({ text = '', voice = 'female_south' } = {}) {
    const stripped = String(text || '')
      .replace(/[#*_`>]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_TTS_TEXT_LEN);

    if (!stripped) {
      const err = new Error('Nội dung cần đọc không được để trống.');
      err.statusCode = 400;
      throw err;
    }

    const safeText = maskPiiForSpeech(stripped);
    const safeVoice = ALLOWED_VOICES.has(String(voice || '').trim()) ? String(voice).trim() : 'female_south';
    const status = this.getStatus();

    if (status.ttsMode === 'VNPT_SMARTVOICE_LIVE') {
      try {
        const response = await axios.post(
          process.env.VNPT_SMARTVOICE_TTS_ENDPOINT.trim(),
          {
            text: safeText,
            voice: safeVoice,
            language: 'vi-VN',
            format: 'mp3',
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.VNPT_AI_API_KEY.trim()}`,
              'Content-Type': 'application/json',
            },
            timeout: 15000,
          }
        );

        const audioBase64 = response?.data?.audio_base64 || response?.data?.data?.audio_base64 || '';
        if (audioBase64) {
          return {
            mode: 'VNPT_SMARTVOICE_LIVE',
            mimeType: 'audio/mpeg',
            audioBase64,
            text: safeText,
          };
        }
      } catch (err) {
        console.warn('⚠️ [VnptVoiceService] VNPT SmartVoice TTS lỗi, chuyển sang Browser TTS Fallback:', err.message);
      }
    }

    return {
      mode: 'BROWSER_TTS_FALLBACK',
      text: safeText,
      lang: 'vi-VN',
    };
  }
}

export default VnptVoiceService;
