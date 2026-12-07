import React, { useState } from 'react';
import { Job, Language, UserRole } from '../types';
import { TRANSLATIONS, PROFESSIONS } from '../data/mockData';
import { PlusCircle, CheckCircle, Utensils, Home, Droplets, Zap, Bath, Bus, ShieldCheck, HeartPulse } from 'lucide-react';

interface PostJobScreenProps {
  currentRole: UserRole;
  language: Language;
  onJobPosted: (newJob: Job) => void;
}

export const PostJobScreen: React.FC<PostJobScreenProps> = ({
  currentRole,
  language,
  onJobPosted,
}) => {
  const t = TRANSLATIONS[language];
  const [title, setTitle] = useState('');
  const [profession, setProfession] = useState('electrician');
  const [skillType, setSkillType] = useState<'skilled' | 'unskilled' | 'semi-skilled'>('skilled');
  const [salaryDaily, setSalaryDaily] = useState(900);
  const [salaryMonthly, setSalaryMonthly] = useState(27000);
  const [vacancies, setVacancies] = useState(3);
  const [address, setAddress] = useState('Sector 62, Noida');
  const [workingHours, setWorkingHours] = useState('9 AM - 6 PM');
  const [weeklyHoliday, setWeeklyHoliday] = useState('Sunday');
  const [overtimeRate, setOvertimeRate] = useState('₹150 / hour');
  const [description, setDescription] = useState('');
  const [interviewDetails, setInterviewDetails] = useState('Walk-in interview at site office between 10 AM - 2 PM.');
  const [urgent, setUrgent] = useState(true);

  // Perks
  const [food, setFood] = useState(true);
  const [accommodation, setAccommodation] = useState(true);
  const [drinkingWater, setDrinkingWater] = useState(true);
  const [electricity, setElectricity] = useState(true);
  const [bathroom, setBathroom] = useState(true);
  const [travelAllowance, setTravelAllowance] = useState(1500);
  const [pf, setPf] = useState(true);
  const [esic, setEsic] = useState(true);
  const [medical, setMedical] = useState(true);

  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const newJob: Job = {
      id: `job_${Date.now()}`,
      title,
      titleHi: title,
      profession,
      skillType,
      employerId: 'current_employer',
      employerName: currentRole === 'company' ? 'Vikram Infra Ltd' : currentRole === 'contractor' ? 'Sunil Contractors' : 'Anil Verma (Homeowner)',
      employerRole: currentRole === 'company' || currentRole === 'contractor' || currentRole === 'homeowner' ? currentRole : 'homeowner',
      employerVerified: true,
      employerRating: 4.8,
      salaryDaily: Number(salaryDaily),
      salaryMonthly: Number(salaryMonthly),
      workingHours,
      weeklyHoliday,
      overtimeRate,
      perks: {
        food,
        accommodation,
        drinkingWater,
        electricity,
        bathroom,
        travelAllowance: Number(travelAllowance),
        pf,
        esic,
        medical,
      },
      location: {
        lat: 28.6139,
        lng: 77.2090,
        address,
        distanceKm: 0.5,
      },
      description,
      descriptionHi: description,
      vacancies: Number(vacancies),
      filledVacancies: 0,
      interviewDetails,
      interviewDetailsHi: interviewDetails,
      urgent,
      createdAt: new Date().toISOString().split('T')[0],
    };

    onJobPosted(newJob);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 4000);
    setTitle('');
    setDescription('');
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-6 pb-20">
      <div className="border-b border-slate-100 pb-4">
        <span className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider">
          {currentRole.toUpperCase()} PORTAL
        </span>
        <h2 className="text-xl font-black text-slate-900 mt-2">{t.postNewJobTitle}</h2>
        <p className="text-xs text-slate-500 mt-1">Post a live job vacancy with complete perks and skill type (Skilled / Unskilled) to hire workers immediately.</p>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-4 rounded-xl flex items-center space-x-3">
          <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-sm">Job Published Successfully!</h4>
            <p className="text-xs">Your vacancy is now live on the Live Job GPS map for workers nearby.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Job Title / {t.jobTitleEn} *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Expert Electrician for Commercial Complex"
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{t.professionType}</label>
            <select
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
            >
              {PROFESSIONS.map((p) => (
                <option key={p.id} value={p.id}>{language === 'hi' ? p.nameHi : p.nameEn}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Skill vs Unskilled selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
            {language === 'hi' ? 'कामगार प्रकार (Skilled / Unskilled)' : 'Worker Skill Type'}
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setSkillType('skilled')}
              className={`py-2.5 px-4 rounded-xl font-bold text-xs border transition ${
                skillType === 'skilled' ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {language === 'hi' ? 'कुशल (Skilled)' : 'Skilled'}
            </button>
            <button
              type="button"
              onClick={() => setSkillType('semi-skilled')}
              className={`py-2.5 px-4 rounded-xl font-bold text-xs border transition ${
                skillType === 'semi-skilled' ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {language === 'hi' ? 'अर्ध-कुशल (Semi-Skilled)' : 'Semi-Skilled'}
            </button>
            <button
              type="button"
              onClick={() => setSkillType('unskilled')}
              className={`py-2.5 px-4 rounded-xl font-bold text-xs border transition ${
                skillType === 'unskilled' ? 'bg-emerald-700 text-white border-emerald-700 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {language === 'hi' ? 'अकुशल (Unskilled / Mazdoor)' : 'Unskilled'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{t.dailySalary} (₹)</label>
            <input
              type="number"
              value={salaryDaily}
              onChange={(e) => setSalaryDaily(Number(e.target.value))}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{t.monthlySalary} (₹)</label>
            <input
              type="number"
              value={salaryMonthly}
              onChange={(e) => setSalaryMonthly(Number(e.target.value))}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{t.vacanciesCount}</label>
            <input
              type="number"
              value={vacancies}
              onChange={(e) => setVacancies(Number(e.target.value))}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Work Location & Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Working Hours & Holiday</label>
            <input
              type="text"
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              placeholder="9 AM - 6 PM"
              className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
            />
          </div>
        </div>

        {/* Perks & Facilities Checklist */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Include Perks & Facilities (सुविधाएं और लाभ)</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={food} onChange={(e) => setFood(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Utensils className="w-3.5 h-3.5 text-amber-600" /> Free Food</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={accommodation} onChange={(e) => setAccommodation(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Home className="w-3.5 h-3.5 text-blue-600" /> Accommodation</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={drinkingWater} onChange={(e) => setDrinkingWater(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Droplets className="w-3.5 h-3.5 text-cyan-600" /> Drinking Water</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={electricity} onChange={(e) => setElectricity(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-yellow-600" /> Electricity</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={bathroom} onChange={(e) => setBathroom(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><Bath className="w-3.5 h-3.5 text-purple-600" /> Bathroom</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={pf} onChange={(e) => setPf(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> PF Benefit</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={esic} onChange={(e) => setEsic(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><HeartPulse className="w-3.5 h-3.5 text-rose-600" /> ESIC Medical</span>
            </label>
            <label className="flex items-center space-x-2 p-3 rounded-xl border bg-slate-50 cursor-pointer hover:bg-emerald-50 transition">
              <input type="checkbox" checked={medical} onChange={(e) => setMedical(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1"><HeartPulse className="w-3.5 h-3.5 text-teal-600" /> Medical Cover</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Job Description & Requirements</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe tasks, required experience, tools..."
            className="w-full bg-slate-100 p-3.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
          ></textarea>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{t.interviewInfo}</label>
          <input
            type="text"
            value={interviewDetails}
            onChange={(e) => setInterviewDetails(e.target.value)}
            className="w-full bg-slate-100 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="urgent"
            checked={urgent}
            onChange={(e) => setUrgent(e.target.checked)}
            className="w-4 h-4 rounded text-emerald-600"
          />
          <label htmlFor="urgent" className="text-xs font-bold text-slate-800">Mark as Urgent Hiring (तत्काल आवश्यकता)</label>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-base shadow-lg transition flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-5 h-5" /> {t.publishJob}
        </button>
      </form>
    </div>
  );
};
