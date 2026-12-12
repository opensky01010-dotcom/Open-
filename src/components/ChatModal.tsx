import React, { useState, useEffect, useRef } from 'react';
import { Language, ChatMessage } from '../types';
import { X, Send, Video, ShieldCheck, AlertCircle } from 'lucide-react';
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
  employerId = 'employer-default',
  jobId = 'job-default',
  language,
  onClose,
  onOpenVideo,
}) => {
  const isHi = language === 'hi';
  const currentUser = auth.currentUser;
  const currentUserId = currentUser ? currentUser.uid : 'guest-worker';
  const recipientId = employerId || 'employer-default';
  const isSelfChat = Boolean(currentUser && currentUser.uid === recipientId);
  const isVerifiedAuth = Boolean(
    currentUser && (currentUser.emailVerified || currentUser.phoneNumber)
  );

  const roomId = getChatRoomId(currentUserId, recipientId, jobId);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser || !isVerifiedAuth || isSelfChat) {
      setLoading(false);
      return;
    }
    const unsubscribe = subscribeToChatMessages(
      roomId,
      (fetchedMsgs) => {
        if (fetchedMsgs.length === 0) {
          setMessages([
            {
              id: 'init_welcome',
              senderId: recipientId,
              receiverId: currentUserId,
              text: isHi
                ? `नमस्ते! ${jobTitle} के लिए बातचीत शुरू हो गई है। आप अपने सवाल पूछ सकते हैं।`
                : `Hello! Chat session started for ${jobTitle}. Feel free to ask any questions.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
            },
          ]);
        } else {
          setMessages(fetchedMsgs);
        }
        setChatError(null);
        setLoading(false);
      },
      () => {
        setChatError(
          isHi
            ? 'रियल-टाइम चैट लोड नहीं हो सकी। कृपया अपना नेटवर्क या लॉगिन सत्र जांचें।'
            : 'Unable to load real-time chat. Please check your connection or verified sign-in.'
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser, isVerifiedAuth, isSelfChat, roomId, jobTitle, isHi, recipientId, currentUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || sending) return;

    setChatError(null);
    if (!currentUser || !isVerifiedAuth) {
      setChatError(
        isHi
          ? 'संदेश भेजने के लिए कृपया सत्यापित Google या मोबाइल OTP अकाउंट से लॉगिन करें।'
          : 'Please sign in with a verified Google or mobile OTP account to send messages.'
      );
      return;
    }
    if (isSelfChat) {
      setChatError(
        isHi
          ? 'आप अपने ही अकाउंट से चैट नहीं कर सकते।'
          : 'You cannot send chat messages to your own account.'
      );
      return;
    }

    setSending(true);
    try {
      await sendChatMessage({
        roomId,
        recipientId,
        recipientName: employerName,
        jobTitle,
        text: trimmed,
      });
      setInputText('');
    } catch {
      setChatError(
        isHi
          ? 'संदेश भेजा नहीं जा सका। कृपया इंटरनेट व लॉगिन स्थिति जांचकर पुनः प्रयास करें।'
          : 'Failed to send message. Check your network/sign-in status and try again.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full h-[520px] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        {/* Chat Header */}
        <div className="bg-emerald-700 text-white p-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-white text-emerald-800 font-bold flex items-center justify-center">
              {(employerName || 'U').charAt(0)}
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
              type="button"
              onClick={onOpenVideo}
              className="p-2 bg-emerald-800 hover:bg-emerald-900 rounded-xl text-white transition"
              title="Video Interview"
            >
              <Video className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 bg-emerald-800 hover:bg-emerald-900 rounded-xl text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Auth / Self-Chat / Error Notice */}
        {(!currentUser || !isVerifiedAuth) && (
          <div className="bg-amber-50 border-b border-amber-200 px-3.5 py-2 text-[11px] text-amber-900 font-semibold flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>
              {isHi
                ? 'रियल-टाइम चैट के लिए सत्यापित Google या मोबाइल OTP लॉगिन आवश्यक है।'
                : 'Verified Google or mobile OTP sign-in is required for live chat.'}
            </span>
          </div>
        )}
        {isSelfChat && (
          <div className="bg-blue-50 border-b border-blue-200 px-3.5 py-2 text-[11px] text-blue-900 font-semibold flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>
              {isHi
                ? 'यह आपकी अपनी पोस्ट है — किसी अन्य यूजर के लिए चैट खुली रहेगी।'
                : 'This is your own listing — other verified users can message you here.'}
            </span>
          </div>
        )}
        {chatError && (
          <div className="bg-rose-50 border-b border-rose-200 px-3.5 py-2 text-[11px] text-rose-800 font-semibold flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{chatError}</span>
          </div>
        )}

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
          {loading ? (
            <div className="text-center py-10 text-xs text-slate-400">
              {isHi ? 'चैट लोड हो रही है...' : 'Loading chat messages...'}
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
        <form onSubmit={(e) => void handleSend(e)} className="p-3 bg-white border-t border-slate-200 flex gap-2">
          <input
            type="text"
            maxLength={1000}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={sending || isSelfChat}
            placeholder={isHi ? 'संदेश लिखें (Text, Date, Time)...' : 'Type message...'}
            className="flex-1 bg-slate-100 px-3.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={sending || isSelfChat || !inputText.trim()}
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
