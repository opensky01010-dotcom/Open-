import React, { useState, useEffect, useRef } from 'react';
import { Language, ChatMessage } from '../types';
import { X, Send, Video, Phone, ShieldCheck } from 'lucide-react';
import { auth } from '../firebase';
import { getChatRoomId, sendChatMessage, subscribeToChatMessages } from '../services/chatService';

interface ChatModalProps {
  jobTitle: string;
  employerName: string;
  employerId?: string;
  jobId?: string;
  language: Language;
  onClose: () => void;
  onOpenVideo: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({
  jobTitle,
  employerName,
  employerId = 'employer_default',
  jobId = 'job_default',
  language,
  onClose,
  onOpenVideo,
}) => {
  const currentUser = auth.currentUser;
  const currentUserId = currentUser ? currentUser.uid : 'guest_worker';
  const recipientId = employerId;

  const roomId = getChatRoomId(currentUserId, recipientId, jobId);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }
    const unsubscribe = subscribeToChatMessages(
      roomId,
      (fetchedMsgs) => {
        if (fetchedMsgs.length === 0) {
          // Fallback initial greeting if room is brand new
          setMessages([
            {
              id: 'init_welcome',
              senderId: recipientId,
              receiverId: currentUserId,
              text:
                language === 'hi'
                  ? `नमस्ते! ${jobTitle} के लिए बातचीत शुरू हो गई है। आप अपने सवाल पूछ सकते हैं।`
                  : `Hello! Chat session started for ${jobTitle}. Feel free to ask any questions.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
            },
          ]);
        } else {
          setMessages(fetchedMsgs);
        }
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser, roomId, jobTitle, language, recipientId, currentUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const textToSend = inputText;
    setInputText('');

    try {
      await sendChatMessage({
        roomId,
        recipientId,
        recipientName: employerName,
        jobTitle,
        text: textToSend,
      });
    } catch {
      // Fallback local optimistic append if offline or unauthenticated
      const optimisticMsg: ChatMessage = {
        id: `opt_${Date.now()}`,
        senderId: currentUserId,
        receiverId: recipientId,
        text: textToSend,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
      };
      setMessages((prev) => [...prev, optimisticMsg]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full h-[520px] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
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
            <button
              onClick={onOpenVideo}
              className="p-2 bg-emerald-800 hover:bg-emerald-900 rounded-xl text-white transition"
              title="Video Interview"
            >
              <Video className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-emerald-800 hover:bg-emerald-900 rounded-xl text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
          {loading ? (
            <div className="text-center py-10 text-xs text-slate-400">
              {language === 'hi' ? 'चैट लोड हो रही है...' : 'Loading chat messages...'}
            </div>
          ) : (
            messages.map((m) => {
              const isMe = m.senderId === currentUserId;
              return (
                <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[78%] rounded-2xl p-3 text-xs shadow-sm ${
                      isMe
                        ? 'bg-emerald-700 text-white rounded-br-none'
                        : 'bg-white text-slate-800 rounded-bl-none border border-slate-200'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <div
                      className={`flex items-center justify-end gap-1.5 mt-1 text-[9px] ${
                        isMe ? 'text-emerald-200' : 'text-slate-400'
                      }`}
                    >
                      {m.date && <span>{m.date}</span>}
                      <span>{m.timestamp}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={language === 'hi' ? 'संदेश लिखें (Text, Date, Time)...' : 'Type message...'}
            className="flex-1 bg-slate-100 px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center justify-center transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
