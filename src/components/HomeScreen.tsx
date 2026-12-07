import { Job, Language, User, UserRole } from '../types';
import { TRANSLATIONS, PROFESSIONS } from '../data/mockData';
import { MapView } from './MapView';
import { ShieldCheck, Zap, Hammer, Wrench, Paintbrush, Truck, Users, Home as HomeIcon, Flame, ArrowRight, Star, MapPin, PhoneCall, AlertCircle, BellRing } from 'lucide-react';

interface HomeScreenProps {
  jobs: Job[];
  workers: User[];
  currentRole?: UserRole;
  language: Language;
  onSelectJob: (job: Job) => void;
  onNavigateSearchWithProfession?: (profId: string) => void;
  onSelectProfession?: (profId: string) => void;
  onOpenEmergencyBroadcast: () => void;
  onOpenHeatmap: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  jobs,
  workers,
  language,
  onSelectJob,
  onNavigateSearchWithProfession,
  onSelectProfession,
  onOpenEmergencyBroadcast,
  onOpenHeatmap,
}) => {
  const t = TRANSLATIONS[language];

  const getProfessionIcon = (prof: string) => {
    switch (prof) {
      case 'carpenter': return <Hammer className="w-5 h-5 text-amber-700" />;
      case 'plumber': return <Wrench className="w-5 h-5 text-blue-600" />;
      case 'electrician': return <Zap className="w-5 h-5 text-amber-500" />;
      case 'painter': return <Paintbrush className="w-5 h-5 text-purple-600" />;
      case 'driver': return <Truck className="w-5 h-5 text-emerald-600" />;
      case 'helper': return <Users className="w-5 h-5 text-indigo-600" />;
      case 'mason': return <HomeIcon className="w-5 h-5 text-stone-600" />;
      case 'welder': return <Flame className="w-5 h-5 text-red-600" />;
      default: return <MapPin className="w-5 h-5 text-emerald-700" />;
    }
  };

  const urgentJobs = jobs.filter(j => j.urgent);

  return (
    <div className="space-y-6 pb-12">
      {/* Emergency SOS Broadcast Banner (Electrician / Accident / Medical Notification) */}
      <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-white/20 rounded-xl animate-pulse">
            <BellRing className="w-6 h-6 text-yellow-300" />
          </div>
          <div>
            <h3 className="font-black text-sm">
              {language === 'hi' ? '🚨 आपातकालीन ब्रॉडकास्ट (इलेक्ट्रीशियन या डॉक्टर अलर्ट)' : '🚨 Emergency Live SOS Notification (Doctor / Electrician)'}
            </h3>
            <p className="text-xs text-rose-100 mt-0.5">
              {language === 'hi' ? 'दुर्घटना या लाइट खराब होने पर आसपास के डॉक्टरों व कामगारों को तुरंत अलर्ट भेजें।' : 'Instantly broadcast push alerts to nearby doctors & electricians.'}
            </p>
          </div>
        </div>
        <button
          onClick={onOpenEmergencyBroadcast}
          className="px-4 py-2.5 bg-white text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-bold whitespace-nowrap shadow flex items-center gap-1.5 transition"
        >
          <BellRing className="w-3.5 h-3.5" /> {language === 'hi' ? 'अलर्ट भेजें' : 'Broadcast'}
        </button>
      </div>

      {/* Vacancy Heatmap Hotspot Banner ("यहाँ काम खाली है") */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-700 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-white/20 rounded-xl animate-bounce">
            <Flame className="w-6 h-6 text-yellow-300" />
          </div>
          <div>
            <h3 className="font-black text-sm">
              {language === 'hi' ? '🗺️ यहाँ काम खाली है (Live Job Vacancy Hotspots)' : '🗺️ Where Jobs Are Available (Live Heatmap)'}
            </h3>
            <p className="text-xs text-teal-100 mt-0.5">
              {language === 'hi' ? 'नक्शे पर देखें किस एरिया में सबसे ज्यादा नौकरियां और मजदूरी खाली है।' : 'View blinking pins on the live map showing active job locations.'}
            </p>
          </div>
        </div>
        <button
          onClick={onOpenHeatmap}
          className="px-4 py-2.5 bg-white text-teal-800 hover:bg-teal-50 rounded-xl text-xs font-bold whitespace-nowrap shadow flex items-center gap-1.5 transition"
        >
          <MapPin className="w-3.5 h-3.5" /> {language === 'hi' ? 'मैप खोलें' : 'Open Map'}
        </button>
      </div>

      {/* Banner / Welcome */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-900 text-white p-6 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="relative z-10 max-w-lg">
          <span className="bg-emerald-800 text-emerald-200 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider">
            🇮🇳 India's 1st Live Job & Recruitment Map
          </span>
          <h2 className="text-2xl sm:text-3xl font-black mt-3 leading-tight">
            {language === 'hi' ? 'तुरंत काम पाएं या सही कामगार ढूंढें' : 'Find Immediate Work or Hire Verified Workers Instantly'}
          </h2>
          <p className="text-sm text-emerald-100 mt-2">
            {language === 'hi' 
              ? 'दैनिक वेतन, मुफ्त भोजन और रहने की सुविधा के साथ आस-पास की नौकरियां खोजें।'
              : 'Discover nearby jobs with daily salary, free food, accommodation, PF, and ESIC benefits.'}
          </p>
        </div>
      </div>

      {/* Professions Grid */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-slate-900 text-base">
            {language === 'hi' ? 'लोकप्रिय प्रोफेशन (Professions)' : 'Popular Professions'}
          </h3>
          <span className="text-xs text-emerald-700 font-semibold cursor-pointer hover:underline">
            View All →
          </span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {PROFESSIONS.map((prof) => (
            <button
              key={prof.id}
              onClick={() => (onNavigateSearchWithProfession || onSelectProfession)?.(prof.id)}
              className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 hover:border-emerald-500 hover:shadow-md transition flex flex-col items-center justify-center text-center group"
            >
              <div className="p-2.5 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition mb-2">
                {getProfessionIcon(prof.id)}
              </div>
              <span className="text-[11px] font-semibold text-slate-700 group-hover:text-emerald-800 truncate w-full">
                {language === 'hi' ? prof.nameHi.split(' ')[0] : prof.nameEn}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Map Radar View Component */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping"></span>
            {t.nearbyJobs}
          </h3>
          <span className="text-xs text-slate-500">GPS Radius: 10 km</span>
        </div>
        <MapView jobs={jobs} workers={workers} language={language} onSelectJob={onSelectJob} />
      </div>

      {/* Urgent Jobs Section */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            🔥 {language === 'hi' ? 'तत्काल आवश्यकता वाली नौकरियां' : 'Urgent Hiring Jobs'}
          </h3>
          <span className="text-xs text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-full">
            {urgentJobs.length} Active
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {urgentJobs.map((job) => (
            <div
              key={job.id}
              onClick={() => onSelectJob(job)}
              className="bg-white rounded-2xl p-4 shadow-md border border-slate-200 hover:border-emerald-500 cursor-pointer transition flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start">
                  <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-lg font-semibold uppercase">
                    {job.profession}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
                    ₹{job.salaryDaily} / day
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mt-2 line-clamp-1">
                  {language === 'hi' ? job.titleHi : job.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {job.location.address} • <strong className="text-emerald-700">{job.location.distanceKm} km</strong>
                </p>

                {/* Perks badges */}
                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                  {job.perks.food && <span className="bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md font-medium">🍛 Free Food</span>}
                  {job.perks.accommodation && <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-medium">🏠 Accommodation</span>}
                  {job.perks.pf && <span className="bg-purple-50 text-purple-800 px-2 py-0.5 rounded-md font-medium">🛡️ PF / ESIC</span>}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">{job.employerName}</span>
                <span className="bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl hover:bg-emerald-800 flex items-center gap-1">
                  {t.applyNow} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
