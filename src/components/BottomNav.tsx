import React from 'react';
import { UserRole, Language } from '../types';
import { getTranslations } from '../data/translations';
import { Home, Search, Wrench, PlusCircle, Briefcase, User as UserIcon, ShieldAlert, Wallet, MapPin } from 'lucide-react';
import { getWorkshopStrings } from '../data/workshopTranslations';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  language: Language;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  language,
}) => {
  const t = getTranslations(language);
  const wsStrings = getWorkshopStrings(language);

  const canPost =
    currentRole === 'company' ||
    currentRole === 'contractor' ||
    currentRole === 'homeowner' ||
    currentRole === 'farmer' ||
    currentRole === 'workshop_owner';
  const isAdmin = currentRole === 'admin';

  const navItems = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'workshops', label: wsStrings.navLabel, icon: Wrench },
    { id: 'search', label: t.search, icon: Search },
    { id: 'vacancy_map', label: t.jobMap, icon: MapPin },
    ...(canPost ? [{ id: 'post', label: t.postJob, icon: PlusCircle }] : []),
    { id: 'my_jobs', label: t.myJobs, icon: Briefcase },
    { id: 'wallet', label: t.wallet, icon: Wallet },
    { id: 'profile', label: t.profile, icon: UserIcon },
    ...(isAdmin ? [{ id: 'admin', label: t.admin, icon: ShieldAlert }] : []),
  ];

  return (
    <nav aria-label="Main Navigation" className="bg-white border-t border-gray-200 fixed bottom-0 left-0 right-0 z-40 shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-between overflow-x-auto h-16 px-1.5 no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center min-w-[52px] flex-1 h-full py-1 px-0.5 transition flex-shrink-0 ${
                isActive
                  ? 'text-emerald-700 font-bold scale-105'
                  : 'text-gray-500 hover:text-emerald-600 font-medium'
              }`}
            >
              <div className={`p-1 rounded-full ${isActive ? 'bg-emerald-100' : ''}`}>
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-700' : 'text-gray-500'}`} />
              </div>
              <span className="text-[10px] mt-0.5 truncate max-w-[60px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
