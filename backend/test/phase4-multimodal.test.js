// backend/test/phase4-multimodal.test.js
// Unit & Security tests toàn diện cho Phase 4 (P0 + P1):
// - Direct Action Security Guard (chặn bypass CONFIRM_SUBMIT / ESCALATE_WITH_REASON / validationErrors)
// - UiWidgetBuilder (INLINE_FIELDS, ACTION_BUTTONS, BLOCK_PRECHECK, QUICK_SELECT)
// - VnptVoiceService (VNPT_SMARTVOICE_LIVE mock axios + lỗi rơi về Fallback + PII masking TTS + whitelist)

import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';

import { UiWidgetBuilder } from '../services/UiWidgetBuilder.js';
import { VnptVoiceService } from '../services/VnptVoiceService.js';
import { validateDirectActionGuard } from '../routes/tenantRuntimeRoutes.js';
import { DEFAULT_TENANTS } from '../prisma/seedTenants.js';

const umpBundle = DEFAULT_TENANTS.find((t) => t.code === 'ump_hcm').bundle;
const umpProc = umpBundle.procedures[0];

test('Direct Action Security Guard (P0): chặn CONFIRM_SUBMIT khi ASK_CLARIFICATION/BLOCK_PRECHECK/validationErrors & chặn ESCALATE_WITH_REASON khi nonBypassable', () => {
  // 1. Chặn CONFIRM_SUBMIT khi ASK_CLARIFICATION
  const gAsk = validateDirectActionGuard({
    actionType: 'CONFIRM_SUBMIT',
    evalResult: { decision: 'ASK_CLARIFICATION', message: 'Thiếu trường' },
    validationErrors: [],
  });
  assert.equal(gAsk.allowed, false);
  assert.equal(gAsk.statusCode, 422);

  // 2. Chặn CONFIRM_SUBMIT khi BLOCK_PRECHECK (kể cả không có cờ nonBypassable)
  const gBlock = validateDirectActionGuard({
    actionType: 'CONFIRM_SUBMIT',
    evalResult: { decision: 'BLOCK_PRECHECK', nonBypassable: false, message: 'Bị chặn' },
  });
  assert.equal(gBlock.allowed, false);
  assert.equal(gBlock.statusCode, 422);

  // 3. Chặn CONFIRM_SUBMIT khi có validationErrors
  const gInvalid = validateDirectActionGuard({
    actionType: 'CONFIRM_SUBMIT',
    evalResult: { decision: 'PRECHECK_PASSED' },
    validationErrors: [{ key: 'quantity', message: 'Phải là số' }],
  });
  assert.equal(gInvalid.allowed, false);
  assert.equal(gInvalid.statusCode, 400);

  // 4. Cho phép CONFIRM_SUBMIT khi PRECHECK_PASSED và không lỗi validation
  const gPass = validateDirectActionGuard({
    actionType: 'CONFIRM_SUBMIT',
    evalResult: { decision: 'PRECHECK_PASSED' },
    validationErrors: [],
  });
  assert.equal(gPass.allowed, true);

  // 5. Chặn tuyệt đối ESCALATE_WITH_REASON khi gặp mốc cấm cứng BLOCK_PRECHECK + nonBypassable: true
  const gBypassEscalate = validateDirectActionGuard({
    actionType: 'ESCALATE_WITH_REASON',
    evalResult: { decision: 'BLOCK_PRECHECK', nonBypassable: true, message: 'SV thôi học' },
    escalationReason: 'Xin duyệt gấp giúp em',
  });
  assert.equal(gBypassEscalate.allowed, false);
  assert.equal(gBypassEscalate.statusCode, 422);

  // 6. Chặn ESCALATE_WITH_REASON khi thiếu lý do
  const gNoReason = validateDirectActionGuard({
    actionType: 'ESCALATE_WITH_REASON',
    evalResult: { decision: 'ESCALATE_TO_STAFF', nonBypassable: false },
    escalationReason: '   ',
  });
  assert.equal(gNoReason.allowed, false);
  assert.equal(gNoReason.statusCode, 400);
});

