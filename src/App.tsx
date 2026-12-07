import React, { useState } from 'react';
import { UserRole, Language, Job, User, Workshop } from './types';
import { MOCK_JOBS, MOCK_USERS, MOCK_WORKSHOPS, TRANSLATIONS } from './data/mockData';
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
import { LoginScreen } from './components/LoginScreen';
import { AndroidFrame } from './components/AndroidFrame';
import { GrievanceModal } from './components/GrievanceModal';
import { FeedbackModal } from './components/FeedbackModal';
import { AdBoostModal } from './components/AdBoostModal';
import { VacancyHeatmapModal } from './components/VacancyHeatmapModal';
import { JobVacancyMapScreen } from './components/JobVacancyMapScreen';
import { AppOpenAdModal } from './components/AppOpenAdModal';
import { ApkDownloadModal } from './components/ApkDownloadModal';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true); // start logged in or allow login screen
  const [currentRole, setRole] = useState<UserRole>('worker');
  const [language, setLanguage] = useState<Language>('hi');
  const [activeTab, setActiveTab] = useState<string>('home');
  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS);
  const [workers, setWorkers] = useState<User[]>(MOCK_USERS);
  const [workshops, setWorkshops] = useState<Workshop[]>(MOCK_WORKSHOPS);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);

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

  const handleApplyJob = (jobId: string) => {
    if (!appliedJobIds.includes(jobId)) {
      setAppliedJobIds([...appliedJobIds, jobId]);
    }
  };

  const handleJobPosted = (newJob: Job) => {
    setJobs([newJob, ...jobs]);
    setActiveTab('home');
  };

  const handleCloseJob = (jobId: string) => {
    setJobs(jobs.map(j => j.id === jobId ? { ...j, filledVacancies: j.vacancies } : j));
  };

  const navigateSearchWithProf = (profId: string) => {
    setInitialSearchProf(profId);
    setActiveTab('search');
  };

  const currentUser: User = workers[0];

  const content = (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 selection:bg-emerald-500 selection:text-white">
      <Header
        currentRole={currentRole}
        setRole={setRole}
        language={language}
        setLanguage={setLanguage}
        onOpenFirebaseGuide={() => setShowFirebaseGuide(true)}
        phoneFrameMode={phoneFrameMode}
        setPhoneFrameMode={setPhoneFrameMode}
        onOpenGrievance={() => setShowGrievanceModal(true)}
        onOpenFeedback={() => setShowFeedbackModal(true)}
        onOpenAdModal={() => setShowAdModal(true)}
      />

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

        {activeTab === 'wallet' && (
          <PaymentHistoryScreen
            language={language}
          />
        )}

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

      {/* Modals */}
      {enableOpeningAd && showOpeningAd && (
        <AppOpenAdModal
          language={language}
          onClose={handleCloseOpeningAd}
        />
      )}

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          language={language}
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
        <TermsScreen
          language={language}
          onClose={() => setShowTermsModal(false)}
        />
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
        <AdBoostModal
          language={language}
          onClose={() => setShowAdModal(false)}
        />
      )}

      {showHeatmapModal && (
        <VacancyHeatmapModal
          jobs={jobs}
          language={language}
          onClose={() => setShowHeatmapModal(false)}
          onSelectJob={(j) => setSelectedJob(j)}
        />
      )}
    </div>
  );

  return <AndroidFrame enabled={phoneFrameMode}>{content}</AndroidFrame>;
}
