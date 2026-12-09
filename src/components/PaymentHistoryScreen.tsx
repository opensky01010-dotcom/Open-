import React, { useState } from 'react';
import { Language, WorkAgreement, GpsCheckIn } from '../types';
import {
  Wallet,
  Calendar,
  Send,
  FileSignature,
  Navigation,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { TransferModal } from './TransferModal';

interface PaymentHistoryScreenProps {
  language: Language;
  workAgreements?: WorkAgreement[];
  gpsCheckIns?: GpsCheckIn[];
}

export const PaymentHistoryScreen: React.FC<PaymentHistoryScreenProps> = ({
  language,
  workAgreements = [],
  gpsCheckIns = [],
}) => {
  const isHi = language === 'hi';
  const [activeSubTab, setActiveSubTab] = useState<'payments' | 'work' | 'complaints'>('payments');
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

  const savedComplaints: Array<{
    ticketId: string;
    category: string;
    details: string;
    employerName?: string;
    createdAt: string;
  }> = (() => {
    try {
      const raw = localStorage.getItem('livejob_complaints');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })();

  const totalEarned = transactions
    .filter((t) => t.status.includes('Paid'))
    .reduce((acc, t) => acc + t.amount, 0);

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
    <div className="max-w-xl mx-auto space-y-5 pb-20">
      {/* Wallet Balance Card */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-6 rounded-3xl shadow-xl space-y-4">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <span className="text-xs uppercase tracking-wider font-semibold text-emerald-100 flex items-center gap-1.5">
            <Wallet className="w-4 h-4" />{' '}
            {isHi ? 'डिजिटल मजदूरी व कार्य रिकॉर्ड' : 'Digital Wage & Work Ledger'}
          </span>
          <span className="bg-emerald-900 text-emerald-200 text-[10px] px-2.5 py-1 rounded-full font-bold">
            0% Worker Fee • Digital Record
          </span>
        </div>
        <div className="flex justify-between items-end gap-2">
          <div>
            <div className="text-3xl font-black">₹{totalEarned}.00</div>
            <p className="text-xs text-emerald-100 mt-1">
              {isHi
                ? 'बिना किसी छिपे कमीशन के पूरा डिजिटल भुगतान इतिहास'
                : 'Complete digital wage history with zero hidden commissions'}
            </p>
          </div>
          <button
            onClick={() => setShowTransferModal(true)}
            className="bg-white hover:bg-emerald-50 text-emerald-800 font-bold px-4 py-2.5 rounded-xl shadow-md transition flex items-center gap-1.5 text-xs whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>{isHi ? 'पैसे ट्रांसफर करें' : 'Transfer Money'}</span>
          </button>
        </div>
      </div>

      {/* Zero Brokerage Notice */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-xs text-emerald-900 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
        <span>
          {isHi
            ? 'कोई जबरन दलाली नहीं: कामगारों से नौकरी पाने का कोई छिपा शुल्क या कमीशन नहीं लिया जाता।'
            : 'No Hidden Brokerage: Workers are never charged illegal job fees or hidden commissions.'}
        </span>
      </div>

      {/* Sub-Tabs for Payments, Agreements/GPS, Complaints */}
      <div className="grid grid-cols-3 bg-white p-1 rounded-2xl border border-slate-200 text-xs font-bold shadow-sm">
        <button
          type="button"
          onClick={() => setActiveSubTab('payments')}
          className={`py-2 rounded-xl transition ${
            activeSubTab === 'payments' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600'
          }`}
        >
          💰 {isHi ? 'भुगतान' : 'Payments'} ({transactions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('work')}
          className={`py-2 rounded-xl transition ${
            activeSubTab === 'work' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600'
          }`}
        >
          📄 {isHi ? 'अनुबंध/GPS' : 'Work & GPS'} ({workAgreements.length + gpsCheckIns.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('complaints')}
          className={`py-2 rounded-xl transition ${
            activeSubTab === 'complaints' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600'
          }`}
        >
          ⚖️ {isHi ? 'शिकायतें' : 'Complaints'} ({savedComplaints.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeSubTab === 'payments' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            {isHi ? 'दैनिक भुगतान और लेजर इतिहास (Payment History)' : 'Daily Wage & Payment History'}
          </h3>

          <div className="space-y-3">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center gap-2"
              >
                <div className="space-y-1">
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                    {tx.date} • ID: {tx.id}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">
                    {isHi ? tx.titleHi : tx.title}
                  </h4>
                  <p className="text-xs text-slate-500">Employer: {tx.employer}</p>
                </div>
                <div className="text-right">
                  <div
                    className={`text-base font-black ${
                      tx.type === 'debit' ? 'text-red-600' : 'text-emerald-800'
                    }`}
                  >
                    {tx.type === 'debit' ? `-₹${tx.amount}` : `+₹${tx.amount}`}
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold inline-block mt-1 ${
                      tx.status.includes('Paid') || tx.status.includes('Completed')
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSubTab === 'work' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4 text-xs">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <FileSignature className="w-4 h-4 text-emerald-600" />
            {isHi ? 'डिजिटल Work Agreements व GPS चेक-इन' : 'Digital Work Agreements & GPS Check-Ins'}
          </h3>

          {workAgreements.length === 0 && gpsCheckIns.length === 0 ? (
            <p className="text-slate-500 text-center py-4">
              {isHi
                ? 'अभी कोई डिजिटल Work Agreement या GPS चेक-इन रिकॉर्ड नहीं है। जॉब डिटेल या "मेरी नौकरियाँ" से जोड़ें।'
                : 'No signed Work Agreements or GPS check-ins yet. Sign an agreement on any job or check in from My Jobs.'}
            </p>
          ) : (
            <div className="space-y-3">
              {workAgreements.map((a) => (
                <div key={a.id} className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                  <div className="flex justify-between font-bold text-emerald-950">
                    <span>📄 {a.jobTitle}</span>
                    <span>{a.id}</span>
                  </div>
                  <p className="text-emerald-900">
                    ₹{a.salaryDaily}/day • {a.paymentSchedule}
                  </p>
                  <p className="text-[11px] text-emerald-800">
                    {a.employerName} • Signed: {a.signedAt}
                  </p>
                </div>
              ))}
              {gpsCheckIns.map((c) => (
                <div key={c.id} className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-blue-950">
                    <Navigation className="w-3.5 h-3.5 text-blue-700" />
                    <span>{c.jobTitle}</span>
                  </div>
                  <p className="text-blue-900">
                    {c.siteAddress} ({c.lat.toFixed(4)}, {c.lng.toFixed(4)})
                  </p>
                  <p className="text-[11px] text-blue-700">Checked in: {c.checkedInAt}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'complaints' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4 text-xs">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            {isHi ? 'दर्ज शिकायतों और विवादों का रिकॉर्ड' : 'Recorded Complaints & Disputes'}
          </h3>
          {savedComplaints.length === 0 ? (
            <p className="text-slate-500 text-center py-4">
              {isHi ? 'कोई दर्ज शिकायत नहीं मिली — सभी रिकॉर्ड सुरक्षित हैं।' : 'No filed complaints found.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {savedComplaints.map((c) => (
                <div key={c.ticketId} className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
                  <div className="flex justify-between font-bold text-rose-950">
                    <span>#{c.ticketId} ({c.category})</span>
                    <span>{c.createdAt}</span>
                  </div>
                  <p className="text-rose-900">{c.details}</p>
                  {c.employerName && <p className="text-[11px] text-rose-700">Ref: {c.employerName}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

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
