import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, Volume2, VolumeX, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import apiClient from '../api/apiClient';
import { startDeepgramCapture, stopDeepgramCapture } from '../utils/deepgram';
import { CALM_EASE } from './landing/motionConfig';

function AIReceptionistModal({ isOpen, onClose, doctor }) {
  const doctorId = doctor?._id;
  const doctorName = doctor?.user?.name;

  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState([]);
  const [mute, setMute] = useState(false);
  const [conversationActive, setConversationActive] = useState(true);

  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const timerRef = useRef(null);
  const conversationActiveRef = useRef(true);
  const muteRef = useRef(false);
  const isOpenRef = useRef(isOpen);

  useEffect(() => {
    conversationActiveRef.current = conversationActive;
  }, [conversationActive]);

  useEffect(() => {
    muteRef.current = mute;
  }, [mute]);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const stopAudio = useCallback(() => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
  }, []);

  const clearScheduledListen = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      stopDeepgramCapture(recognitionRef.current);
      recognitionRef.current = null;
    }
    setListening(false);
  }, []);

  const startListeningRef = useRef(null);

  const scheduleNextListen = useCallback((delayMs = 900) => {
    clearScheduledListen();
    timerRef.current = setTimeout(() => {
      if (isOpenRef.current && conversationActiveRef.current) {
        startListeningRef.current?.();
      }
    }, delayMs);
  }, [clearScheduledListen]);

  const playAudio = useCallback(
    (base64Audio) => {
      stopAudio();

      if (muteRef.current || !base64Audio) {
        scheduleNextListen(900);
        return;
      }

      try {
        const audioBlob = new Blob(
          [Uint8Array.from(atob(base64Audio), (c) => c.charCodeAt(0))],
          { type: 'audio/mpeg' }
        );
        const audioUrl = URL.createObjectURL(audioBlob);
        const audioPlayer = new Audio(audioUrl);
        audioPlayerRef.current = audioPlayer;

        audioPlayer.onended = () => {
          URL.revokeObjectURL(audioUrl);
          audioPlayerRef.current = null;
          scheduleNextListen(800);
        };

        audioPlayer.play().catch(() => {
          URL.revokeObjectURL(audioUrl);
          audioPlayerRef.current = null;
          scheduleNextListen(900);
        });
      } catch {
        scheduleNextListen(900);
      }
    },
    [stopAudio, scheduleNextListen]
  );

  const handleUserTranscript = useCallback(
    async (text) => {
      const cleaned = text?.trim();
      if (!cleaned) return;

      stopRecognition();
      setMessages((prev) => [...prev, { role: 'user', text: cleaned }]);
      setThinking(true);

      try {
        const response = await apiClient.post('/ai-receptionist/chat', {
          message: cleaned,
          doctorId,
        });

        const { message: aiMsg, audio, type } = response.data || {};
        if (type === 'BOOKING_CONFIRMED') {
          if (aiMsg) setMessages((prev) => [...prev, { role: 'ai', text: aiMsg }]);
          setConversationActive(false);
          conversationActiveRef.current = false;
          if (!muteRef.current && audio) playAudio(audio);
        } else if (aiMsg) {
          setMessages((prev) => [...prev, { role: 'ai', text: aiMsg }]);
          playAudio(audio);
        }
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'error',
            text:
              err.response?.data?.message ||
              'Sorry, I could not reach the clinic receptionist service. Please try speaking again.',
          },
        ]);
      } finally {
        setThinking(false);
      }
    },
    [doctorId, playAudio, stopRecognition]
  );

  const startListening = useCallback(() => {
    if (!isOpenRef.current || !conversationActiveRef.current) return;
    stopRecognition();

    try {
      setListening(true);
      recognitionRef.current = startDeepgramCapture(handleUserTranscript);
    } catch {
      setListening(false);
      setMessages((prev) => [
        ...prev,
        {
          role: 'error',
          text: 'Microphone access could not be started. Please check browser permissions.',
        },
      ]);
    }
  }, [handleUserTranscript, stopRecognition]);

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  useEffect(() => {
    if (!isOpen) {
      clearScheduledListen();
      stopRecognition();
      stopAudio();
      setThinking(false);
      setMessages([]);
      setConversationActive(true);
      return undefined;
    }

    setConversationActive(true);
    conversationActiveRef.current = true;
    setMessages([
      {
        role: 'ai',
        text: doctorName
          ? `Hello, you have reached the desk for Dr. ${doctorName}. How can I help you today?`
          : 'Hello, you have reached the clinic desk. How can I assist you today?',
      },
    ]);
    scheduleNextListen(1400);

    return () => {
      clearScheduledListen();
      stopRecognition();
      stopAudio();
    };
  }, [isOpen, doctorName, clearScheduledListen, stopRecognition, stopAudio, scheduleNextListen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const handleToggleMute = () => {
    setMute((prev) => {
      const next = !prev;
      if (next) stopAudio();
      return next;
    });
  };

  const handleClose = () => {
    clearScheduledListen();
    stopRecognition();
    stopAudio();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
            onClick={handleClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="receptionist-title"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: CALM_EASE }}
            className="relative bg-surface border border-border rounded-2xl shadow-float w-full max-w-md overflow-hidden z-10 flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-border bg-canvas/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-sage-wash border border-sage-soft text-sage flex items-center justify-center shrink-0">
                  <Mic className="w-4 h-4" strokeWidth={1.8} />
                </span>
                <div className="min-w-0">
                  <h2 id="receptionist-title" className="text-sm font-semibold text-ink">
                    Voice Receptionist
                  </h2>
                  <p className="text-xs text-ink-muted truncate">
                    {doctorName ? `Desk for Dr. ${doctorName}` : 'Automated booking assistant'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={mute ? 'Unmute audio' : 'Mute audio'}
                  className="p-2 rounded-lg border border-border bg-surface text-ink-secondary hover:text-ink hover:bg-mist transition-colors"
                >
                  {mute ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close receptionist modal"
                  className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-mist transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Voice Status */}
            <div className="py-5 px-5 flex flex-col items-center text-center border-b border-border/80">
              <div
                className={`w-14 h-14 rounded-full border flex items-center justify-center mb-3 transition-colors ${
                  listening
                    ? 'bg-[#fdf1f0] border-[#ecc9c6] text-[#9b2c2c]'
                    : thinking
                      ? 'bg-blue-wash border-clinical-soft text-clinical'
                      : 'bg-sage-wash border-sage-soft text-sage'
                }`}
              >
                {thinking ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : listening ? (
                  <Mic className="w-6 h-6" />
                ) : (
                  <MicOff className="w-6 h-6" />
                )}
              </div>
              <p className="text-sm font-medium text-ink">
                {!conversationActive
                  ? 'Appointment confirmed.'
                  : thinking
                    ? 'Checking availability...'
                    : listening
                      ? 'Listening — speak when ready'
                      : 'Tap below to start speaking'}
              </p>
            </div>

            {/* Transcript */}
            <div data-lenis-prevent className="flex-1 overflow-y-auto px-5 py-4 space-y-3 min-h-[160px] max-h-60 bg-canvas/40">
              {messages.map((msg, index) => (
                <div
                  key={`${msg.role}-${index}`}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`px-3.5 py-2.5 rounded-xl text-sm max-w-[85%] leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-clinical text-white rounded-br-sm'
                        : msg.role === 'error'
                          ? 'bg-[#fdf1f0] border border-[#ecc9c6] text-[#9b2c2c] flex items-start gap-2'
                          : 'bg-surface border border-border text-ink rounded-bl-sm'
                    }`}
                  >
                    {msg.role === 'error' && <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                    <span>{msg.text}</span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Prompts */}
            <div className="px-5 py-3 border-t border-border/80 bg-canvas text-xs text-ink-muted">
              <span className="font-semibold text-ink-secondary">Try saying: </span>
              “{doctorName ? `Book an appointment with Dr. ${doctorName} tomorrow` : 'Book an appointment tomorrow'}”
            </div>

            {/* Footer Controls */}
            <div className="px-5 py-4 border-t border-border bg-surface flex items-center gap-2.5">
              {listening ? (
                <button
                  type="button"
                  onClick={() => {
                    clearScheduledListen();
                    stopRecognition();
                    stopAudio();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#b33832] text-white text-sm font-medium hover:bg-[#992d28] transition-colors"
                >
                  <MicOff className="w-4 h-4" />
                  Stop Listening
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startListening}
                  disabled={!conversationActive || thinking}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors disabled:bg-border-strong disabled:cursor-not-allowed"
                >
                  <Mic className="w-4 h-4" />
                  Start Speaking
                </button>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 rounded-lg border border-border-strong bg-surface text-sm font-medium text-ink hover:bg-mist transition-colors"
              >
                Close
              </button>
            </div>

            {!conversationActive && (
              <div className="px-5 pb-4 bg-surface flex items-center justify-center gap-1.5 text-xs font-medium text-sage">
                <CheckCircle2 className="w-4 h-4" />
                Conversation completed — your booking is confirmed.
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default AIReceptionistModal;
