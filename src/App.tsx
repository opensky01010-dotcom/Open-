import React, { useState, useEffect } from 'react';
import { UserRole, Language, Job, User, Workshop, Application, AppNotification } from './types';
import { MOCK_JOBS, MOCK_USERS, MOCK_WORKSHOPS } from './data/mockData';
import { getLanguageMeta, isRtlLanguage } from './data/languages';
import { getTranslations } from './data/translations';
import { getLocalizedJob } from './utils/translateJob';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { SearchScreen } from './components/SearchScreen';
import { PostJobScreen } from './components/PostJobScreen';
import { MyJobsScreen } from './components/MyJobsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AdminScreen } from './components/AdminScreen';
import { JobDetailModal } from './components/JobDetailModal';
import { ChatModal } from './components/ChatModal';
import { VideoInterviewModal } from './components/VideoInterviewModal';
import { FirebaseGuideModal } from './components/FirebaseGuideModal';
import { EmergencyBroadcastModal } from './components/EmergencyBroadcastModal';
import { PaymentHistoryScreen } from './components/PaymentHistoryScreen';
import { TermsScreen } from './components/TermsScreen';
import { AndroidFrame } from './components/AndroidFrame';
import { GrievanceModal } from './components/GrievanceModal';
import { FeedbackModal } from './components/FeedbackModal';
import { AdBoostModal } from './components/AdBoostModal';
import { VacancyHeatmapModal } from './components/VacancyHeatmapModal';
import { JobVacancyMapScreen } from './components/JobVacancyMapScreen';
import { AppOpenAdModal } from './components/AppOpenAdModal';
import { ApkDownloadModal } from './components/ApkDownloadModal';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const [currentRole, setRole] = useState<UserRole>('worker');
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('livejob_language') as Language | null;
    return saved || 'hi';
  });
  const [activeTab, setActiveTab] = useState<string>('home');
  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS);
  const [workers] = useState<User[]>(MOCK_USERS);
  const [workshops, setWorkshops] = useState<Workshop[]>(MOCK_WORKSHOPS);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // AdMob Opening Ad Control
  const [enableOpeningAd, setEnableOpeningAd] = useState<boolean>(true);
  const [showOpeningAd, setShowOpeningAd] = useState<boolean>(() => {
    const shown = sessionStorage.getItem('livejob_ad_shown');
    if (shown) return false;
    return true;
  });

  const handleCloseOpeningAd = () => {
    sessionStorage.setItem('livejob_ad_shown', 'true');
    setShowOpeningAd(false);
  };

  // Modals
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [chatInfo, setChatInfo] = useState<{ jobTitle: string; employerName: string } | null>(null);
  const [videoInterviewTitle, setVideoInterviewTitle] = useState<string | null>(null);
  const [showFirebaseGuide, setShowFirebaseGuide] = useState<boolean>(false);
  const [showEmergencyBroadcast, setShowEmergencyBroadcast] = useState<boolean>(false);
  const [showTermsModal, setShowTermsModal] = useState<boolean>(false);
  const [showGrievanceModal, setShowGrievanceModal] = useState<boolean>(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);
  const [showAdModal, setShowAdModal] = useState<boolean>(false);
  const [showHeatmapModal, setShowHeatmapModal] = useState<boolean>(false);
  const [showApkModal, setShowApkModal] = useState<boolean>(false);
  const [phoneFrameMode, setPhoneFrameMode] = useState<boolean>(false);
  const [initialSearchProf, setInitialSearchProf] = useState<string>('all');

  useEffect(() => {
    localStorage.setItem('livejob_language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = isRtlLanguage(language) ? 'rtl' : 'ltr';
  }, [language]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((prev) => (prev === msg ? null : prev)), 3500);
  };

  const pushNotification = (
    type: AppNotification['type'],
    detailText: string,
    jobTitle?: string,
    sourceLanguage?: Language
  ) => {
    const item: AppNotification = {
      id: `notif_${Date.now()}`,
      type,
      titleKey: type,
      detailText,
      jobTitle,
      sourceLanguage,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setNotifications((prev) => [item, ...prev].slice(0, 20));
  };

  const handleSetLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    const tNew = getTranslations(newLang);
    const meta = getLanguageMeta(newLang);
    const msg = `${tNew.notifLangChanged} ${meta.nativeName} (${meta.englishName})`;
    pushNotification('language', `${meta.nativeName} (${meta.englishName})`, undefined, newLang);
    showToast(msg);
  };

  const currentUser: User = workers[0];

  const handleApplyJob = (jobId: string, note?: string, workerLanguage?: Language) => {
    const t = getTranslations(language);
    if (!appliedJobIds.includes(jobId)) {
      setAppliedJobIds((prev) => [...prev, jobId]);
    }
    const targetJob = jobs.find((j) => j.id === jobId);
    const locTitle = targetJob ? getLocalizedJob(targetJob, language).title : jobId;
    const newApp: Application = {
      id: `app_${Date.now()}`,
      jobId,
      workerId: currentUser.id,
      workerName: currentUser.name,
      workerProfession: currentUser.profession || 'worker',
      workerPhone: currentUser.phone,
      status: 'applied',
      appliedAt: new Date().toISOString().split('T')[0],
      workerLanguage: workerLanguage || language,
      note,
    };
    setApplications((prev) => [newApp, ...prev.filter((a) => a.jobId !== jobId)]);
    pushNotification('applied', `${locTitle}${note ? ` — "${note}"` : ''}`, locTitle, language);
    showToast(t.notifApplied);
  };

  const handleJobPosted = (newJob: Job) => {
    const t = getTranslations(language);
    setJobs((prev) => [newJob, ...prev]);
    setActiveTab('home');
    pushNotification('job_posted', newJob.title, newJob.title, newJob.sourceLanguage || language);
    showToast(t.notifJobPosted);
  };

  const handleCloseJob = (jobId: string) => {
    const t = getTranslations(language);
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, filledVacancies: j.vacancies } : j)));
    pushNotification('system', t.notifVacancyClosed);
    showToast(t.notifVacancyClosed);
  };

  const navigateSearchWithProf = (profId: string) => {
    setInitialSearchProf(profId);
    setActiveTab('search');
  };

  const content = (
    <div
      dir={isRtlLanguage(language) ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 selection:bg-emerald-500 selection:text-white"
    >
      <Header
        currentRole={currentRole}
        setRole={setRole}
        language={language}
        setLanguage={handleSetLanguage}
        onOpenFirebaseGuide={() => setShowFirebaseGuide(true)}
        phoneFrameMode={phoneFrameMode}
        setPhoneFrameMode={setPhoneFrameMode}
        onOpenGrievance={() => setShowGrievanceModal(true)}
        onOpenFeedback={() => setShowFeedbackModal(true)}
        onOpenAdModal={() => setShowAdModal(true)}
        onOpenApkModal={() => setShowApkModal(true)}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
      />

      {toastMessage && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-50 bg-emerald-900 text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-emerald-500 text-xs font-bold animate-fadeIn max-w-[90vw] text-center">
          {toastMessage}
        </div>
      )}

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <HomeScreen
            jobs={jobs}
            workers={workers}
            currentRole={currentRole}
            language={language}
            onSelectJob={(j) => setSelectedJob(j)}
            onSelectProfession={navigateSearchWithProf}
            onOpenEmergencyBroadcast={() => setShowEmergencyBroadcast(true)}
            onOpenHeatmap={() => setShowHeatmapModal(true)}
          />
        )}

        {activeTab === 'search' && (
          <SearchScreen
            jobs={jobs}
            language={language}
            onSelectJob={(j) => setSelectedJob(j)}
            initialProfession={initialSearchProf}
          />
        )}

        {activeTab === 'vacancy_map' && (
          <JobVacancyMapScreen
            jobs={jobs}
            workers={workers}
            workshops={workshops}
            language={language}
            onSelectJob={(j) => setSelectedJob(j)}
            onAddWorkshop={(w) => setWorkshops([w, ...workshops])}
            onOpenPostJob={() => setActiveTab('post')}
          />
        )}

        {activeTab === 'post' && (
          <PostJobScreen
            currentRole={currentRole}
            language={language}
            onJobPosted={handleJobPosted}
          />
        )}

        {activeTab === 'my_jobs' && (
          <MyJobsScreen
            jobs={jobs}
            appliedJobIds={appliedJobIds}
            applications={applications}
            currentRole={currentRole}
            language={language}
            onSelectJob={(j) => setSelectedJob(j)}
            onOpenVideoInterview={(title) => setVideoInterviewTitle(title)}
            onCloseJob={handleCloseJob}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileScreen
            currentUser={currentUser}
            currentRole={currentRole}
            language={language}
            onOpenFirebaseGuide={() => setShowFirebaseGuide(true)}
            onOpenTerms={() => setShowTermsModal(true)}
          />
        )}

        {activeTab === 'wallet' && <PaymentHistoryScreen language={language} />}

        {activeTab === 'admin' && (
          <AdminScreen
            jobs={jobs}
            workers={workers}
            language={language}
            enableOpeningAd={enableOpeningAd}
            setEnableOpeningAd={setEnableOpeningAd}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={language}
        currentRole={currentRole}
      />

      <OfflineIndicator language={language} />

      {/* Modals */}
      {enableOpeningAd && showOpeningAd && (
        <AppOpenAdModal language={language} onClose={handleCloseOpeningAd} />
      )}

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          language={language}
          alreadyApplied={appliedJobIds.includes(selectedJob.id)}
          onClose={() => setSelectedJob(null)}
          onApply={handleApplyJob}
          onOpenChat={(jobTitle, employerName) => setChatInfo({ jobTitle, employerName })}
          onOpenVideoInterview={(title) => setVideoInterviewTitle(title)}
        />
      )}

      {chatInfo && (
        <ChatModal
          jobTitle={chatInfo.jobTitle}
          employerName={chatInfo.employerName}
          language={language}
          onClose={() => setChatInfo(null)}
          onOpenVideo={() => {
            const title = chatInfo.jobTitle;
            setChatInfo(null);
            setVideoInterviewTitle(title);
          }}
        />
      )}

      {videoInterviewTitle && (
        <VideoInterviewModal
          jobTitle={videoInterviewTitle}
          language={language}
          onClose={() => setVideoInterviewTitle(null)}
        />
      )}

      {showFirebaseGuide && (
        <FirebaseGuideModal
          language={language}
          onClose={() => setShowFirebaseGuide(false)}
        />
      )}

      {showEmergencyBroadcast && (
        <EmergencyBroadcastModal
          language={language}
          onClose={() => setShowEmergencyBroadcast(false)}
        />
      )}

      {showTermsModal && (
        <TermsScreen language={language} onClose={() => setShowTermsModal(false)} />
      )}

      {showGrievanceModal && (
        <GrievanceModal
          language={language}
          onClose={() => setShowGrievanceModal(false)}
        />
      )}

      {showFeedbackModal && (
        <FeedbackModal
          language={language}
          onClose={() => setShowFeedbackModal(false)}
        />
      )}

      {showAdModal && (
        <AdBoostModal language={language} onClose={() => setShowAdModal(false)} />
      )}

      {showHeatmapModal && (
        <VacancyHeatmapModal
          jobs={jobs}
          language={language}
          onClose={() => setShowHeatmapModal(false)}
          onSelectJob={(j) => setSelectedJob(j)}
        />
      )}

      {showApkModal && (
        <ApkDownloadModal
          language={language}
          onClose={() => setShowApkModal(false)}
        />
      )}
    </div>
  );

  return <AndroidFrame enabled={phoneFrameMode}>{content}</AndroidFrame>;
}
