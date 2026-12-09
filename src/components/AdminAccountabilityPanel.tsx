import React, { useEffect, useState } from 'react';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  googleProvider,
  isAdminFirebaseUser,
  signInWithPopup,
  type FirebaseAuthUser,
} from '../firebase';
import {
  AdminAuditActionRecord,
  AdminCharterRecord,
  AdminRecord,
  IntegrityReportRecord,
  IntegrityReportStatus,
  Language,
} from '../types';
import {
  adminUpdateIntegrityReport,
  appointOrUpdateAdmin,
  buildAdminBackupSnapshotJson,
  DEFAULT_ADMIN_CHARTER,
  fetchActiveAdminsRoster,
  fetchNeutralIntegrityReportsForAdmin,
  fetchPublishedAdminCharter,
  fetchUnifiedAdminAuditLogs,
  publishAdminCharter,
  verifyAdminAccess,
} from '../services/accountabilityService';
import {
  ShieldCheck,
  Lock,
  RefreshCw,
  Users,
  FileWarning,
  History,
  Scale,
  UserPlus,
  CheckCircle2,
  AlertTriangle,
  Download,
} from 'lucide-react';

interface AdminAccountabilityPanelProps {
  language: Language;
}

export const AdminAccountabilityPanel: React.FC<AdminAccountabilityPanelProps> = ({ language }) => {
  const isHi = language === 'hi';

  const [authUser, setAuthUser] = useState<FirebaseAuthUser | null>(auth.currentUser);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState<boolean>(() =>
    isAdminFirebaseUser(auth.currentUser)
  );
  const [isLeadAdmin, setIsLeadAdmin] = useState<boolean>(() =>
    isAdminFirebaseUser(auth.currentUser)
  );
  const [subTab, setSubTab] = useState<'charter' | 'roster' | 'integrity' | 'audit'>('charter');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Live Data
  const [charter, setCharter] = useState<AdminCharterRecord>(DEFAULT_ADMIN_CHARTER);
  const [charterVersion, setCharterVersion] = useState('1.1');
  const [powersText, setPowersText] = useState(DEFAULT_ADMIN_CHARTER.powersList.join('\n'));
  const [prohibitionsText, setProhibitionsText] = useState(
    DEFAULT_ADMIN_CHARTER.prohibitionsList.join('\n')
  );
  const [responsibilitiesText, setResponsibilitiesText] = useState(
    DEFAULT_ADMIN_CHARTER.responsibilitiesList.join('\n')
  );
  const [escalationText, setEscalationText] = useState(DEFAULT_ADMIN_CHARTER.escalationPolicy);

  const [adminsRoster, setAdminsRoster] = useState<AdminRecord[]>([]);
  const [integrityReports, setIntegrityReports] = useState<IntegrityReportRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditActionRecord[]>([]);
  const [auditFilter, setAuditFilter] = useState<string>('all');

  // Neutral Admin Appointment Form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRoleTitle, setNewAdminRoleTitle] =
    useState<AdminRecord['roleTitle']>('Neutral Ombudsman Admin');
  const [newAdminPowers, setNewAdminPowers] = useState(
    'Investigate COI-recused disputes, verify evidence, and review integrity reports neutrally.'
  );
  const [newAdminResp, setNewAdminResp] = useState(
    'Zero bias, mandatory written reasoning (>=15 chars), strict confidentiality, no conflict of interest.'
  );

  // Integrity Action State per report
  const [integrityReasonMap, setIntegrityReasonMap] = useState<Record<string, string>>({});
  const [integrityRefMap, setIntegrityRefMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setAuthUser(user);
      void verifyAdminAccess(user).then((res) => {
        setIsAuthorizedAdmin(res.isAdmin);
        setIsLeadAdmin(res.isLeadAdmin);
      });
    });
    return unsub;
  }, []);

  const loadAccountabilityData = async () => {
    if (!isAuthorizedAdmin || !authUser) return;
    setLoading(true);
    try {
      const [charterRes, roster, reports, logs] = await Promise.all([
        fetchPublishedAdminCharter(),
        fetchActiveAdminsRoster().catch(() => [] as AdminRecord[]),
        fetchNeutralIntegrityReportsForAdmin(authUser.uid).catch(
          () => [] as IntegrityReportRecord[]
        ),
        fetchUnifiedAdminAuditLogs().catch(() => [] as AdminAuditActionRecord[]),
      ]);
      setCharter(charterRes.charter);
      setCharterVersion(charterRes.isLivePublished ? charterRes.charter.version : '1.0');
      setPowersText(charterRes.charter.powersList.join('\n'));
      setProhibitionsText(charterRes.charter.prohibitionsList.join('\n'));
      setResponsibilitiesText(charterRes.charter.responsibilitiesList.join('\n'));
      setEscalationText(charterRes.charter.escalationPolicy);
      setAdminsRoster(roster);
      setIntegrityReports(reports);
      setAuditLogs(logs);
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to load Admin accountability data.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin && authUser) {
      void loadAccountabilityData();
    }
  }, [isAuthorizedAdmin, authUser?.uid]);

  const handleAdminGoogleSignIn = async () => {
    setStatusMsg(null);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const access = await verifyAdminAccess(res.user);
      setIsAuthorizedAdmin(access.isAdmin);
      setIsLeadAdmin(access.isLeadAdmin);
      if (!access.isAdmin) {
        setStatusMsg({
          type: 'err',
          text: isHi
            ? `केवल अधिकृत Admin (${ADMIN_BOOTSTRAP_EMAIL} या Neutral Admin) को अनुमति है।`
            : `Only verified Admin (${ADMIN_BOOTSTRAP_EMAIL} or appointed Neutral Admin) is authorized.`,
        });
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Sign-in failed.',
      });
    }
  };

  const handlePublishCharter = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      await publishAdminCharter({
        version: charterVersion,
        powersList: powersText.split('\n'),
        prohibitionsList: prohibitionsText.split('\n'),
        responsibilitiesList: responsibilitiesText.split('\n'),
        escalationPolicy: escalationText,
      });
      setStatusMsg({
        type: 'ok',
        text: isHi
          ? `✅ Admin जवाबदेही चार्टर v${charterVersion} Firebase पर सफलतापूर्वक प्रकाशित हुआ!`
          : `✅ Admin Charter v${charterVersion} published to Firebase and logged!`,
      });
      await loadAccountabilityData();
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to publish charter.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAppointAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      await appointOrUpdateAdmin({
        uid: newAdminUid,
        email: newAdminEmail,
        displayName: newAdminName,
        roleTitle: newAdminRoleTitle,
        active: true,
        powersSummary: newAdminPowers,
        responsibilitiesSummary: newAdminResp,
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      setStatusMsg({
        type: 'ok',
        text: isHi
          ? '✅ दूसरा निष्पक्ष Admin (/admins रोस्टर) में सफलतापूर्वक नियुक्त हुआ!'
          : '✅ Neutral Alternate Admin appointed in /admins roster!',
      });
      await loadAccountabilityData();
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to appoint Neutral Admin.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleIntegrityDecision = async (
    report: IntegrityReportRecord,
    newStatus: Exclude<IntegrityReportStatus, 'submitted'>
  ) => {
    setLoading(true);
    setStatusMsg(null);
    try {
      await adminUpdateIntegrityReport({
        report,
        newStatus,
        resolutionReason: integrityReasonMap[report.id] || '',
        externalAuthorityRef: integrityRefMap[report.id] || '',
      });
      setStatusMsg({
        type: 'ok',
        text: isHi
          ? `✅ व्हिसलब्लोअर रिपोर्ट स्थिति अपडेट हुई: ${newStatus}`
          : `✅ Integrity report updated to ${newStatus}.`,
      });
      await loadAccountabilityData();
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to update integrity report.',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredAudit = auditLogs.filter(
    (log) => auditFilter === 'all' || log.actionType === auditFilter
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-purple-200 p-5 space-y-4 text-xs">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-700" />
            {isHi
              ? 'Admin जवाबदेही, निष्पक्ष Admin रोस्टर व भ्रष्टाचार-रोधी नियंत्रण केंद्र'
              : 'Admin Accountability Charter, Neutral Roster & Anti-Corruption Control'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isHi
              ? 'नियम 1-12: Admin अधिकार व पाबंदियाँ, COI के लिए दूसरा निष्पक्ष Admin, रिश्वत/दबाव जाँच व पूर्ण ऑडिट लॉग'
              : 'Manage official Admin Charter, Neutral Alternate Admins (/admins), Whistleblower Integrity queue & immutable Audit Trail'}
          </p>
        </div>
        {isAuthorizedAdmin && (
          <button
            type="button"
            onClick={() => void loadAccountabilityData()}
            disabled={loading}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold inline-flex items-center gap-1"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isHi ? 'रिफ्रेश' : 'Refresh'}</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-xl border font-bold ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {!isAuthorizedAdmin ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-start gap-2.5">
            <Lock className="w-5 h-5 text-amber-800 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-amber-950 text-sm">
                {isHi
                  ? 'Firebase सत्यापित Admin लॉगिन आवश्यक (Accountability Center)'
                  : 'Verified Firebase Admin Sign-In Required'}
              </h4>
              <p className="text-amber-900 mt-0.5">
                {isHi
                  ? `चार्टर प्रकाशन, Neutral Admin नियुक्ति व व्हिसलब्लोअर रिपोर्ट केवल सत्यापित Admin (${ADMIN_BOOTSTRAP_EMAIL} या नियुक्त Neutral Admin) के लिए लॉक हैं।`
                  : `Charter publishing, Neutral Admin roster, and integrity reviews require verified Admin sign-in.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAdminGoogleSignIn}
            className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl font-bold inline-flex items-center gap-2"
          >
            🔐 {isHi ? 'Google से Admin लॉगिन करें' : 'Sign in with Verified Admin Google'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Sub Navigation */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubTab('charter')}
              className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 ${
                subTab === 'charter'
                  ? 'bg-purple-700 text-white shadow'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              {isHi ? `Admin चार्टर (v${charter.version})` : `Admin Charter (v${charter.version})`}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('roster')}
              className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 ${
                subTab === 'roster'
                  ? 'bg-indigo-700 text-white shadow'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              {isHi ? `निष्पक्ष Admin रोस्टर (${adminsRoster.length})` : `Neutral Admins (${adminsRoster.length})`}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('integrity')}
              className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 ${
                subTab === 'integrity'
                  ? 'bg-rose-700 text-white shadow'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              <FileWarning className="w-3.5 h-3.5" />
              {isHi
                ? `रिश्वत / दबाव / पक्षपात रिपोर्ट (${integrityReports.length})`
                : `Integrity Reports (${integrityReports.length})`}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('audit')}
              className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 ${
                subTab === 'audit'
                  ? 'bg-slate-900 text-white shadow'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              {isHi ? `पूर्ण ऑडिट लॉग (${auditLogs.length})` : `Full Audit Ledger (${auditLogs.length})`}
            </button>
          </div>

          {/* TAB 1: PUBLISH OFFICIAL ADMIN POWERS & RESPONSIBILITIES CHARTER */}
          {subTab === 'charter' && (
            <form
              onSubmit={handlePublishCharter}
              className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3"
            >
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h4 className="font-black text-slate-900 text-sm">
                  📜 {isHi
                    ? 'Admin के अधिकार, पाबंदियाँ व जिम्मेदारियाँ रिकॉर्ड (Firebase पर प्रकाशित करें)'
                    : 'Publish Admin Powers, Prohibitions & Responsibilities Charter'}
                </h4>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-600">Version:</span>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    value={charterVersion}
                    onChange={(e) => setCharterVersion(e.target.value)}
                    className="w-24 bg-white border border-slate-300 rounded-lg px-2 py-1 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-emerald-900 block mb-1">
                    {isHi ? 'वैध अधिकार (प्रति पंक्ति एक, अधिकतम 15)' : 'Powers (1 per line, max 15)'}
                  </label>
                  <textarea
                    rows={5}
                    value={powersText}
                    onChange={(e) => setPowersText(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-rose-900 block mb-1">
                    {isHi ? 'सख्त पाबंदियाँ (प्रति पंक्ति एक, अधिकतम 15)' : 'Prohibitions (1 per line, max 15)'}
                  </label>
                  <textarea
                    rows={5}
                    value={prohibitionsText}
                    onChange={(e) => setProhibitionsText(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-indigo-950 block mb-1">
                  {isHi ? 'अनिवार्य जिम्मेदारियाँ (प्रति पंक्ति एक, अधिकतम 15)' : 'Responsibilities (1 per line, max 15)'}
                </label>
                <textarea
                  rows={4}
                  value={responsibilitiesText}
                  onChange={(e) => setResponsibilitiesText(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              <div>
                <label className="font-bold text-slate-900 block mb-1">
                  {isHi ? 'गंभीर अपराध व सरकारी प्राधिकरण एस्केलेशन नीति' : 'Authority Escalation Policy'}
                </label>
                <textarea
                  rows={2}
                  value={escalationText}
                  onChange={(e) => setEscalationText(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              {!isLeadAdmin && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-amber-950 font-bold">
                  🔒 {isHi
                    ? 'केवल Lead Admin ही आधिकारिक Admin चार्टर में बदलाव कर सकता है। सामान्य/Neutral Admin केवल इसे पढ़ सकते हैं।'
                    : 'Lead Admin Only: Normal/Neutral Admins cannot modify or publish the platform Admin Charter.'}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !isLeadAdmin}
                className="px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-black inline-flex items-center gap-1.5 disabled:opacity-40"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isHi ? 'Firebase पर चार्टर प्रकाशित व सहेजें' : 'Publish Charter to Firebase'}</span>
              </button>
            </form>
          )}

          {/* TAB 2: NEUTRAL ALTERNATE ADMIN / OMBUDSMAN ROSTER */}
          {subTab === 'roster' && (
            <div className="space-y-4">
              <form
                onSubmit={handleAppointAdmin}
                className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 space-y-3"
              >
                <h4 className="font-black text-indigo-950 flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-indigo-700" />
                  {isHi
                    ? 'दूसरा निष्पक्ष Admin / Ombudsman नियुक्त करें (COI मामलों हेतु)'
                    : 'Appoint Neutral Alternate Admin / Ombudsman'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder={isHi ? 'Firebase User UID *' : 'Firebase User UID *'}
                    className="bg-white border border-indigo-300 rounded-xl px-3 py-2"
                  />
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder={isHi ? 'Admin ईमेल *' : 'Admin Google Email *'}
                    className="bg-white border border-indigo-300 rounded-xl px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder={isHi ? 'पूरा नाम *' : 'Full Name *'}
                    className="bg-white border border-indigo-300 rounded-xl px-3 py-2"
                  />
                  <select
                    value={newAdminRoleTitle}
                    onChange={(e) => setNewAdminRoleTitle(e.target.value as AdminRecord['roleTitle'])}
                    className="bg-white border border-indigo-300 rounded-xl px-3 py-2 font-bold"
                  >
                    <option value="Neutral Ombudsman Admin">Neutral Ombudsman Admin</option>
                    <option value="Fairness Review Officer">Fairness Review Officer</option>
                    <option value="Lead Admin">Lead Admin</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={newAdminPowers}
                    onChange={(e) => setNewAdminPowers(e.target.value)}
                    placeholder={isHi ? 'अधिकार सारांश' : 'Powers summary'}
                    className="bg-white border border-indigo-300 rounded-xl px-3 py-2"
                  />
                  <input
                    type="text"
                    value={newAdminResp}
                    onChange={(e) => setNewAdminResp(e.target.value)}
                    placeholder={isHi ? 'जिम्मेदारियाँ सारांश' : 'Responsibilities summary'}
                    className="bg-white border border-indigo-300 rounded-xl px-3 py-2"
                  />
                </div>
                {!isLeadAdmin && (
                  <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-amber-950 font-bold">
                    🔒 {isHi
                      ? 'नया Admin जोड़ने या हटाने का अधिकार केवल Lead Admin के पास सुरक्षित है।'
                      : 'Lead Admin Only: Normal/Neutral Admins cannot appoint or modify other Admins.'}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading || !isLeadAdmin}
                  className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl font-bold disabled:opacity-40"
                >
                  ✅ {isHi ? 'निष्पक्ष Admin सहेजें व सक्रिय करें' : 'Save & Activate Neutral Admin'}
                </button>
              </form>

              <div className="space-y-2">
                {adminsRoster.length === 0 ? (
                  <p className="text-slate-500 italic">
                    {isHi
                      ? 'अभी कोई अतिरिक्त Neutral Admin रोस्टर में नहीं है।'
                      : 'No additional Neutral Admins registered yet.'}
                  </p>
                ) : (
                  adminsRoster.map((adm) => (
                    <div
                      key={adm.uid}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap justify-between items-center gap-2"
                    >
                      <div>
                        <span className="font-black text-slate-900">
                          {adm.displayName} ({adm.roleTitle})
                        </span>
                        <p className="text-[11px] text-slate-600">
                          {adm.email} • UID: <span className="font-mono">{adm.uid}</span>
                        </p>
                        <p className="text-[11px] text-slate-500">{adm.responsibilitiesSummary}</p>
                      </div>
                      <button
                        type="button"
                        disabled={loading || !isLeadAdmin || adm.uid === authUser?.uid}
                        onClick={async () => {
                          setLoading(true);
                          try {
                            await appointOrUpdateAdmin({
                              uid: adm.uid,
                              email: adm.email,
                              displayName: adm.displayName,
                              roleTitle: adm.roleTitle,
                              active: !adm.active,
                              powersSummary: adm.powersSummary,
                              responsibilitiesSummary: adm.responsibilitiesSummary,
                            });
                            await loadAccountabilityData();
                          } catch (err) {
                            setStatusMsg({
                              type: 'err',
                              text: err instanceof Error ? err.message : 'Status toggle failed.',
                            });
                          } finally {
                            setLoading(false);
                          }
                        }}
                        className={`px-3 py-1 rounded-lg font-bold disabled:opacity-40 ${
                          adm.active
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {adm.active ? 'Active' : 'Inactive'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: INDEPENDENT WHISTLEBLOWER / ANTI-BRIBERY / COERCION QUEUE */}
          {subTab === 'integrity' && (
            <div className="space-y-3">
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-rose-950 font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-700 flex-shrink-0" />
                <span>
                  {isHi
                    ? 'सुरक्षा नियम: यदि किसी रिपोर्ट में किसी Admin का UID नामित है, तो सिस्टम उस Admin को यह रिपोर्ट पढ़ने या बंद करने की अनुमति नहीं देता।'
                    : 'Conflict Firewall: Reports naming your Admin UID are automatically excluded and blocked from your access.'}
                </span>
              </div>

              {integrityReports.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center text-slate-500">
                  {isHi
                    ? 'अभी कोई स्वतंत्र समीक्षा हेतु भ्रष्टाचार/दबाव रिपोर्ट लंबित नहीं है।'
                    : 'No non-conflicted integrity reports pending review.'}
                </div>
              ) : (
                integrityReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <span className="font-black text-slate-900">
                        {rep.reportCategory.replace(/_/g, ' ').toUpperCase()} • Accused: {rep.accusedName} (
                        {rep.accusedRole})
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-white border border-slate-300">
                        {rep.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-slate-800">{rep.description}</p>
                    {rep.relatedDisputeId && (
                      <p className="text-[11px] text-indigo-800 font-bold">
                        Related Dispute: {rep.relatedDisputeId}
                      </p>
                    )}
                    {rep.evidenceSummary && (
                      <p className="text-[11px] text-slate-600">
                        <strong>Evidence Ref:</strong> {rep.evidenceSummary}
                      </p>
                    )}

                    {rep.status === 'submitted' && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleIntegrityDecision(rep, 'under_independent_review')}
                        className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold"
                      >
                        🔍 {isHi ? 'स्वतंत्र जांच प्रारंभ करें' : 'Start Independent Review'}
                      </button>
                    )}

                    {rep.status === 'under_independent_review' && (
                      <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                        <textarea
                          rows={2}
                          value={integrityReasonMap[rep.id] || ''}
                          onChange={(e) =>
                            setIntegrityReasonMap((prev) => ({
                              ...prev,
                              [rep.id]: e.target.value,
                            }))
                          }
                          placeholder={
                            isHi
                              ? 'स्वतंत्र जांच निष्कर्ष व कार्रवाई कारण लिखें (कम से कम 15 अक्षर)...'
                              : 'Written independent findings & action reason (min 15 chars)...'
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5"
                        />
                        <input
                          type="text"
                          value={integrityRefMap[rep.id] || ''}
                          onChange={(e) =>
                            setIntegrityRefMap((prev) => ({
                              ...prev,
                              [rep.id]: e.target.value,
                            }))
                          }
                          placeholder={
                            isHi
                              ? 'वैकल्पिक ACB 1064 / Police 112 / Vigilance Ref No.'
                              : 'Optional ACB 1064 / Police 112 / Vigilance Ref No.'
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5"
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={loading || (integrityReasonMap[rep.id] || '').trim().length < 15}
                            onClick={() => handleIntegrityDecision(rep, 'action_taken')}
                            className="px-3 py-1.5 bg-emerald-700 text-white rounded-lg font-bold disabled:opacity-40"
                          >
                            ✅ {isHi ? 'सख्त कार्रवाई की गई' : 'Action Taken'}
                          </button>
                          <button
                            type="button"
                            disabled={loading || (integrityReasonMap[rep.id] || '').trim().length < 15}
                            onClick={() => handleIntegrityDecision(rep, 'escalated_vigilance')}
                            className="px-3 py-1.5 bg-rose-700 text-white rounded-lg font-bold disabled:opacity-40"
                          >
                            🚨 {isHi ? 'ACB / पुलिस को भेजें' : 'Escalate to Vigilance / Police'}
                          </button>
                          <button
                            type="button"
                            disabled={loading || (integrityReasonMap[rep.id] || '').trim().length < 15}
                            onClick={() => handleIntegrityDecision(rep, 'closed_unfounded')}
                            className="px-3 py-1.5 bg-slate-700 text-white rounded-lg font-bold disabled:opacity-40"
                          >
                            {isHi ? 'साक्ष्यहीन बंद करें' : 'Close Unfounded'}
                          </button>
                        </div>
                      </div>
                    )}

                    {rep.resolutionReason && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 text-emerald-950">
                        <strong>Outcome ({rep.neutralReviewerEmail}):</strong> {rep.resolutionReason}{' '}
                        {rep.externalAuthorityRef ? `[${rep.externalAuthorityRef}]` : ''}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 4: UNIFIED IMMUTABLE ADMIN AUDIT TRAIL */}
          {subTab === 'audit' && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="font-bold text-slate-800">
                  {isHi
                    ? 'अपरिवर्तनीय (Non-Deletable) संपूर्ण Admin ऑडिट रजिस्टर'
                    : 'Immutable Complete Admin Audit Trail'}
                </span>
                <select
                  value={auditFilter}
                  onChange={(e) => setAuditFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold"
                >
                  <option value="all">All Action Types</option>
                  <option value="dispute_coi_declared">COI Declared</option>
                  <option value="dispute_recused">Admin Recused</option>
                  <option value="dispute_reassigned_neutral">Neutral Reassigned</option>
                  <option value="dispute_resolve">Dispute Resolved</option>
                  <option value="dispute_reject">Dispute Rejected</option>
                  <option value="integrity_review_started">Integrity Review</option>
                  <option value="integrity_action_taken">Integrity Action</option>
                  <option value="appoint_neutral_admin">Neutral Admin Appointed</option>
                  <option value="update_admin_charter">Charter Updated</option>
                </select>
              </div>
              <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                {filteredAudit.map((log) => (
                  <div
                    key={log.id}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-0.5"
                  >
                    <div className="flex justify-between font-bold text-slate-900">
                      <span className="text-indigo-800">
                        {log.actionType.toUpperCase()} • {log.targetName}
                      </span>
                      <span className="text-slate-500">{log.adminEmail}</span>
                    </div>
                    <p className="text-slate-700">{log.reason}</p>
                  </div>
                ))}
              </div>

              {/* Admin Recovery & Disaster Backup Verification Card */}
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 space-y-2">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <h4 className="font-black text-indigo-950 text-xs">
                      🛡️ {isHi ? 'Admin रिकवरी व सुरक्षित ऑडिट बैकअप व्यवस्था' : 'Admin Recovery & Secure Audit Backup Snapshot'}
                    </h4>
                    <p className="text-[11px] text-indigo-900 mt-0.5">
                      {isHi
                        ? `प्राथमिक रिकवरी Admin (${ADMIN_BOOTSTRAP_EMAIL}) लॉकआउट से सुरक्षित है। पूर्ण डेटाबेस बैकअप (PITR / Scheduled Export) Firebase Console से सक्रिय रखें और नीचे से ऑडिट बैकअप डाउनलोड करें।`
                        : `Bootstrap Lead Admin (${ADMIN_BOOTSTRAP_EMAIL}) is protected from deactivation in Firestore rules. Export a read-only PII-free JSON governance snapshot below.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={async () => {
                      setLoading(true);
                      try {
                        const json = await buildAdminBackupSnapshotJson();
                        const blob = new Blob([json], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `livejob-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                        setStatusMsg({
                          type: 'ok',
                          text: isHi
                            ? '✅ गैर-विनाशकारी Admin ऑडिट बैकअप स्नैपशॉट (JSON) डाउनलोड हुआ!'
                            : '✅ Non-destructive Admin governance backup snapshot downloaded!',
                        });
                      } catch (err) {
                        setStatusMsg({
                          type: 'err',
                          text: err instanceof Error ? err.message : 'Backup export failed.',
                        });
                      } finally {
                        setLoading(false);
                      }
                    }}
                    className="px-3 py-1.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl font-bold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isHi ? 'ऑडिट बैकअप डाउनलोड (JSON)' : 'Export Backup (JSON)'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
