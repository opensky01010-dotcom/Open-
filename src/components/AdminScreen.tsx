import React from 'react';
import { Job, Language, User } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { ShieldAlert, Users, Briefcase, CheckCircle, AlertTriangle, Trash2, Megaphone } from 'lucide-react';

interface AdminScreenProps {
  jobs: Job[];
  workers: User[];
  language: Language;
  enableOpeningAd: boolean;
  setEnableOpeningAd: (val: boolean) => void;
}

export const AdminScreen: React.FC<AdminScreenProps> = ({
  jobs,
  workers,
  language,
  enableOpeningAd,
  setEnableOpeningAd,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white p-6 rounded-2xl shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-600/30 rounded-xl border border-emerald-500">
            <ShieldAlert className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-black">{t.adminDashboard}</h2>
            <p className="text-xs text-slate-300 mt-1">Manage users, employers, live job vacancies, and safety compliance reports.</p>
          </div>
        </div>
      </div>

      {/* Ad Control Card (Admin Only) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
            <Megaphone className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              {language === 'hi' ? 'ओपनिंग विज्ञापन नियंत्रण (One Ad Per App Open)' : 'App Opening Advertisement Control'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'hi' ? 'एडमिन तय करें कि ऐप खोलने पर स्पॉन्सर्ड विज्ञापन दिखाना है या नहीं।' : 'Admin control to turn On/Off the opening sponsored advertisement.'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setEnableOpeningAd(!enableOpeningAd)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow ${
            enableOpeningAd ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
          }`}
        >
          {enableOpeningAd ? (language === 'hi' ? 'चालू है (ON)' : 'ON') : (language === 'hi' ? 'बंद है (OFF)' : 'OFF')}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">{t.totalUsers}</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{workers.length + 154}</div>
          <span className="text-[10px] text-emerald-600 font-bold">128 active today</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">{t.totalJobs}</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{jobs.length}</div>
          <span className="text-[10px] text-emerald-600 font-bold">100% GPS verified</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">{t.totalPlacements}</span>
          <div className="text-2xl font-black text-slate-900 mt-1">1,420</div>
          <span className="text-[10px] text-emerald-600 font-bold">+18% this week</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <span className="text-xs text-slate-500 font-semibold">{t.complaints}</span>
          <div className="text-2xl font-black text-slate-900 mt-1">0</div>
          <span className="text-[10px] text-emerald-600 font-bold">All safe</span>
        </div>
      </div>

      {/* Active Jobs Table in Admin */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">Active Job Postings Moderation</h3>
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="font-bold text-slate-900">{job.title}</span>
                <p className="text-slate-500">{job.employerName} • ₹{job.salaryDaily}/day</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">Active</span>
                <button className="p-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
