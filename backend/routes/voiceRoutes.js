// backend/routes/voiceRoutes.js
// Phase 4 — API Endpoints cho VNPT SmartVoice (STT & TTS kèm Zero-Retention và Graceful Fallback)

import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { rateLimit } from '../middlewares/rateLimit.js';
import { VnptVoiceService } from '../services/VnptVoiceService.js';
import { publicErrorMessage } from '../services/ErrorShield.js';

const router = express.Router();
const voiceLimiter = rateLimit({ name: 'voice-api', max: 20, windowMs: 60_000 });

// GET /api/voice/status
router.get('/status', authenticateToken, (_req, res) => {
  res.json({
    success: true,
    data: VnptVoiceService.getStatus(),
  });
});

// POST /api/voice/stt (Speech-to-Text — hủy audio buffer gốc ngay trong RAM)
router.post('/stt', authenticateToken, voiceLimiter, async (req, res) => {
  try {
    const { audioBase64 = '', mimeType = 'audio/webm', fallbackText = '' } = req.body || {};
    const result = await VnptVoiceService.transcribeAudio({ audioBase64, mimeType, fallbackText });
    res.json({ success: true, data: result });
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({
      success: false,
      message: status === 400 ? err.message : publicErrorMessage(err, 'POST /api/voice/stt'),
    });
  }
});

// POST /api/voice/tts (Text-to-Speech cho Kiosk / Accessibility Mode)
router.post('/tts', authenticateToken, voiceLimiter, async (req, res) => {
  try {
    const { text = '', voice = 'female_south' } = req.body || {};
    const result = await VnptVoiceService.synthesizeSpeech({ text, voice });
    res.json({ success: true, data: result });
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({
      success: false,
      message: status === 400 ? err.message : publicErrorMessage(err, 'POST /api/voice/tts'),
    });
  }
});

export default router;
