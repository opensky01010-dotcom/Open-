import React, { useState } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { MessageSquareWarning, Send, X, ShieldAlert, CheckCircle, PhoneCall } from 'lucide-react';

interface GrievanceModalProps {
  language: Language;
  onClose: () => void;
}

export const GrievanceModal: React.FC<GrievanceModalProps> = ({ language, onClose }) => {
  const t = TRANSLATIONS[language];
  const [category, setCategory] = useState<'payment' | 'fraud' | 'safety' | 'dispute' | 'other'>('payment');
  const [description, setDescription] = useState('');
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'support'; text: string; time: string }>>([
    {
      sender: 'support',
      text: language === 'hi' 
        ? 'नमस्कार! लाइव जॉब सपोर्ट एंड ग्रीवांस सेल में आपका स्वागत है। आपकी क्या शिकायत या विवाद है? हम 24 घंटे के भीतर न्यायसंगत समाधान सुनिश्चित करते हैं।'
        : 'Hello! Welcome to Live Job Support & Grievance Cell. What is your complaint or dispute? We ensure fair resolution within 24 hours.',
      time: '10:00 AM'
    }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim() && !description.trim()) return;

    const userText = inputMsg || `${category.toUpperCase()}: ${description}`;
    const newMsgs = [...messages, { sender: 'user' as const, text: userText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }];
    setMessages(newMsgs);
    setInputMsg('');
    setDescription('');
    setSubmitted(true);

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          sender: 'support',
          text: language === 'hi'
            ? 'तैयार! आपकी शिकायत (Ticket #LJ-9821) दर्ज कर ली गई है। हमारी लीगल और सपोर्ट टीम इसकी जांच कर रही है और आपको तुरंत कॉल किया जाएगा।'
            : 'Received! Your complaint (Ticket #LJ-9821) has been registered. Our legal and support team is investigating and will call you shortly.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] border border-slate-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 to-rose-800 p-4 text-white flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-yellow-300 animate-pulse" />
            <div>
              <h3 className="font-bold text-base">{language === 'hi' ? 'शिकायत और विवाद समाधान केंद्र' : 'Grievance & Dispute Resolution'}</h3>
              <p className="text-xs text-red-100">{language === 'hi' ? 'धोखाधड़ी, मजदूरी भुगतान या सुरक्षा संबंधी शिकायत दर्ज करें' : 'Report fraud, non-payment, or safety issues'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Category selector if not submitted */}
        {!submitted && (
          <div className="p-4 bg-red-50 border-b border-red-100">
            <label className="block text-xs font-bold text-red-900 mb-2">
              {language === 'hi' ? 'शिकायत का विषय चुनें (Select Issue Category):' : 'Select Complaint Category:'}
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setCategory('payment')}
                className={`p-2 rounded-lg font-medium border text-left transition ${category === 'payment' ? 'bg-red-600 text-white border-red-600 shadow' : 'bg-white text-slate-700 border-red-200 hover:bg-red-100'}`}
              >
                💰 {language === 'hi' ? 'मजदूरी / भुगतान विवाद' : 'Salary / Payment Dispute'}
              </button>
              <button
                type="button"
                onClick={() => setCategory('fraud')}
                className={`p-2 rounded-lg font-medium border text-left transition ${category === 'fraud' ? 'bg-red-600 text-white border-red-600 shadow' : 'bg-white text-slate-700 border-red-200 hover:bg-red-100'}`}
              >
                ⚠️ {language === 'hi' ? 'धोखाधड़ी (Fraud / Scam)' : 'Fraud / Scam Report'}
              </button>
              <button
                type="button"
                onClick={() => setCategory('safety')}
                className={`p-2 rounded-lg font-medium border text-left transition ${category === 'safety' ? 'bg-red-600 text-white border-red-600 shadow' : 'bg-white text-slate-700 border-red-200 hover:bg-red-100'}`}
              >
                🚨 {language === 'hi' ? 'सुरक्षा या दुर्घटना (Safety)' : 'Safety / Accident'}
              </button>
              <button
                type="button"
                onClick={() => setCategory('dispute')}
                className={`p-2 rounded-lg font-medium border text-left transition ${category === 'dispute' ? 'bg-red-600 text-white border-red-600 shadow' : 'bg-white text-slate-700 border-red-200 hover:bg-red-100'}`}
              >
                ⚔️ {language === 'hi' ? 'आपसी विवाद (Larai / Dispute)' : 'Labor Dispute'}
              </button>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                m.sender === 'user' 
                  ? 'bg-red-600 text-white rounded-br-none' 
                  : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
              }`}>
                <p>{m.text}</p>
                <span className={`block text-[10px] mt-1 text-right ${m.sender === 'user' ? 'text-red-200' : 'text-slate-400'}`}>
                  {m.time}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Legal warning notice */}
        <div className="bg-amber-50 px-4 py-2 text-[11px] text-amber-900 border-t border-amber-200 flex items-center justify-between">
          <span>⚖️ {language === 'hi' ? 'नियम और शर्तें: धोखाधड़ी पर 3 साल तक की जेल या कोर्ट कार्रवाई अनिवार्य है।' : 'Legal Notice: Fraud leads to strict 3-year jail & court action.'}</span>
          <a href="tel:112" className="flex items-center text-red-700 font-bold hover:underline">
            <PhoneCall className="w-3 h-3 mr-1" /> 112 / 108
          </a>
        </div>

        {/* Input Box */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2">
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder={language === 'hi' ? 'अपनी शिकायत विस्तार से लिखें...' : 'Type your complaint details...'}
            className="flex-1 bg-slate-100 border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          <button
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white p-2.5 rounded-xl transition shadow"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
