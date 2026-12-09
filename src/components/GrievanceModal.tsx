import React, { useState } from 'react';
import { Job, Language } from '../types';
import { getTranslations } from '../data/translations';
import {
  Send,
  X,
  ShieldAlert,
  PhoneCall,
  HeartPulse,
  CheckCircle,
  FileText,
} from 'lucide-react';

interface SavedComplaint {
  ticketId: string;
  filerRole: 'worker' | 'employer';
  category: string;
  employerName: string;
  evidenceNote?: string;
  details: string;
  replyNote?: string;
  createdAt: string;
}

interface GrievanceModalProps {
  language: Language;
  initialJob?: Job | null;
  onClose: () => void;
  onOpenInsuranceClaim?: () => void;
  onOpenFullDisputeCenter?: () => void;
}

export const GrievanceModal: React.FC<GrievanceModalProps> = ({
  language,
  initialJob,
  onClose,
  onOpenInsuranceClaim,
  onOpenFullDisputeCenter,
}) => {
  const t = getTranslations(language);
  const isHi = language === 'hi';

  const [filerRole, setFilerRole] = useState<'worker' | 'employer'>('worker');
  const [category, setCategory] = useState<
    'accident' | 'safety' | 'payment' | 'fraud' | 'insurance' | 'quality_tools'
  >('safety');
  const [employerContext, setEmployerContext] = useState(
    initialJob ? `${initialJob.employerName} — ${initialJob.location.address}` : ''
  );
  const [evidenceNote, setEvidenceNote] = useState('');
  const [messages, setMessages] = useState<
    Array<{ sender: 'user' | 'support'; text: string; time: string }>
  >([
    {
      sender: 'support',
      text: isHi
        ? 'नमस्कार! लाइव जॉब निष्पक्ष शिकायत व विवाद समाधान केंद्र में स्वागत है। यहाँ कामगार और काम देने वाले दोनों शिकायत दर्ज कर सकते हैं, सबूत जोड़ सकते हैं और जवाब दे सकते हैं।'
        : 'Welcome to Live Job Fair Grievance & Dispute Cell. Both workers and employers can file complaints, attach evidence notes, and respond.',
      time: 'Live',
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [savedComplaints, setSavedComplaints] = useState<SavedComplaint[]>(() => {
    try {
      const raw = localStorage.getItem('livejob_complaints');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const ticketId = `LJ-${Math.floor(1000 + Math.random() * 9000)}`;
    const roleLabel =
      filerRole === 'worker' ? (isHi ? 'कामगार' : 'Worker') : isHi ? 'नियोक्ता' : 'Employer';
    const userText = `[${roleLabel}] ${category.toUpperCase()}${
      employerContext ? ` (${employerContext})` : ''
    }: ${inputMsg.trim()}${evidenceNote ? ` | 📎 सबूत: ${evidenceNote.trim()}` : ''}`;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsgs = [...messages, { sender: 'user' as const, text: userText, time: timeNow }];
    setMessages(newMsgs);

    const record: SavedComplaint = {
      ticketId,
      filerRole,
      category,
      employerName: employerContext.trim() || 'General',
      evidenceNote: evidenceNote.trim() || undefined,
      details: inputMsg.trim(),
      createdAt: timeNow,
    };
    const updatedList = [record, ...savedComplaints].slice(0, 10);
    setSavedComplaints(updatedList);
    localStorage.setItem('livejob_complaints', JSON.stringify(updatedList));

    setInputMsg('');
    setEvidenceNote('');
    setSubmitted(true);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'support',
          text: isHi
            ? `शिकायत व सबूत रिकॉर्ड सुरक्षित हो गए (Ticket #${ticketId})। दूसरे पक्ष को जवाब देने का अवसर दिया जाएगा और 24 घंटे में निष्पक्ष कार्रवाई की जाएगी।`
            : `Complaint & evidence recorded (Ticket #${ticketId}). Both parties will get an opportunity to respond within 24 hours.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 500);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh] border border-slate-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 to-rose-800 p-4 text-white flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-yellow-300" />
            <div>
              <h3 className="font-bold text-base">
                {isHi ? 'निष्पक्ष शिकायत व विवाद समाधान केंद्र' : 'Fair Grievance & Dispute Resolution'}
              </h3>
              <p className="text-xs text-red-100">
                {isHi
                  ? 'कामगार और काम देने वाले दोनों के लिए शिकायत, सबूत व जवाब प्रणाली'
                  : 'For both Workers & Employers — File complaints, attach proof & reply'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {onOpenFullDisputeCenter && (
          <div className="bg-indigo-950 text-white px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-indigo-100">
              {isHi
                ? '⚖️ फोटो/वीडियो सबूत, बराबर जवाब व Admin जाँच वाले Dispute Portal में जाएँ:'
                : '⚖️ Upload Photo/Video proof & get tracked Admin review:'}
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullDisputeCenter();
              }}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold whitespace-nowrap"
            >
              {isHi ? 'Dispute Portal खोलें' : 'Open Dispute Portal'}
            </button>
          </div>
        )}

        {/* Role & Category & Evidence */}
        {!submitted && (
          <div className="p-4 bg-red-50 border-b border-red-100 space-y-2.5">
            {/* Filer Role Toggle */}
            <div className="flex bg-white p-1 rounded-xl border border-red-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => setFilerRole('worker')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  filerRole === 'worker' ? 'bg-red-600 text-white shadow' : 'text-slate-600'
                }`}
              >
                👷 {isHi ? 'मैं कामगार हूँ' : 'I am a Worker'}
              </button>
              <button
                type="button"
                onClick={() => setFilerRole('employer')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  filerRole === 'employer' ? 'bg-red-600 text-white shadow' : 'text-slate-600'
                }`}
              >
                🏢 {isHi ? 'मैं काम देने वाला हूँ' : 'I am an Employer'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setCategory('accident')}
                className={`p-2 rounded-lg font-medium border text-left transition ${
                  category === 'accident'
                    ? 'bg-red-600 text-white border-red-600 shadow'
                    : 'bg-white text-slate-700 border-red-200'
                }`}
              >
                🚑 {isHi ? 'कार्यस्थल दुर्घटना' : 'Site Accident'}
              </button>
              <button
                type="button"
                onClick={() => setCategory('payment')}
                className={`p-2 rounded-lg font-medium border text-left transition ${
                  category === 'payment'
                    ? 'bg-red-600 text-white border-red-600 shadow'
                    : 'bg-white text-slate-700 border-red-200'
                }`}
              >
                💰 {isHi ? 'मजदूरी / भुगतान' : 'Wage Dispute'}
              </button>
              <button
                type="button"
                onClick={() => setCategory('safety')}
                className={`p-2 rounded-lg font-medium border text-left transition ${
                  category === 'safety'
                    ? 'bg-red-600 text-white border-red-600 shadow'
                    : 'bg-white text-slate-700 border-red-200'
                }`}
              >
                ⛑️ {isHi ? 'सुरक्षा की कमी' : 'Unsafe Site'}
              </button>
              <button
                type="button"
                onClick={() => setCategory('quality_tools')}
                className={`p-2 rounded-lg font-medium border text-left transition ${
                  category === 'quality_tools'
                    ? 'bg-red-600 text-white border-red-600 shadow'
                    : 'bg-white text-slate-700 border-red-200'
                }`}
              >
                🛠️ {isHi ? 'औजार / गुणवत्ता विवाद' : 'Tools / Quality'}
              </button>
              <button
                type="button"
                onClick={() => setCategory('insurance')}
                className={`p-2 rounded-lg font-medium border text-left transition ${
                  category === 'insurance'
                    ? 'bg-red-600 text-white border-red-600 shadow'
                    : 'bg-white text-slate-700 border-red-200'
                }`}
              >
                🏥 {isHi ? 'बीमा क्लेम विवाद' : 'Insurance Claim'}
              </button>
              <button
                type="button"
                onClick={() => setCategory('fraud')}
                className={`p-2 rounded-lg font-medium border text-left transition ${
                  category === 'fraud'
                    ? 'bg-red-600 text-white border-red-600 shadow'
                    : 'bg-white text-slate-700 border-red-200'
                }`}
              >
                ⚠️ {isHi ? 'धोखाधड़ी / फर्जीवाड़ा' : 'Fraud / Scam'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={employerContext}
                onChange={(e) => setEmployerContext(e.target.value)}
                placeholder={
                  isHi ? 'दूसरे पक्ष का नाम व साइट स्थान' : 'Other Party Name & Site'
                }
                className="w-full bg-white border border-red-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
              />
              <div className="relative">
                <FileText className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  value={evidenceNote}
                  onChange={(e) => setEvidenceNote(e.target.value)}
                  placeholder={
                    isHi ? 'सबूत/रिफरेंस (UPI ID, फोटो, बिल)' : 'Evidence/Proof (UPI ID, Bill, Photo)'
                  }
                  className="w-full bg-white border border-red-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800"
                />
              </div>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm shadow-sm ${
                  m.sender === 'user'
                    ? 'bg-red-600 text-white rounded-br-none'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                }`}
              >
                <p>{m.text}</p>
                <span
                  className={`block text-[10px] mt-1 text-right ${
                    m.sender === 'user' ? 'text-red-200' : 'text-slate-400'
                  }`}
                >
                  {m.time}
                </span>
              </div>
            </div>
          ))}

          {savedComplaints.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
              <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                {isHi ? 'दर्ज शिकायत व सबूत रिकॉर्ड (Saved Tickets)' : 'Saved Complaint & Evidence Tickets'}
              </div>
              {savedComplaints.slice(0, 3).map((c) => (
                <div key={c.ticketId} className="text-[11px] text-slate-600 border-t border-slate-100 pt-1">
                  <strong className="text-red-700">#{c.ticketId}</strong> [{c.filerRole}] ({c.category}) —{' '}
                  {c.details}
                  {c.evidenceNote ? ` • 📎 ${c.evidenceNote}` : ''}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Helpline & Claim Support Strip */}
        <div className="bg-amber-50 px-4 py-2 text-[11px] text-amber-900 border-t border-amber-200 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap font-bold">
            <a href="tel:108" className="text-rose-700 hover:underline flex items-center gap-0.5">
              <PhoneCall className="w-3 h-3" /> 108
            </a>
            <a href="tel:112" className="text-rose-700 hover:underline">
              • 112
            </a>
            <a href="tel:14434" className="text-emerald-800 hover:underline">
              • 14434 (श्रम)
            </a>
            <a href="tel:1930" className="text-indigo-800 hover:underline">
              • 1930 (ठगी/साइबर)
            </a>
          </div>
          {onOpenInsuranceClaim && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInsuranceClaim();
              }}
              className="text-teal-800 font-bold underline flex items-center gap-1"
            >
              <HeartPulse className="w-3 h-3" /> {t.insuranceClaimBtn}
            </button>
          )}
        </div>

        {/* Input Box */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2">
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder={
              isHi
                ? 'शिकायत, जवाब या विवरण लिखें...'
                : 'Type complaint, response, or details...'
            }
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
