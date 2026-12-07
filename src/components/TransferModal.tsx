import React, { useState } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { Send, X, CheckCircle, Wallet, Building2, Smartphone } from 'lucide-react';

interface TransferModalProps {
  balance: number;
  language: Language;
  onClose: () => void;
  onTransferSuccess: (amount: number) => void;
}

export const TransferModal: React.FC<TransferModalProps> = ({ balance, language, onClose, onTransferSuccess }) => {
  const t = TRANSLATIONS[language];
  const [method, setMethod] = useState<'upi' | 'bank'>('upi');
  const [destination, setDestination] = useState('');
  const [amount, setAmount] = useState<number>(500);
  const [success, setSuccess] = useState(false);

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || amount > balance) return;
    setSuccess(true);
    setTimeout(() => {
      onTransferSuccess(amount);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-4 text-white flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Wallet className="w-6 h-6 text-emerald-300" />
            <div>
              <h3 className="font-bold text-base">{language === 'hi' ? 'वॉलेट से पैसे ट्रांसफर करें' : 'Transfer Wallet Balance'}</h3>
              <p className="text-xs text-emerald-100">{language === 'hi' ? 'तत्काल बैंक या यूपीआई में पैसे भेजें' : 'Instant transfer to Bank Account or UPI ID'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle className="w-16 h-16 text-emerald-600 mx-auto animate-bounce" />
            <h4 className="font-bold text-lg text-slate-800">
              {language === 'hi' ? 'पैसे सफलतापूर्वक ट्रांसफर हो गए!' : 'Transfer Successful!'}
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'hi' ? `₹${amount} आपके खाते में भेज दिए गए हैं।` : `₹${amount} has been credited to your destination.`}
            </p>
          </div>
        ) : (
          <form onSubmit={handleTransfer} className="p-5 space-y-4">
            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 flex justify-between items-center">
              <span className="text-xs font-semibold text-emerald-900">{language === 'hi' ? 'उपलब्ध बैलेंस (Available Balance):' : 'Available Balance:'}</span>
              <span className="text-base font-black text-emerald-800">₹{balance}.00</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                {language === 'hi' ? 'ट्रांसफर का माध्यम (Transfer Mode):' : 'Transfer Mode:'}
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setMethod('upi')}
                  className={`p-2.5 rounded-xl font-medium border text-center transition ${method === 'upi' ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                >
                  📱 UPI ID / Phone Pay
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('bank')}
                  className={`p-2.5 rounded-xl font-medium border text-center transition ${method === 'bank' ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                >
                  🏦 {language === 'hi' ? 'बैंक खाता (Bank A/C)' : 'Bank Account'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {method === 'upi' 
                  ? (language === 'hi' ? 'UPI ID या मोबाइल नंबर दर्ज करें:' : 'Enter UPI ID or Mobile Number:')
                  : (language === 'hi' ? 'बैंक खाता संख्या और IFSC कोड:' : 'Enter Bank A/C & IFSC Code:')}
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder={method === 'upi' ? '9876543210@paytm या ybl' : 'A/C: 1234567890, IFSC: SBIN0001234'}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'hi' ? 'राशि (Amount in ₹):' : 'Amount in ₹:'}
              </label>
              <input
                type="number"
                max={balance}
                min={1}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>{language === 'hi' ? `₹${amount} तुरंत ट्रांसफर करें` : `Transfer ₹${amount} Now`}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
