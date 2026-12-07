import React, { useState } from 'react';
import { User, Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { X, Send, CheckCircle, ShieldCheck, MapPin, DollarSign, Utensils, Bath, Droplets } from 'lucide-react';

interface HireWorkerModalProps {
  worker: User;
  language: Language;
  onClose: () => void;
}

export const HireWorkerModal: React.FC<HireWorkerModalProps> = ({
  worker,
  language,
  onClose,
}) => {
  const [jobTitle, setJobTitle] = useState(`${worker.profession ? worker.profession.toUpperCase() : 'Skilled'} Work for Today`);
  const [dailySalary, setDailySalary] = useState(worker.expectedSalary ? Math.round(worker.expectedSalary / 26) : 900);
  const [workAddress, setWorkAddress] = useState('Connaught Place, New Delhi (My Site)');
  const [foodProvided, setFoodProvided] = useState(true);
  const [drinkingWater, setDrinkingWater] = useState(true);
  const [toiletAccess, setToiletAccess] = useState(true);
  const [travelPaidBy, setTravelPaidBy] = useState<'employer' | 'worker'>('employer');
  const [durationDays, setDurationDays] = useState(1);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-emerald-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-5 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white text-emerald-800 rounded-full flex items-center justify-center font-bold text-lg shadow">
              {worker.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-black text-base flex items-center gap-1">
                {language === 'hi' ? `${worker.name} को काम पर बुलाएं` : `Hire & Summon ${worker.name}`}
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
              </h3>
              <p className="text-xs text-emerald-100 capitalize">{worker.profession} • ⭐ {worker.rating}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-emerald-800 hover:bg-emerald-900 rounded-full text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {sent ? (
            <div className="bg-emerald-50 border border-emerald-300 p-6 rounded-2xl text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-600 text-white rounded-full mx-auto flex items-center justify-center text-3xl shadow-lg animate-bounce">
                ✓
              </div>
              <h4 className="font-bold text-emerald-900 text-lg">
                {language === 'hi' ? 'काम का बुलावा (Work Invitation) सफलतापूर्वक भेजा गया!' : 'Work Invitation Sent Successfully!'}
              </h4>
              <p className="text-xs text-slate-600">
                {language === 'hi'
                  ? `${worker.name} के मोबाइल पर नोटिफिकेशन भेज दिया गया है। उनके स्वीकार (Accept) करते ही वे आपकी लाइव लोकेशन पर रवाना हो जाएंगे।`
                  : `Notification sent to ${worker.name}. Once accepted, they will navigate to your site location.`}
              </p>
              <button
                onClick={onClose}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm shadow transition"
              >
                Close (बंद करें)
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {language === 'hi' ? 'काम का शीर्षक (Job Title)' : 'Work Offer Title'}
                </label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {language === 'hi' ? 'दैनिक वेतन (Daily Wage ₹)' : 'Daily Wage Offer (₹)'}
                  </label>
                  <input
                    type="number"
                    required
                    value={dailySalary}
                    onChange={(e) => setDailySalary(Number(e.target.value))}
                    className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {language === 'hi' ? 'कितने दिन का काम (Days)' : 'Duration (Days)'}
                  </label>
                  <input
                    type="number"
                    required
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {language === 'hi' ? 'साइट का पता (Site Address)' : 'Work Site Address'}
                </label>
                <input
                  type="text"
                  required
                  value={workAddress}
                  onChange={(e) => setWorkAddress(e.target.value)}
                  className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                />
              </div>

              {/* Facilities Checklist (Water, Toilet, Food) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                  {language === 'hi' ? 'प्रदान की जाने वाली सुविधाएं (Facilities Provided)' : 'Facilities Provided'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <label className="flex items-center space-x-2 p-2.5 rounded-xl border bg-slate-50 cursor-pointer text-xs font-semibold">
                    <input type="checkbox" checked={foodProvided} onChange={(e) => setFoodProvided(e.target.checked)} className="rounded text-emerald-600 w-4 h-4" />
                    <span>🍛 Food</span>
                  </label>
                  <label className="flex items-center space-x-2 p-2.5 rounded-xl border bg-slate-50 cursor-pointer text-xs font-semibold">
                    <input type="checkbox" checked={drinkingWater} onChange={(e) => setDrinkingWater(e.target.checked)} className="rounded text-emerald-600 w-4 h-4" />
                    <span>💧 Water</span>
                  </label>
                  <label className="flex items-center space-x-2 p-2.5 rounded-xl border bg-slate-50 cursor-pointer text-xs font-semibold">
                    <input type="checkbox" checked={toiletAccess} onChange={(e) => setToiletAccess(e.target.checked)} className="rounded text-emerald-600 w-4 h-4" />
                    <span>🚻 Toilet</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {language === 'hi' ? 'आने-जाने का किराया (Travel Fare)' : 'Travel Fare Expense'}
                </label>
                <select
                  value={travelPaidBy}
                  onChange={(e) => setTravelPaidBy(e.target.value as any)}
                  className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
                >
                  <option value="employer">Employer Pays Travel (मालिक किराया देगा)</option>
                  <option value="worker">Worker Bears Travel (कामगार खुद आएगा)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-base shadow-lg transition flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" /> {language === 'hi' ? `🚀 ${worker.name} को काम का बुलावा भेजें` : `🚀 Send Work Summon to ${worker.name}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
