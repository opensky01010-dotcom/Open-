import React, { useState } from 'react';
import { Job, Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { X, MapPin, ShieldCheck, Clock, Calendar, Utensils, Home, Droplets, Zap, Bath, Bus, Award, HeartPulse, Phone, MessageSquare, Video, Building2 } from 'lucide-react';

interface JobDetailModalProps {
  job: Job;
  language: Language;
  onClose: () => void;
  onApply: (jobId: string) => void;
  onOpenChat: (jobTitle: string, employerName: string) => void;
  onOpenVideoInterview: (jobTitle: string) => void;
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({
  job,
  language,
  onClose,
  onApply,
  onOpenChat,
  onOpenVideoInterview,
}) => {
  const t = TRANSLATIONS[language];
  const [applied, setApplied] = useState(false);
  const [offlineBooked, setOfflineBooked] = useState(false);

  const handleApplyClick = () => {
    setApplied(true);
    onApply(job.id);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-5 sticky top-0 z-10 flex justify-between items-start">
          <div>
            <span className="bg-emerald-900 text-emerald-200 text-xs px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider">
              {job.profession} • {job.employerRole.toUpperCase()}
            </span>
            <h2 className="text-lg font-bold mt-2">
              {language === 'hi' ? job.titleHi : job.title}
            </h2>
            <p className="text-xs text-emerald-100 mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {job.location.address} ({job.location.distanceKm} km away)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-emerald-800/80 hover:bg-emerald-900 rounded-full text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 space-y-6">
          {/* Salary Highlight Card */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex justify-between items-center">
            <div>
              <span className="text-xs text-emerald-700 font-semibold uppercase">{t.dailySalary}</span>
              <div className="text-2xl font-black text-emerald-900">₹{job.salaryDaily} <span className="text-xs font-normal text-emerald-700">/ day</span></div>
            </div>
            <div className="text-right">
              <span className="text-xs text-emerald-700 font-semibold uppercase">{t.monthlySalary}</span>
              <div className="text-2xl font-black text-emerald-900">₹{job.salaryMonthly} <span className="text-xs font-normal text-emerald-700">/ mo</span></div>
            </div>
          </div>

          {/* Employer Info */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-emerald-200 text-emerald-800 font-bold flex items-center justify-center">
                {job.employerName.charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1">
                  {job.employerName}
                  {job.employerVerified && <ShieldCheck className="w-4 h-4 text-emerald-600" />}
                </h4>
                <p className="text-xs text-slate-500">Rating: ⭐ {job.employerRating} / 5.0</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => onOpenChat(job.title, job.employerName)}
                className="p-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-xl transition"
                title="Chat"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
              <a
                href="tel:+919876543210"
                className="p-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition"
                title="Call"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Complete Job Perks & Facilities */}
          <div>
            <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-600" /> {t.perksAndBenefits}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.food ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Utensils className="w-4 h-4 text-amber-600" />
                <span>{t.food}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.accommodation ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Home className="w-4 h-4 text-blue-600" />
                <span>{t.accommodation}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.drinkingWater ? 'bg-cyan-50 border-cyan-200 text-cyan-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Droplets className="w-4 h-4 text-cyan-600" />
                <span>{t.water}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.electricity ? 'bg-yellow-50 border-yellow-200 text-yellow-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Zap className="w-4 h-4 text-yellow-600" />
                <span>{t.electricity}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.bathroom ? 'bg-purple-50 border-purple-200 text-purple-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Bath className="w-4 h-4 text-purple-600" />
                <span>{t.bathroom}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.travelAllowance > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <Bus className="w-4 h-4 text-emerald-600" />
                <span>TA: ₹{job.perks.travelAllowance}/mo</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.pf ? 'bg-indigo-50 border-indigo-200 text-indigo-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span>{t.pf}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.esic ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <HeartPulse className="w-4 h-4 text-rose-600" />
                <span>{t.esic}</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center space-x-2 text-xs font-medium ${job.perks.medical ? 'bg-teal-50 border-teal-200 text-teal-900' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}>
                <HeartPulse className="w-4 h-4 text-teal-600" />
                <span>{t.medical}</span>
              </div>
            </div>
          </div>

          {/* Timing & Work Schedule */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block mb-1">Working Hours</span>
              <strong className="text-slate-800 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-600" /> {job.workingHours}
              </strong>
            </div>
            <div>
              <span className="text-slate-500 block mb-1">Weekly Holiday</span>
              <strong className="text-slate-800 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" /> {job.weeklyHoliday}
              </strong>
            </div>
            <div className="col-span-2 pt-2 border-t border-slate-200">
              <span className="text-slate-500">Overtime Rate: </span>
              <strong className="text-emerald-700">{job.overtimeRate}</strong>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-1">Job Description / विवरण</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {language === 'hi' ? job.descriptionHi : job.description}
            </p>
          </div>

          {/* Interview Options (Live Online Video Interview OR Offline Walk-In Interview) */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-3">
            <h4 className="font-bold text-amber-900 text-xs uppercase flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-700" />
              {language === 'hi' ? 'इंटरव्यू के विकल्प (Interview Options)' : 'Interview Options'}
            </h4>
            <p className="text-xs text-amber-800">
              {language === 'hi' ? job.interviewDetailsHi : job.interviewDetails}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {/* Live Online Video Interview */}
              <button
                onClick={() => onOpenVideoInterview(job.title)}
                className="py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shadow"
              >
                <Video className="w-4 h-4" />
                <span>{language === 'hi' ? '🎥 लाइव वीडियो इंटरव्यू' : 'Live Video Interview'}</span>
              </button>

              {/* Offline / Walk-In Interview */}
              <button
                onClick={() => setOfflineBooked(true)}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shadow ${
                  offlineBooked ? 'bg-emerald-700 text-white' : 'bg-slate-800 hover:bg-slate-900 text-white'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>{offlineBooked ? '✓ Offline Slot Booked' : (language === 'hi' ? '🏢 ऑफलाइन वॉक-इन इंटरव्यू' : 'Offline Walk-In Slot')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer / Apply Button */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex gap-3 sticky bottom-0">
          <button
            onClick={() => onOpenChat(job.title, job.employerName)}
            className="flex-1 py-3 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-4 h-4" /> {t.chat}
          </button>
          <button
            onClick={handleApplyClick}
            disabled={applied}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-lg ${
              applied
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
            }`}
          >
            {applied ? '✓ Application Submitted' : t.applyNow}
          </button>
        </div>
      </div>
    </div>
  );
};
