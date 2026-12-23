// src/components/chat/VoiceControlBar.jsx
// Phase 4 — Thanh điều khiển Giọng nói VNPT SmartVoice (STT Voice-to-Form + TTS Kiosk Accessibility)
// Thiết kế sạch sẽ, chữ tiếng Việt rõ ràng, KHÔNG dùng icon/emoji, có Graceful Fallback an toàn.

import { useState, useEffect, useRef } from 'react';
import api from '../../services/api';

export default function VoiceControlBar({
  onTranscriptReady,
  lastReplyText = '',
  kioskMode = false,
  onToggleKioskMode,
}) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceModeLabel, setVoiceModeLabel] = useState('VNPT SmartVoice Ready');
  const [statusMessage, setStatusMessage] = useState('');
  const recognitionRef = useRef(null);
  const lastSpokenRef = useRef('');

  useEffect(() => {
    let mounted = true;
    api
      .get('/voice/status')
      .then((res) => {
        if (!mounted || !res.data?.success) return;
        const st = res.data.data;
        setVoiceModeLabel(
          st.sttMode === 'VNPT_SMARTVOICE_LIVE' ? 'VNPT SmartVoice (Trực tiếp)' : 'VNPT SmartVoice (Chế độ trình duyệt)'
        );
      })
      .catch(() => {});
    return () => {
      mounted = false;
      try {
        recognitionRef.current?.stop();
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  // Chế độ Kiosk: tự động đọc câu trả lời mới nhất của trợ lý
  useEffect(() => {
    if (!kioskMode || !lastReplyText || lastReplyText === lastSpokenRef.current) return;
    lastSpokenRef.current = lastReplyText;
    handleSpeakText(lastReplyText);
  }, [kioskMode, lastReplyText]);

  const handleToggleMic = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setListening(false);
      setStatusMessage('Đã dừng nghe.');
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

    if (!SpeechRecognition) {
      setStatusMessage('Trình duyệt hiện tại chưa hỗ trợ thu âm giọng nói. Bạn vẫn có thể gõ văn bản bình thường.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'vi-VN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setListening(true);
        setStatusMessage('Đang nghe giọng nói tiếng Việt... Hãy nói nhu cầu của bạn.');
      };

      recognition.onresult = async (event) => {
        const rawTranscript = event?.results?.[0]?.[0]?.transcript || '';
        setListening(false);
        if (!rawTranscript.trim()) {
          setStatusMessage('Chưa nghe rõ nội dung. Vui lòng thử lại.');
          return;
        }
        try {
          const res = await api.post('/voice/stt', { fallbackText: rawTranscript });
          const finalText = res.data?.data?.text || rawTranscript;
          setStatusMessage(`Đã nhận diện xong: "${finalText}"`);
          if (onTranscriptReady) onTranscriptReady(finalText);
        } catch {
          setStatusMessage(`Đã nhận diện: "${rawTranscript}"`);
          if (onTranscriptReady) onTranscriptReady(rawTranscript);
        }
      };

      recognition.onerror = () => {
        setListening(false);
        setStatusMessage('Không thể truy cập micro (hoặc bạn đã từ chối quyền). Hãy nhập bằng bàn phím.');
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognition.start();
    } catch {
      setListening(false);
      setStatusMessage('Không thể khởi động micro trên thiết bị này.');
    }
  };

  const handleSpeakText = async (textToSpeak) => {
    const clean = String(textToSpeak || '').trim();
    if (!clean) {
      setStatusMessage('Chưa có câu trả lời nào để đọc.');
      return;
    }
    setSpeaking(true);
    setStatusMessage('');
    try {
      const res = await api.post('/voice/tts', { text: clean });
      const data = res.data?.data;
      if (data?.mode === 'VNPT_SMARTVOICE_LIVE' && data.audioBase64) {
        const audio = new Audio(`data:${data.mimeType || 'audio/mpeg'};base64,${data.audioBase64}`);
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
        return;
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(data?.text || clean);
        utterance.lang = 'vi-VN';
        utterance.rate = 1.0;
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } else {
        setSpeaking(false);
        setStatusMessage('Trình duyệt không hỗ trợ đọc giọng nói.');
      }
    } catch {
      setSpeaking(false);
      setStatusMessage('Tạm thời không phát được giọng đọc.');
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleMic}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${
              listening
                ? 'bg-rose-600 text-white border-rose-700'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
            }`}
          >
            {listening ? 'Dừng ghi âm' : 'Nói để nhập liệu'}
          </button>

          <button
            type="button"
            disabled={!lastReplyText || speaking}
            onClick={() => handleSpeakText(lastReplyText)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 cursor-pointer"
          >
            {speaking ? 'Đang đọc...' : 'Đọc lại câu trả lời'}
          </button>

          {onToggleKioskMode && (
            <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer select-none pl-1">
              <input
                type="checkbox"
                checked={Boolean(kioskMode)}
                onChange={(e) => onToggleKioskMode(e.target.checked)}
              />
              <span>Chế độ Kiosk (Tự đọc hướng dẫn)</span>
            </label>
          )}
        </div>

        <span className="text-[11px] text-slate-500">{voiceModeLabel}</span>
      </div>

      {statusMessage && <div className="text-[11px] text-blue-800">{statusMessage}</div>}
    </div>
  );
}
