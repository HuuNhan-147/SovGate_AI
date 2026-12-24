// src/components/chat/VoiceControlBar.jsx
// Phase 4 — Thanh điều khiển Giọng nói VNPT SmartVoice (STT MediaRecorder Live + Web Speech Fallback + TTS Kiosk Accessibility)
// Thiết kế sạch sẽ, chữ tiếng Việt rõ ràng, KHÔNG dùng icon/emoji, hỗ trợ Kiosk cỡ lớn (>=44px) và nút Dừng đọc.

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
  const [sttMode, setSttMode] = useState('BROWSER_STT_FALLBACK');
  const [statusMessage, setStatusMessage] = useState('');
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const lastSpokenRef = useRef('');

  const stopSpeaking = () => {
    try {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
        audioPlayerRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore cleanup error
    }
    setSpeaking(false);
  };

  const stopRecordingTracks = () => {
    try {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    let mounted = true;
    api
      .get('/voice/status')
      .then((res) => {
        if (!mounted || !res.data?.success) return;
        setSttMode(res.data.data?.sttMode || 'BROWSER_STT_FALLBACK');
      })
      .catch(() => {});
    return () => {
      mounted = false;
      try {
        recognitionRef.current?.stop();
        mediaRecorderRef.current?.stop();
      } catch {
        // Ignore
      }
      stopRecordingTracks();
      stopSpeaking();
    };
  }, []);

  // Chế độ Kiosk: tự động đọc câu trả lời mới nhất; khi tắt Kiosk thì dừng đọc ngay
  useEffect(() => {
    if (!kioskMode) {
      stopSpeaking();
      return;
    }
    if (!lastReplyText || lastReplyText === lastSpokenRef.current) return;
    lastSpokenRef.current = lastReplyText;
    handleSpeakText(lastReplyText);
  }, [kioskMode, lastReplyText]);

  const startLiveMediaRecorder = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaStreamRef.current = stream;
    const chunks = [];
    const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg';
    const recorder = new MediaRecorder(stream, { mimeType });
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = async () => {
      setListening(false);
      stopRecordingTracks();
      try {
        const blob = new Blob(chunks, { type: mimeType });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const audioBase64 = String(reader.result || '');
          try {
            const res = await api.post('/voice/stt', { audioBase64, mimeType });
            const text = res.data?.data?.text || '';
            if (text) {
              setStatusMessage(`Đã nhận diện (VNPT SmartVoice): "${text}"`);
              if (onTranscriptReady) onTranscriptReady(text);
            } else {
              setStatusMessage('Chưa nghe rõ nội dung. Vui lòng nói lại hoặc gõ văn bản.');
            }
          } catch {
            setStatusMessage('Không thể gửi âm thanh tới VNPT SmartVoice. Bạn hãy gõ bằng bàn phím.');
          }
        };
        reader.readAsDataURL(blob);
      } catch {
        setStatusMessage('Lỗi xử lý âm thanh ghi âm.');
      }
    };

    recorder.start();
    setListening(true);
    setStatusMessage('Đang thu âm trực tiếp gửi VNPT SmartVoice... Bấm "Dừng ghi âm" khi nói xong.');
  };

  const handleToggleMic = async () => {
    if (listening) {
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setListening(false);
      stopRecordingTracks();
      setStatusMessage('Đã dừng ghi âm.');
      return;
    }

    // Chế độ VNPT_SMARTVOICE_LIVE: ưu tiên thu âm thật bằng MediaRecorder gửi audioBase64 lên POST /api/voice/stt
    if (
      sttMode === 'VNPT_SMARTVOICE_LIVE' &&
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== 'undefined'
    ) {
      try {
        await startLiveMediaRecorder();
        return;
      } catch {
        setStatusMessage('Không thể mở micro cho chế độ ghi âm trực tiếp, đang chuyển sang nhận diện trình duyệt...');
      }
    }

    // Chế độ BROWSER_STT_FALLBACK: dùng Web Speech API vi-VN rồi đồng bộ qua /api/voice/stt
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
    stopSpeaking();
    setSpeaking(true);
    setStatusMessage('');
    try {
      const res = await api.post('/voice/tts', { text: clean });
      const data = res.data?.data;
      if (data?.mode === 'VNPT_SMARTVOICE_LIVE' && data.audioBase64) {
        const audio = new Audio(`data:${data.mimeType || 'audio/mpeg'};base64,${data.audioBase64}`);
        audioPlayerRef.current = audio;
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
        return;
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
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

  const btnSizeClass = kioskMode ? 'min-h-[44px] px-4 py-2 text-sm' : 'px-3 py-1.5 text-xs';
  const labelTextClass = kioskMode ? 'text-sm' : 'text-xs';

  return (
    <div className={`bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 space-y-2 ${kioskMode ? 'ring-2 ring-blue-200' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleMic}
            className={`${btnSizeClass} rounded-lg font-semibold cursor-pointer border transition-colors ${
              listening
                ? 'bg-rose-600 text-white border-rose-700'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
            }`}
          >
            {listening ? 'Dừng ghi âm' : 'Nói để nhập liệu'}
          </button>

          {speaking ? (
            <button
              type="button"
              onClick={stopSpeaking}
              className={`${btnSizeClass} rounded-lg font-semibold border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 cursor-pointer`}
            >
              Dừng đọc
            </button>
          ) : (
            <button
              type="button"
              disabled={!lastReplyText}
              onClick={() => handleSpeakText(lastReplyText)}
              className={`${btnSizeClass} rounded-lg font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 cursor-pointer`}
            >
              Đọc lại câu trả lời
            </button>
          )}

          {onToggleKioskMode && (
            <label className={`flex items-center gap-2 ${labelTextClass} text-slate-700 cursor-pointer select-none pl-1`}>
              <input
                type="checkbox"
                checked={Boolean(kioskMode)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  if (!checked) stopSpeaking();
                  onToggleKioskMode(checked);
                }}
              />
              <span>Chế độ Kiosk (Chữ lớn và tự đọc hướng dẫn)</span>
            </label>
          )}
        </div>

        <span className="text-[11px] text-slate-500">
          {sttMode === 'VNPT_SMARTVOICE_LIVE' ? 'VNPT SmartVoice (Trực tiếp)' : 'VNPT SmartVoice (Chế độ trình duyệt)'}
        </span>
      </div>

      {statusMessage && <div className={`${kioskMode ? 'text-sm' : 'text-[11px]'} text-blue-800`}>{statusMessage}</div>}
    </div>
  );
}
