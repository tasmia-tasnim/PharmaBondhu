import React, { useEffect, useState } from 'react';
import { Mic, MicOff, X, Volume2, Search } from 'lucide-react';
import { Language } from '../../types';
import { VOICE_SAMPLE_QUERIES } from '../../data/mockData';
import { t } from '../../data/translations';

interface VoiceSearchModalProps {
  lang: Language;
  onClose: () => void;
  onSelectQuery: (query: string) => void;
}

export const VoiceSearchModal: React.FC<VoiceSearchModalProps> = ({
  lang,
  onClose,
  onSelectQuery,
}) => {
  const [listening, setListening] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [browserSpeechSupported, setBrowserSpeechSupported] = useState(false);

  useEffect(() => {
    const SpeechRecognitionAPI =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setBrowserSpeechSupported(false);
      return;
    }

    setBrowserSpeechSupported(true);
    let recognition: any;
    try {
      recognition = new SpeechRecognitionAPI();
      recognition.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: any) => {
        const text = event.results?.[0]?.[0]?.transcript || '';
        setTranscript(text);
        if (event.results?.[0]?.isFinal && text.trim()) {
          setListening(false);
          setTimeout(() => {
            onSelectQuery(text.trim());
            onClose();
          }, 500);
        }
      };

      recognition.onerror = () => {
        setListening(false);
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognition.start();
    } catch {
      setListening(false);
    }

    return () => {
      try {
        recognition?.stop();
      } catch {
        // ignore cleanup error
      }
    };
  }, [lang, onClose, onSelectQuery]);

  const handleTapPhrase = (phrase: string) => {
    setTranscript(phrase);
    setListening(false);
    setTimeout(() => {
      onSelectQuery(phrase);
      onClose();
    }, 350);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-white w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl p-5 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-teal-700" />
            <h3 className="text-lg font-extrabold text-slate-900">
              {lang === 'bn' ? 'বাংলা ভয়েস সার্চ' : 'Bangla Voice Search'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Animated Mic */}
        <div className="py-4 flex flex-col items-center text-center space-y-4">
          <button
            type="button"
            onClick={() => setListening((prev) => !prev)}
            className="relative w-24 h-24 rounded-full bg-[#0F766E] text-white flex items-center justify-center shadow-lg active:scale-95 transition"
            aria-label={listening ? 'Stop listening' : 'Start listening'}
          >
            {listening && (
              <span className="absolute inset-0 rounded-full border-4 border-teal-400 animate-pulse-ring" />
            )}
            {listening ? <Mic className="w-10 h-10" /> : <MicOff className="w-10 h-10" />}
          </button>

          <div className="space-y-1">
            <p className="text-lg font-bold text-slate-900">
              {transcript ? `“${transcript}”` : t('listeningNow', lang)}
            </p>
            <p className="text-sm text-slate-600">
              {browserSpeechSupported
                ? lang === 'bn'
                  ? 'মাইক্রোফোনে বলুন অথবা নিচের যেকোনো কথায় ট্যাপ করুন'
                  : 'Speak into your mic or tap a sample Bangla phrase below'
                : lang === 'bn'
                ? 'দ্রুত পরীক্ষার জন্য নিচের যেকোনো কথায় ট্যাপ করুন'
                : 'Tap any spoken phrase below to test Bangla voice search'}
            </p>
          </div>
        </div>

        {/* Big Elderly-Friendly Sample Voice Phrases */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            {lang === 'bn' ? 'উদাহরণ (ট্যাপ করে বলুন)' : 'Sample voice phrases (tap to try)'}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {VOICE_SAMPLE_QUERIES.map((item) => (
              <button
                key={item.query}
                type="button"
                onClick={() => handleTapPhrase(item.query)}
                className="min-h-[50px] px-3.5 py-2.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-950 font-bold text-base flex items-center justify-center gap-1.5 hover:bg-teal-100 active:scale-95 transition"
              >
                <Search className="w-4 h-4 text-teal-700 shrink-0" />
                <span>{lang === 'bn' ? item.labelBn : item.labelEn}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
