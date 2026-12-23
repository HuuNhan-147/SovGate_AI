// backend/test/phase4-multimodal.test.js
// Unit tests cho Phase 4 — UiWidgetBuilder (Inline Automation Cards) & VnptVoiceService (Zero-Retention + Fallback)

import test from 'node:test';
import assert from 'node:assert/strict';

import { UiWidgetBuilder } from '../services/UiWidgetBuilder.js';
import { VnptVoiceService } from '../services/VnptVoiceService.js';
import { DEFAULT_TENANTS } from '../prisma/seedTenants.js';

const umpBundle = DEFAULT_TENANTS.find((t) => t.code === 'ump_hcm').bundle;
const umpProc = umpBundle.procedures[0];

test('UiWidgetBuilder: sinh INLINE_FIELDS cho ASK_CLARIFICATION và ACTION_BUTTONS chuẩn cho PRECHECK_PASSED / ESCALATE_TO_STAFF', () => {
  // 1. ASK_CLARIFICATION thiếu hospitalName và receiptImage -> phải sinh INLINE_FIELDS đúng 2 trường + nút ESCALATE_WITH_REASON
  const askWidgets = UiWidgetBuilder.buildFromPrecheck({
    evalResult: {
      decision: 'ASK_CLARIFICATION',
      procedureCode: umpProc.code,
      missingRequiredFields: [
        { key: 'hospitalName', label: 'Tên Bệnh viện tiếp nhận' },
        { key: 'receiptImage', label: 'Ảnh biên lai học phí / BHYT (VNPT OCR)' },
      ],
    },
    procedure: umpProc,
    allProcedures: umpBundle.procedures,
    contactUnit: umpBundle.contactUnit,
  });

  const inlineWidget = askWidgets.find((w) => w.type === 'INLINE_FIELDS');
  assert.ok(inlineWidget, 'Phải sinh widget INLINE_FIELDS khi thiếu trường bắt buộc');
  assert.equal(inlineWidget.fields.length, 2);
  assert.equal(inlineWidget.fields[0].key, 'hospitalName');
  assert.equal(inlineWidget.fields[1].type, 'file_ocr');

  const actionWidget = askWidgets.find((w) => w.type === 'ACTION_BUTTONS');
  assert.ok(actionWidget.actions.some((a) => a.id === 'ESCALATE_WITH_REASON'));

  // 2. PRECHECK_PASSED -> sinh nút CONFIRM_SUBMIT
  const passWidgets = UiWidgetBuilder.buildFromPrecheck({
    evalResult: { decision: 'PRECHECK_PASSED', procedureCode: umpProc.code },
    procedure: umpProc,
    allProcedures: umpBundle.procedures,
    contactUnit: umpBundle.contactUnit,
  });
  const passActions = passWidgets.find((w) => w.type === 'ACTION_BUTTONS');
  assert.ok(passActions.actions.some((a) => a.id === 'CONFIRM_SUBMIT'));

  // 3. Có redirectProcedureCode -> sinh nút SWITCH_PROCEDURE
  const redirectWidgets = UiWidgetBuilder.buildFromPrecheck({
    evalResult: {
      decision: 'ESCALATE_TO_STAFF',
      procedureCode: 'XNSV_CHUNG',
      redirectProcedureCode: 'XNSV_NO_MON',
    },
    procedure: umpProc,
    allProcedures: [umpProc, { code: 'XNSV_NO_MON', name: 'Biểu mẫu Nợ môn' }],
    contactUnit: 'Phòng CTSV',
  });
  const redActions = redirectWidgets.find((w) => w.type === 'ACTION_BUTTONS');
  assert.ok(redActions.actions.some((a) => a.id === 'SWITCH_PROCEDURE' && a.targetProcedureCode === 'XNSV_NO_MON'));
});

test('VnptVoiceService: Zero-Retention audioPurged=true, chặn payload âm thanh quá 3MB, giới hạn TTS 600 ký tự & Graceful Fallback', async () => {
  const prevEnabled = process.env.VNPT_SMARTVOICE_ENABLED;
  process.env.VNPT_SMARTVOICE_ENABLED = 'false';

  try {
    const status = VnptVoiceService.getStatus();
    assert.equal(status.zeroRetention, true);
    assert.equal(status.sttMode, 'BROWSER_STT_FALLBACK');
    assert.equal(status.ttsMode, 'BROWSER_TTS_FALLBACK');

    // STT Fallback kèm audio base64 nhỏ -> trả audioPurged=true
    const sttRes = await VnptVoiceService.transcribeAudio({
      audioBase64: Buffer.from('fake-audio-bytes').toString('base64'),
      fallbackText: 'Em muốn xin giấy xác nhận thực tập bệnh viện Chợ Rẫy',
    });
    assert.equal(sttRes.audioPurged, true);
    assert.equal(sttRes.mode, 'BROWSER_STT_FALLBACK');
    assert.ok(sttRes.text.includes('Chợ Rẫy'));

    // Chặn file audio vượt 4MB base64
    await assert.rejects(
      () => VnptVoiceService.transcribeAudio({ audioBase64: 'A'.repeat(4 * 1024 * 1024 + 10) }),
      (err) => err.statusCode === 400
    );

    // TTS Fallback + cắt giới hạn 600 ký tự + dọn ký tự markdown
    const longText = '**Hướng dẫn:** ' + 'Xin chào '.repeat(120);
    const ttsRes = await VnptVoiceService.synthesizeSpeech({ text: longText });
    assert.equal(ttsRes.mode, 'BROWSER_TTS_FALLBACK');
    assert.ok(ttsRes.text.length <= 600);
    assert.ok(!ttsRes.text.includes('**'));

    // TTS rỗng -> 400
    await assert.rejects(
      () => VnptVoiceService.synthesizeSpeech({ text: '   ' }),
      (err) => err.statusCode === 400
    );
  } finally {
    process.env.VNPT_SMARTVOICE_ENABLED = prevEnabled;
  }
});
