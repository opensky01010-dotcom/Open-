import React, { useState } from 'react';
import { Language, ChatMessage } from '../types';
import { X, Send, Video, Phone, ShieldCheck } from 'lucide-react';

interface ChatModalProps {
  jobTitle: string;
  employerName: string;
  language: Language;
  onClose: () => void;
  onOpenVideo: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({
  jobTitle,
  employerName,
  language,
  onClose,
  onOpenVideo,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      senderId: 'employer',
      receiverId: 'worker',
      text: language === 'hi' 
        ? `नमस्ते! ${jobTitle} के लिए आपकी एप्लीकेशन मिल गई है। क्या आप कल सुबह इंटरव्यू के लिए उपलब्ध हैं?`
        : `Hello! We received your application for ${jobTitle}. Are you available for an interview tomorrow morning?`,
      timestamp: '10:30 AM',
    }
  ]);
  const [inputText, setInputText] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: ChatMessage = {
      id: String(Date.now()),
      senderId: 'worker',
      receiverId: 'employer',
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([...messages, newMsg]);
    setInputText('');

    // Simulated reply
    setTimeout(() => {
      const replyMsg: ChatMessage = {
        id: String(Date.now() + 1),
        senderId: 'employer',
        receiverId: 'worker',
        text: language === 'hi'
          ? 'बहुत बढ़िया! कृपया दिए गए समय पर ऑनलाइन वीडियो इंटरव्यू ज्वाइन करें।'
          : 'Great! Please join the online video interview at the scheduled time.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, replyMsg]);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full h-[500px] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        {/* Chat Header */}
        <div className="bg-emerald-700 text-white p-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-white text-emerald-800 font-bold flex items-center justify-center">
              {employerName.charAt(0)}
            </div>
            <div>
              <h4 className="font-bold text-sm flex items-center gap-1">
                {employerName} <ShieldCheck className="w-4 h-4 text-emerald-300" />
              </h4>
              <p className="text-[11px] text-emerald-100 truncate max-w-[200px]">{jobTitle}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={onOpenVideo} className="p-2 bg-emerald-800 hover:bg-emerald-900 rounded-xl text-white transition" title="Video Interview">
              <Video className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-2 bg-emerald-800 hover:bg-emerald-900 rounded-xl text-white transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
          {messages.map((m) => {
            const isMe = m.senderId === 'worker';
            return (
              <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl p-3 text-xs shadow-sm ${
                  isMe ? 'bg-emerald-700 text-white rounded-br-none' : 'bg-white text-slate-800 rounded-bl-none border border-slate-200'
                }`}>
                  <p>{m.text}</p>
                  <span className={`block text-[9px] mt-1 text-right ${isMe ? 'text-emerald-200' : 'text-slate-400'}`}>
                    {m.timestamp}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={language === 'hi' ? 'संदेश लिखें...' : 'Type message...'}
            className="flex-1 bg-slate-100 px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
          />
          <button type="submit" className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center justify-center transition">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
