import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Send, Globe, Radio, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '../common/Button';

interface Message {
  sender: 'user' | 'assistant';
  text: string;
  hindiText?: string;
  timestamp: string;
  isVoice?: boolean;
}

export const VoiceAssistantDemo: React.FC = () => {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [inputText, setInputText] = useState('');
  const [audioTranscript, setAudioTranscript] = useState<string | null>(null);

  const initialMessages: Message[] = [
    {
      sender: 'user',
      text: 'How much raw material do I need for next month\'s production?',
      hindiText: 'अगले महीने के उत्पादन के लिए मुझे कितने कच्चे माल की आवश्यकता है?',
      timestamp: '10:42 AM',
      isVoice: true
    },
    {
      sender: 'assistant',
      text: 'Based on the planned production schedule and available inventory, your estimated requirement is 12.5 tonnes. Your current usable stock is 8.3 tonnes. You may need to arrange an additional 4.2 tonnes.',
      hindiText: 'नियोजित उत्पादन अनुसूची और उपलब्ध इन्वेंट्री के आधार पर, आपकी अनुमानित आवश्यकता 12.5 टन है। आपका वर्तमान प्रयोग योग्य स्टॉक 8.3 टन है। आपको अतिरिक्त 4.2 टन की व्यवस्था करने की आवश्यकता हो सकती है।',
      timestamp: '10:42 AM',
      isVoice: true
    }
  ];

  const [messages, setMessages] = useState<Message[]>(initialMessages);

  const suggestedQuestions = [
    {
      en: 'What is the days of cover on Line 2?',
      hi: 'लाइन 2 पर कितने दिनों का स्टॉक कवर है?'
    },
    {
      en: 'Show impact of Supplier Y shutdown',
      hi: 'सप्लायर Y के बंद होने का प्रभाव दिखाएं'
    },
    {
      en: 'What are the alternative suppliers for HDPE?',
      hi: 'HDPE के लिए वैकल्पिक आपूर्तिकर्ता कौन से हैं?'
    }
  ];

  // SpeechSynthesis playback (Piper TTS simulation)
  const speakResponse = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.onstart = () => setIsPlayingAudio(true);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlayingAudio(true);
      setTimeout(() => setIsPlayingAudio(false), 3000);
    }
  };

  // Push to talk simulation or Web Speech API
  const handleToggleRecord = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }

    setIsRecording(true);
    setAudioTranscript('Listening to microphone (Whisper ASR)...');

    // Simulate speech recognition or hook Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
        recognition.interimResults = true;
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setAudioTranscript(transcript);
        };
        recognition.onend = () => {
          setIsRecording(false);
          if (audioTranscript && audioTranscript !== 'Listening to microphone (Whisper ASR)...') {
            submitQuestion(audioTranscript, true);
          }
        };
        recognition.start();
        return;
      } catch (err) {
        // Fallback simulation
      }
    }

    // Default simulation if Web Speech API is unavailable or blocked in sandbox
    setTimeout(() => {
      const mockQuery = lang === 'hi'
        ? 'सप्लायर Y के शटडाउन से कितने ऑर्डर प्रभावित होंगे?'
        : 'How many orders are affected by Supplier Y shutdown?';
      setAudioTranscript(mockQuery);
      setTimeout(() => {
        setIsRecording(false);
        submitQuestion(mockQuery, true);
      }, 1000);
    }, 1800);
  };

  const submitQuestion = (queryText: string, isVoice = false) => {
    if (!queryText.trim()) return;

    const userMsg: Message = {
      sender: 'user',
      text: queryText,
      hindiText: queryText,
      timestamp: 'Just now',
      isVoice
    };

    let replyEn = `ClearView analysis: Line 2 holds 9 days of cover. 3 customer orders (PO#4401, PO#4409, PO#4412 worth ₹28.5L) are exposed. Recommend placing order with Supplier Z within 48h.`;
    let replyHi = `ClearView विश्लेषण: लाइन 2 में केवल 9 दिनों का स्टॉक है। 3 ग्राहक ऑर्डर (₹28.5L मूल्य) जोखिम में हैं। 48 घंटे के भीतर सप्लायर Z से ऑर्डर करने की सलाह है।`;

    if (queryText.toLowerCase().includes('cover') || queryText.includes('कवर')) {
      replyEn = 'Current days of cover for Raw Material A is 9 days (10.8 days till physical stockout, 9 days to 1.0t safety stock breach).';
      replyHi = 'कच्चे माल A के लिए वर्तमान स्टॉक कवर 9 दिन है (शारीरिक कमी तक 10.8 दिन, 1.0 टन सुरक्षा सीमा तक 9 दिन)।';
    }

    const assistantMsg: Message = {
      sender: 'assistant',
      text: replyEn,
      hindiText: replyHi,
      timestamp: 'Just now',
      isVoice
    };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setInputText('');
    setAudioTranscript(null);

    // Speak response if voice was used
    if (isVoice) {
      speakResponse(lang === 'hi' ? replyHi : replyEn);
    }
  };

  return (
    <div className="bg-[#ECE2D2] rounded-card border border-[#DFD5C6] overflow-hidden shadow-xl flex flex-col h-full">
      {/* Top Bar with Language Toggle & STT/TTS Status */}
      <div className="bg-[#FFFFFF] px-4 py-3 border-b border-[#DFD5C6] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#611609]/20 border border-[#611609]/40 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-[#611609]" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#110300]">
              Voice & Conversational Intelligence
            </h4>
            <span className="text-[10px] text-[#685C54]">
              Whisper STT · Piper TTS (English + Hindi)
            </span>
          </div>
        </div>

        {/* English / Hindi Switch */}
        <div className="flex items-center gap-1 bg-[#ECE2D2] border border-[#DFD5C6] rounded-pill p-1 text-xs">
          <button
            onClick={() => setLang('en')}
            className={`px-2.5 py-0.5 rounded-full transition-colors ${
              lang === 'en' ? 'bg-[#611609] text-white font-medium' : 'text-[#685C54] hover:text-[#110300]'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLang('hi')}
            className={`px-2.5 py-0.5 rounded-full transition-colors ${
              lang === 'hi' ? 'bg-[#611609] text-white font-medium' : 'text-[#685C54] hover:text-[#110300]'
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* Chat Messages Transcript */}
      <div className="p-4 sm:p-5 flex-1 min-h-[280px] max-h-[340px] overflow-y-auto space-y-3.5 bg-[#F6F0E9]/50">
        {messages.map((m, idx) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={idx}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-[10px] text-[#685C54]">
                <span>{isUser ? 'Business Owner' : 'ClearView AI'}</span>
                {m.isVoice && <span className="text-[#611609] flex items-center gap-0.5"><Mic className="w-2.5 h-2.5" /> Voice</span>}
                <span>· {m.timestamp}</span>
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[#FFFFFF] text-[#110300] border border-[#DFD5C6] rounded-tr-none'
                    : 'bg-[#611609]/15 text-[#110300] border border-[#611609]/40 rounded-tl-none shadow-sm'
                }`}
              >
                <p>{lang === 'hi' && m.hindiText ? m.hindiText : m.text}</p>

                {!isUser && (
                  <div className="mt-2.5 pt-2 border-t border-[#611609]/30 flex items-center justify-between text-[11px]">
                    <span className="text-[#611609] font-medium flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Grounded in Business Twin
                    </span>
                    <button
                      onClick={() => speakResponse(lang === 'hi' && m.hindiText ? m.hindiText : m.text)}
                      className="text-[#611609] hover:text-white flex items-center gap-1 text-[10px] focus-ring rounded p-1"
                      title="Listen via Piper TTS"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isPlayingAudio ? 'Playing...' : 'Play Audio'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isRecording && (
          <div className="p-3 bg-[#FFFFFF] border border-[#611609] rounded-xl text-xs text-[#611609] flex items-center gap-2 animate-pulse">
            <Radio className="w-4 h-4 text-[#8F1D14] animate-ping" />
            <span>{audioTranscript || 'Listening to speech...'}</span>
          </div>
        )}
      </div>

      {/* Suggested Questions Pills */}
      <div className="px-4 py-2 bg-[#ECE2D2] border-t border-[#DFD5C6] flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[10px] text-[#685C54] shrink-0 font-medium">Try asking:</span>
        {suggestedQuestions.map((q, i) => (
          <button
            key={i}
            onClick={() => submitQuestion(lang === 'hi' ? q.hi : q.en, false)}
            className="text-[11px] bg-[#FFFFFF] hover:bg-[#DFD5C6] text-[#685C54] hover:text-[#110300] border border-[#DFD5C6] px-2.5 py-1 rounded-pill whitespace-nowrap transition-colors"
          >
            {lang === 'hi' ? q.hi : q.en}
          </button>
        ))}
      </div>

      {/* Input / Push to talk controls */}
      <div className="p-3 bg-[#FFFFFF] border-t border-[#DFD5C6] flex items-center gap-2">
        <button
          onClick={handleToggleRecord}
          className={`h-10 px-3 rounded-btn flex items-center gap-2 text-xs font-semibold transition-all focus-ring ${
            isRecording
              ? 'bg-[#8F1D14] text-white animate-pulse'
              : 'bg-[#611609]/20 border border-[#611609]/50 text-[#611609] hover:bg-[#611609]/30'
          }`}
          title="Push to talk (Speech to text)"
        >
          {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span className="hidden sm:inline">{isRecording ? 'Release to Send' : 'Push to Talk'}</span>
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuestion(inputText, false);
          }}
          className="flex-1 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={lang === 'hi' ? 'ClearView से अपने व्यवसाय के बारे में पूछें...' : 'Ask ClearView about your stock, suppliers or orders...'}
            className="w-full bg-[#ECE2D2] border border-[#DFD5C6] rounded-btn px-3 py-2 text-xs text-[#110300] placeholder-[#685C54] focus-ring focus:border-[#611609]"
          />
          <button
            type="submit"
            className="h-10 w-10 rounded-btn bg-[#611609] hover:bg-[#7D1E0C] text-white flex items-center justify-center shrink-0 focus-ring"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
