import React, { useState } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { Wallet, ArrowDownRight, ArrowUpRight, CheckCircle2, Clock, Calendar, ShieldCheck, Send } from 'lucide-react';
import { TransferModal } from './TransferModal';

interface PaymentHistoryScreenProps {
  language: Language;
}

export const PaymentHistoryScreen: React.FC<PaymentHistoryScreenProps> = ({ language }) => {
  const [transactions, setTransactions] = useState([
    {
      id: 'tx_1',
      title: 'Daily Wage - Electrician Work (2 Days)',
      titleHi: 'दैनिक मजदूरी - इलेक्ट्रीशियन काम (2 दिन)',
      employer: 'Vikram Infra Ltd',
      amount: 1900,
      type: 'credit',
      status: 'Paid (भुगतान हो गया)',
      date: '04 Dec 2026',
    },
    {
      id: 'tx_2',
      title: 'Advance Payment for Site Work',
      titleHi: 'साइट कार्य के लिए अग्रिम भुगतान (Advance)',
      employer: 'Sunil Contractors',
      amount: 1000,
      type: 'credit',
      status: 'Paid (भुगतान हो गया)',
      date: '02 Dec 2026',
    },
    {
      id: 'tx_3',
      title: 'Daily Wage - Wiring Installation',
      titleHi: 'दैनिक मजदूरी - वायरिंग इंस्टॉलेशन',
      employer: 'Anil Verma (Homeowner)',
      amount: 950,
      type: 'credit',
      status: 'Pending (लंबित)',
      date: 'Today',
    },
  ]);

  const [showTransferModal, setShowTransferModal] = useState(false);

  const totalEarned = transactions.filter(t => t.status.includes('Paid')).reduce((acc, t) => acc + t.amount, 0);

  const handleTransferSuccess = (amount: number) => {
    const newTx = {
      id: `tx_${Date.now()}`,
      title: `Bank / UPI Transfer Withdrawal`,
      titleHi: `बैंक / यूपीआई ट्रांसफर निकासी`,
      employer: `Self Transfer`,
      amount: amount,
      type: 'debit',
      status: 'Completed (सफल)',
      date: 'Just Now',
    };
    setTransactions([newTx, ...transactions]);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-20">
      {/* Wallet Balance Card */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-6 rounded-3xl shadow-xl space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-xs uppercase tracking-wider font-semibold text-emerald-100 flex items-center gap-1.5">
            <Wallet className="w-4 h-4" /> {language === 'hi' ? 'कुल कमाई / लेजर बैलेंस' : 'Total Earnings / Ledger Balance'}
          </span>
          <span className="bg-emerald-900 text-emerald-200 text-[10px] px-2.5 py-1 rounded-full font-bold">
            UPI / Cash Secured
          </span>
        </div>
        <div className="flex justify-between items-end">
          <div>
            <div className="text-3xl font-black">₹{totalEarned}.00</div>
            <p className="text-xs text-emerald-100 mt-1">
              {language === 'hi' ? 'सभी पूर्ण किए गए कार्यों का पारिश्रमिक इतिहास' : 'Verified remuneration history of all completed jobs'}
            </p>
          </div>
          <button
            onClick={() => setShowTransferModal(true)}
            className="bg-white hover:bg-emerald-50 text-emerald-800 font-bold px-4 py-2.5 rounded-xl shadow-md transition flex items-center gap-1.5 text-xs"
          >
            <Send className="w-4 h-4" />
            <span>{language === 'hi' ? 'पैसे ट्रांसफर करें' : 'Transfer Money'}</span>
          </button>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-600" />
          {language === 'hi' ? 'दैनिक भुगतान और लेजर इतिहास (Payment History)' : 'Daily Wage & Payment History'}
        </h3>

        <div className="space-y-3">
          {transactions.map((tx) => (
            <div key={tx.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
              <div className="space-y-1">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">{tx.date}</span>
                <h4 className="font-bold text-slate-900 text-sm mt-1">{language === 'hi' ? tx.titleHi : tx.title}</h4>
                <p className="text-xs text-slate-500">Employer: {tx.employer}</p>
              </div>
              <div className="text-right">
                <div className={`text-base font-black ${tx.type === 'debit' ? 'text-red-600' : 'text-emerald-800'}`}>
                  {tx.type === 'debit' ? `-₹${tx.amount}` : `+₹${tx.amount}`}
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold inline-block mt-1 ${
                  tx.status.includes('Paid') || tx.status.includes('Completed') ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {tx.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showTransferModal && (
        <TransferModal
          balance={totalEarned}
          language={language}
          onClose={() => setShowTransferModal(false)}
          onTransferSuccess={handleTransferSuccess}
        />
      )}
    </div>
  );
};
