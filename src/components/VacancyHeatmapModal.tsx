import React, { useState } from 'react';
import { Job, Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { MapPin, X, Flame, Navigation, ArrowRight, ShieldCheck, DollarSign } from 'lucide-react';

interface VacancyHeatmapModalProps {
  jobs: Job[];
  language: Language;
  onClose: () => void;
  onSelectJob: (job: Job) => void;
}

export const VacancyHeatmapModal: React.FC<VacancyHeatmapModalProps> = ({ jobs, language, onClose, onSelectJob }) => {
  const t = TRANSLATIONS[language];
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>('noida');

  const hotspots = [
    {
      id: 'noida',
      name: 'Noida Sector 62 & 63',
      nameHi: 'नोएडा सेक्टर 62 और 63 (8 नौकरियां खाली)',
      count: 8,
      lat: 28.62,
      lng: 77.37,
      color: 'bg-red-500',
    },
    {
      id: 'delhi',
      name: 'Connaught Place, New Delhi',
      nameHi: 'कनॉट प्लेस, नई दिल्ली (5 नौकरियां खाली)',
      count: 5,
      lat: 28.61,
      lng: 77.20,
      color: 'bg-amber-500',
    },
    {
      id: 'gurugram',
      name: 'DLF Cyber City, Gurugram',
      nameHi: 'डीएलएफ साइबर सिटी, गुरुग्राम (6 नौकरियां खाली)',
      count: 6,
      lat: 28.45,
      lng: 77.02,
      color: 'bg-emerald-500',
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-4 text-white flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Flame className="w-6 h-6 text-amber-300 animate-pulse" />
            <div>
              <h3 className="font-bold text-base">{language === 'hi' ? '🗺️ लाइव जॉब हॉटस्पॉट मैप - यहाँ काम खाली है' : '🗺️ Live Job Vacancy Heatmap'}</h3>
              <p className="text-xs text-emerald-100">{language === 'hi' ? 'नक्शे पर देखें किस क्षेत्र में तुरंत काम और मजदूर चाहिए' : 'View live zones where jobs are currently available'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Mock Map Area with Glowing Hotspots */}
        <div className="relative h-64 bg-slate-900 overflow-hidden flex items-center justify-center border-b border-slate-200">
          <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          {/* Map Illustration */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[500px] h-[300px] bg-emerald-950/40 rounded-full blur-2xl"></div>
          </div>

          {/* Hotspot Pins on Map */}
          <div className="absolute inset-0 p-6 flex flex-wrap items-center justify-around">
            {hotspots.map((spot) => (
              <button
                key={spot.id}
                onClick={() => setSelectedHotspot(spot.id)}
                className={`relative group flex flex-col items-center transition transform hover:scale-110 ${
                  selectedHotspot === spot.id ? 'scale-110' : 'opacity-80'
                }`}
              >
                <span className="absolute -top-8 bg-black/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow border border-white/20">
                  🔥 {spot.count} {language === 'hi' ? 'नौकरी खाली' : 'Vacancies'}
                </span>
                <div className={`w-10 h-10 rounded-full ${spot.color} flex items-center justify-center text-white font-black shadow-lg animate-bounce`}>
                  <MapPin className="w-6 h-6" />
                </div>
                <span className="text-white text-xs font-semibold mt-1 bg-black/50 px-2 py-0.5 rounded">
                  {language === 'hi' ? spot.nameHi.split('(')[0] : spot.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Jobs list for selected hotspot */}
        <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-slate-50">
          <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Navigation className="w-4 h-4 text-emerald-600" />
            {language === 'hi' ? 'इस क्षेत्र की उपलब्ध नौकरियां (Available Jobs in Area):' : 'Available Vacancies in Selected Area:'}
          </h4>

          <div className="space-y-3">
            {jobs.slice(0, 3).map((job) => (
              <div
                key={job.id}
                onClick={() => {
                  onSelectJob(job);
                  onClose();
                }}
                className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 hover:border-emerald-500 transition cursor-pointer flex justify-between items-center group"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] bg-red-100 text-red-800 px-2 py-0.5 rounded font-bold">🔥 Urgent Vacancy</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">₹{job.salaryDaily}/day</span>
                  </div>
                  <h5 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition">
                    {language === 'hi' ? job.titleHi : job.title}
                  </h5>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" /> {job.location.address} • {job.employerName}
                  </p>
                </div>
                <button className="bg-emerald-50 group-hover:bg-emerald-700 group-hover:text-white text-emerald-700 p-2.5 rounded-xl transition font-bold text-xs flex items-center gap-1">
                  <span>{language === 'hi' ? 'देखें' : 'View'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