test('UiWidgetBuilder: sinh đúng INLINE_FIELDS / ACTION_BUTTONS / QUICK_SELECT và KHÔNG sinh nút nộp/chuyển cho BLOCK_PRECHECK', () => {
  const askWidgets = UiWidgetBuilder.buildFromPrecheck({
    evalResult: {
      decision: 'ASK_CLARIFICATION',
      procedureCode: umpProc.code,
      missingRequiredFields: [
        { key: 'hospitalName', label: 'Tên Bệnh viện tiếp nhận' },
        { key: 'receiptImage', label: 'Ảnh biên lai' },
      ],
    },
    procedure: umpProc,
    allProcedures: [umpProc, { code: 'PROC_2', name: 'Thủ tục 2' }],
    contactUnit: umpBundle.contactUnit,
  });

  assert.ok(askWidgets.some((w) => w.type === 'INLINE_FIELDS' && w.fields.length === 2));
  assert.ok(askWidgets.some((w) => w.type === 'QUICK_SELECT' && w.options.length === 2));

  // BLOCK_PRECHECK: tuyệt đối không sinh CONFIRM_SUBMIT hay ESCALATE_WITH_REASON
  const blockWidgets = UiWidgetBuilder.buildFromPrecheck({
    evalResult: { decision: 'BLOCK_PRECHECK', nonBypassable: true, procedureCode: umpProc.code },
    procedure: umpProc,
    allProcedures: [umpProc],
    contactUnit: umpBundle.contactUnit,
  });
  const actionBlock = blockWidgets.find((w) => w.type === 'ACTION_BUTTONS');
  assert.equal(actionBlock, undefined, 'BLOCK_PRECHECK không được sinh nút CONFIRM_SUBMIT hay ESCALATE_WITH_REASON');
});

test('VnptVoiceService (P0/P1): chạy VNPT_SMARTVOICE_LIVE (mock axios), fallback khi 503, che PII khi TTS & whitelist voice/mimeType', async () => {
  const origPost = axios.post;
  const origEnv = {
    VNPT_SMARTVOICE_ENABLED: process.env.VNPT_SMARTVOICE_ENABLED,
    VNPT_AI_API_KEY: process.env.VNPT_AI_API_KEY,
    VNPT_SMARTVOICE_STT_ENDPOINT: process.env.VNPT_SMARTVOICE_STT_ENDPOINT,
    VNPT_SMARTVOICE_TTS_ENDPOINT: process.env.VNPT_SMARTVOICE_TTS_ENDPOINT,
  };

  process.env.VNPT_SMARTVOICE_ENABLED = 'true';
  process.env.VNPT_AI_API_KEY = 'test-vnpt-key';
  process.env.VNPT_SMARTVOICE_STT_ENDPOINT = 'https://api.vnptai.io/stt';
  process.env.VNPT_SMARTVOICE_TTS_ENDPOINT = 'https://api.vnptai.io/tts';

  try {
    let capturedTtsPayload = null;
    let capturedSttPayload = null;

    // 1. Mock LIVE thành công (kiểm tra whitelist mimeType/voice & che PII trong TTS)
    axios.post = async (url, payload) => {
      if (url.includes('/stt')) {
        capturedSttPayload = payload;
        return { data: { text: 'Xin giấy thực tập bệnh viện Chợ Rẫy' } };
      }
      capturedTtsPayload = payload;
      return { data: { audio_base64: 'SUQzBAAAAAA=' } };
    };

    const sttLive = await VnptVoiceService.transcribeAudio({
      audioBase64: Buffer.from('audio-bytes').toString('base64'),
      mimeType: 'application/evil-mime',
    });
    assert.equal(sttLive.mode, 'VNPT_SMARTVOICE_LIVE');
    assert.equal(sttLive.audioPurged, true);
    assert.equal(capturedSttPayload.mime_type, 'audio/webm', 'Mime lạ phải bị ép về whitelist audio/webm');

    const ttsLive = await VnptVoiceService.synthesizeSpeech({
      text: 'Hồ sơ của CCCD 079000000011 và SĐT 0377 913 722 đã được tiếp nhận.',
      voice: 'hacker_voice',
    });
    assert.equal(ttsLive.mode, 'VNPT_SMARTVOICE_LIVE');
    assert.equal(capturedTtsPayload.voice, 'female_south', 'Voice ngoài whitelist phải ép về female_south');
    assert.ok(!capturedTtsPayload.text.includes('079000000011'), 'TTS tuyệt đối không được gửi/đọc CCCD');
    assert.ok(!capturedTtsPayload.text.includes('0377 913 722'), 'TTS tuyệt đối không được gửi/đọc SĐT');

    // 2. Mock VNPT Gateway trả 503 -> Fallback mượt sang Browser STT/TTS không crash
    axios.post = async () => {
      const err = new Error('503 Service Unavailable');
      err.response = { status: 503 };
      throw err;
    };

    const sttFallback = await VnptVoiceService.transcribeAudio({
      audioBase64: Buffer.from('audio-bytes').toString('base64'),
      fallbackText: 'Nội dung dự phòng',
    });
    assert.equal(sttFallback.mode, 'BROWSER_STT_FALLBACK');
    assert.equal(sttFallback.text, 'Nội dung dự phòng');
    assert.equal(sttFallback.audioPurged, true);

    const ttsFallback = await VnptVoiceService.synthesizeSpeech({ text: 'Xin chào công dân' });
    assert.equal(ttsFallback.mode, 'BROWSER_TTS_FALLBACK');
  } finally {
    axios.post = origPost;
    for (const [k, v] of Object.entries(origEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});
