import { Language } from '../types';

export interface VerificationStrings {
  title: string;
  subtitle: string;
  mobileOtpTitle: string;
  mobileOtpHint: string;
  sendOtpBtn: string;
  verifyOtpBtn: string;
  mobileVerifiedBadge: string;
  notVerifiedBadge: string;
  identityVerifiedWorkerBadge: string;
  identityVerifiedEmployerBadge: string;
  otpNotIdentityRule: string;
  aadhaarOptionalLabel: string;
  panOptionalLabel: string;
  aadhaarPrivacyNote: string;
  consentCheckboxText: string;
  submitVerificationBtn: string;
  verificationPendingLabel: string;
  verificationApprovedLabel: string;
  verificationRejectedLabel: string;
  accountSuspendedLabel: string;
  accountBlockedLabel: string;
  reportFakeJobBtn: string;
  reportFakeProfileBtn: string;
  fileFraudComplaintBtn: string;
  complaintStatusTitle: string;
  adminVerificationQueueTitle: string;
  approveBtn: string;
  rejectBtn: string;
  suspendBtn: string;
  blockBtn: string;
  unblockBtn: string;
  auditLogsTitle: string;
  signInRequiredMsg: string;
  googleSignInBtn: string;
}

const VERIFICATION_STRINGS_MAP: Partial<Record<Language, Partial<VerificationStrings>>> = {
  en: {
    title: 'Verification & Trust Center',
    subtitle: 'Mobile OTP, Optional KYC (Masked), Worker/Employer Badges & Fraud Protection',
    mobileOtpTitle: '1. Mobile OTP Verification',
    mobileOtpHint: 'Real Firebase OTP required. Account will NOT appear Mobile Verified without OTP.',
    sendOtpBtn: 'Send Firebase OTP',
    verifyOtpBtn: 'Verify OTP',
    mobileVerifiedBadge: 'Mobile OTP Verified',
    notVerifiedBadge: 'Unverified Account',
    identityVerifiedWorkerBadge: 'Verified Worker (ID Reviewed)',
    identityVerifiedEmployerBadge: 'Verified Employer (Business & ID Reviewed)',
    otpNotIdentityRule: 'OTP verification confirms mobile only — NOT full Identity Verification.',
    aadhaarOptionalLabel: 'Aadhaar Number (Optional — only last 4 digits saved)',
    panOptionalLabel: 'PAN Number (Optional — saved masked)',
    aadhaarPrivacyNote: 'Full Aadhaar is NEVER displayed publicly or stored in plain text.',
    consentCheckboxText:
      'I voluntarily consent to submit my selected verification details for Live Job trust review. I understand OTP alone is not ID verification and Aadhaar/PAN are optional.',
    submitVerificationBtn: 'Submit for Admin Verification Review',
    verificationPendingLabel: 'Pending Admin Review',
    verificationApprovedLabel: 'Identity Verified (Approved)',
    verificationRejectedLabel: 'Verification Rejected',
    accountSuspendedLabel: 'Suspended by Admin',
    accountBlockedLabel: 'Blocked by Admin',
    reportFakeJobBtn: 'Report Fake Job',
    reportFakeProfileBtn: 'Report Fake Profile',
    fileFraudComplaintBtn: 'Fraud Complaint',
    complaintStatusTitle: 'My Fraud Reports & Complaint Status',
    adminVerificationQueueTitle: 'Verification Review Queue & Account Controls',
    approveBtn: 'Approve ID',
    rejectBtn: 'Reject',
    suspendBtn: 'Suspend',
    blockBtn: 'Block',
    unblockBtn: 'Restore',
    auditLogsTitle: 'Immutable Admin Action Logs',
    signInRequiredMsg: 'Sign in with Google or Phone OTP first to store live verification records.',
    googleSignInBtn: 'Continue with Google Sign-In',
  },
  hi: {
    title: 'सत्यापन और सुरक्षा केंद्र (Verification Center)',
    subtitle: 'मोबाइल OTP, वैकल्पिक Aadhaar/PAN (मास्क सहित), Verified बैज व धोखाधड़ी शिकायत',
    mobileOtpTitle: '1. मोबाइल OTP सत्यापन (Mobile Verification)',
    mobileOtpHint: 'बिना असली OTP सत्यापन के अकाउंट को Verified नहीं दिखाया जाएगा।',
    sendOtpBtn: 'OTP भेजें',
    verifyOtpBtn: 'OTP सत्यापित करें',
    mobileVerifiedBadge: 'मोबाइल OTP सत्यापित',
    notVerifiedBadge: 'असत्यापित खाता',
    identityVerifiedWorkerBadge: 'Verified Worker (सत्यापित कामगार)',
    identityVerifiedEmployerBadge: 'Verified Employer (सत्यापित नियोक्ता)',
    otpNotIdentityRule: 'केवल मोबाइल OTP से "Identity Verified" बैज नहीं मिलता — दोनों अलग हैं।',
    aadhaarOptionalLabel: 'आधार संख्या (वैकल्पिक — केवल अंतिम 4 अंक सुरक्षित रखे जाएंगे)',
    panOptionalLabel: 'PAN संख्या (वैकल्पिक — सुरक्षित व मास्क रूप में)',
    aadhaarPrivacyNote: 'पूरी आधार संख्या कभी सार्वजनिक रूप से नहीं दिखाई जाएगी।',
    consentCheckboxText:
      'मैं स्वेच्छा से सत्यापन हेतु अपनी जानकारी साझा करने की स्पष्ट सहमति देता/देती हूँ। आधार/PAN वैकल्पिक हैं और केवल OTP को पहचान सत्यापन नहीं माना जाएगा।',
    submitVerificationBtn: 'Admin सत्यापन के लिए अनुरोध भेजें',
    verificationPendingLabel: 'Admin जांच लंबित (Pending)',
    verificationApprovedLabel: 'पहचान सत्यापित (Approved)',
    verificationRejectedLabel: 'सत्यापन अस्वीकृत (Rejected)',
    accountSuspendedLabel: 'अस्थायी रूप से निलंबित (Suspended)',
    accountBlockedLabel: 'स्थायी रूप से ब्लॉक (Blocked)',
    reportFakeJobBtn: 'नकली नौकरी रिपोर्ट करें',
    reportFakeProfileBtn: 'नकली प्रोफाइल रिपोर्ट करें',
    fileFraudComplaintBtn: 'धोखाधड़ी शिकायत दर्ज करें',
    complaintStatusTitle: 'मेरी शिकायतें व कार्रवाई स्थिति',
    adminVerificationQueueTitle: 'सत्यापन अनुरोध जांच और अकाउंट नियंत्रण',
    approveBtn: 'स्वीकृत करें (Approve)',
    rejectBtn: 'अस्वीकृत करें (Reject)',
    suspendBtn: 'निलंबित करें',
    blockBtn: 'ब्लॉक करें',
    unblockBtn: 'बहाल करें',
    auditLogsTitle: 'Admin कार्रवाई ऑडिट रिकॉर्ड',
    signInRequiredMsg: 'सत्यापन या शिकायत सहेजने के लिए पहले Google या मोबाइल OTP से लॉगिन करें।',
    googleSignInBtn: 'Google से लॉगिन करें',
  },
  bn: {
    title: 'যাচাইকরণ ও সুরক্ষা কেন্দ্র',
    subtitle: 'মোবাইল OTP, ঐচ্ছিক Aadhaar/PAN ও প্রতারণা অভিযোগ',
    mobileOtpTitle: '১. মোবাইল OTP যাচাইকরণ',
    sendOtpBtn: 'OTP পাঠান',
    verifyOtpBtn: 'OTP যাচাই করুন',
    mobileVerifiedBadge: 'মোবাইল OTP যাচাইকৃত',
    notVerifiedBadge: 'অযাচাইকৃত অ্যাকাউন্ট',
    identityVerifiedWorkerBadge: 'Verified Worker (যাচাইকৃত কর্মী)',
    identityVerifiedEmployerBadge: 'Verified Employer (যাচাইকৃত নিয়োগকর্তা)',
    reportFakeJobBtn: 'ভুয়া চাকরি রিপোর্ট',
    reportFakeProfileBtn: 'ভুয়া প্রোফাইল রিপোর্ট',
    fileFraudComplaintBtn: 'প্রতারণার অভিযোগ',
    submitVerificationBtn: 'যাচাইকরণের অনুরোধ পাঠান',
  },
  mr: {
    title: 'पडताळणी व सुरक्षा केंद्र',
    subtitle: 'मोबाईल OTP, ऐच्छिक आधार/PAN व फसवणूक तक्रार',
    mobileOtpTitle: '१. मोबाईल OTP पडताळणी',
    sendOtpBtn: 'OTP पाठवा',
    verifyOtpBtn: 'OTP पडताळा',
    mobileVerifiedBadge: 'मोबाईल OTP पडताळले',
    notVerifiedBadge: 'अपडताळलेले खाते',
    identityVerifiedWorkerBadge: 'Verified Worker (पडताळलेला कामगार)',
    identityVerifiedEmployerBadge: 'Verified Employer (पडताळलेला मालक)',
    reportFakeJobBtn: 'बनावट नोकरी तक्रार',
    reportFakeProfileBtn: 'बनावट प्रोफाइल तक्रार',
    fileFraudComplaintBtn: 'फसवणूक तक्रार',
    submitVerificationBtn: 'पडताळणी विनंती पाठवा',
  },
  ta: {
    title: 'சரிபார்ப்பு மற்றும் பாதுகாப்பு மையம்',
    subtitle: 'மொபைல் OTP, விருப்ப Aadhaar/PAN & மோசடி புகார்',
    mobileOtpTitle: '1. மொபைல் OTP சரிபார்ப்பு',
    sendOtpBtn: 'OTP அனுப்பு',
    verifyOtpBtn: 'OTP சரிபார்',
    mobileVerifiedBadge: 'மொபைல் OTP சரிபார்க்கப்பட்டது',
    notVerifiedBadge: 'சரிபார்க்கப்படாத கணக்கு',
    identityVerifiedWorkerBadge: 'Verified Worker (சரிபார்க்கப்பட்ட தொழிலாளர்)',
    identityVerifiedEmployerBadge: 'Verified Employer (சரிபார்க்கப்பட்ட முதலாளி)',
    reportFakeJobBtn: 'போலி வேலை புகார்',
    reportFakeProfileBtn: 'போலி சுயவிவரப் புகார்',
    fileFraudComplaintBtn: 'மோசடி புகார்',
    submitVerificationBtn: 'சரிபார்ப்பு கோரிக்கை அனுப்பு',
  },
  te: {
    title: 'ధృవీకరణ మరియు భద్రతా కేంద్రం',
    subtitle: 'మొబైల్ OTP, ఐచ్ఛిక Aadhaar/PAN & మోసం ఫిర్యాదు',
    mobileOtpTitle: '1. మొబైల్ OTP ధృవీకరణ',
    sendOtpBtn: 'OTP పంపండి',
    verifyOtpBtn: 'OTP ధృవీకరించండి',
    mobileVerifiedBadge: 'మొబైల్ OTP ధృవీకరించబడింది',
    notVerifiedBadge: 'ధృవీకరించని ఖాతా',
    identityVerifiedWorkerBadge: 'Verified Worker (ధృవీకరించబడిన కార్మికుడు)',
    identityVerifiedEmployerBadge: 'Verified Employer (ధృవీకరించబడిన యజమాని)',
    reportFakeJobBtn: 'నకిలీ ఉద్యోగ నివేదిక',
    reportFakeProfileBtn: 'నకిలీ ప్రొఫైల్ నివేదిక',
    fileFraudComplaintBtn: 'మోసం ఫిర్యాదు',
    submitVerificationBtn: 'ధృవీకరణ అభ్యర్థన పంపండి',
  },
  gu: {
    title: 'ચકાસણી અને સુરક્ષા કેન્દ્ર',
    subtitle: 'મોબાઇલ OTP, વૈકલ્પિક આધાર/PAN અને છેતરપિંડી ફરિયાદ',
    mobileOtpTitle: '૧. મોબાઇલ OTP ચકાસણી',
    sendOtpBtn: 'OTP મોકલો',
    verifyOtpBtn: 'OTP ચકાસો',
    mobileVerifiedBadge: 'મોબાઇલ OTP ચકાસાયેલ',
    notVerifiedBadge: 'બિન-ચકાસાયેલ ખાતું',
    identityVerifiedWorkerBadge: 'Verified Worker (ચકાસાયેલ કામદાર)',
    identityVerifiedEmployerBadge: 'Verified Employer (ચકાસાયેલ માલિક)',
    reportFakeJobBtn: 'નકલી નોકરી રિપોર્ટ',
    reportFakeProfileBtn: 'નકલી પ્રોફાઇલ રિપોર્ટ',
    fileFraudComplaintBtn: 'છેતરપિંડી ફરિયાદ',
    submitVerificationBtn: 'ચકાસણી વિનંતી મોકલો',
  },
  kn: {
    title: 'ಪರಿಶೀಲನೆ ಮತ್ತು ಸುರಕ್ಷತಾ ಕೇಂದ್ರ',
    subtitle: 'ಮೊಬೈಲ್ OTP, ಐಚ್ಛಿಕ ಆಧಾರ್/PAN ಮತ್ತು ವಂಚನೆ ದೂರು',
    mobileOtpTitle: '1. ಮೊಬೈಲ್ OTP ಪರಿಶೀಲನೆ',
    sendOtpBtn: 'OTP ಕಳುಹಿಸಿ',
    verifyOtpBtn: 'OTP ಪರಿಶೀಲಿಸಿ',
    mobileVerifiedBadge: 'ಮೊಬೈಲ್ OTP ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    notVerifiedBadge: 'ಪರಿಶೀಲಿಸದ ಖಾತೆ',
    identityVerifiedWorkerBadge: 'Verified Worker (ಪರಿಶೀಲಿಸಿದ ಕಾರ್ಮಿಕ)',
    identityVerifiedEmployerBadge: 'Verified Employer (ಪರಿಶೀಲಿಸಿದ ಮಾಲೀಕ)',
    reportFakeJobBtn: 'ನಕಲಿ ಉದ್ಯೋಗ ವರದಿ',
    reportFakeProfileBtn: 'ನಕಲಿ ಪ್ರೊಫೈಲ್ ವರದಿ',
    fileFraudComplaintBtn: 'ವಂಚನೆ ದೂರು',
    submitVerificationBtn: 'ಪರಿಶೀಲನೆ ವಿನಂತಿ ಕಳುಹಿಸಿ',
  },
  ml: {
    title: 'പരിശോധനയും സുരക്ഷാ കേന്ദ്രവും',
    subtitle: 'മൊബൈൽ OTP, ഓപ്ഷണൽ ആധാർ/PAN, തട്ടിപ്പ് പരാതി',
    mobileOtpTitle: '1. മൊബൈൽ OTP പരിശോധന',
    sendOtpBtn: 'OTP അയയ്ക്കുക',
    verifyOtpBtn: 'OTP സ്ഥിരീകരിക്കുക',
    mobileVerifiedBadge: 'മൊബൈൽ OTP സ്ഥിരീകരിച്ചു',
    notVerifiedBadge: 'സ്ഥിരീകരിക്കാത്ത അക്കൗണ്ട്',
    identityVerifiedWorkerBadge: 'Verified Worker (സ്ഥിരീകരിച്ച തൊഴിലാളി)',
    identityVerifiedEmployerBadge: 'Verified Employer (സ്ഥിരീകരിച്ച തൊഴിലുടമ)',
    reportFakeJobBtn: 'വ്യാജ ജോലി റിപ്പോർട്ട്',
    reportFakeProfileBtn: 'വ്യാജ പ്രൊഫൈൽ റിപ്പോർട്ട്',
    fileFraudComplaintBtn: 'തട്ടിപ്പ് പരാതി',
    submitVerificationBtn: 'പരിശോധന അഭ്യർത്ഥന അയയ്ക്കുക',
  },
  pa: {
    title: 'ਤਸਦੀਕ ਅਤੇ ਸੁਰੱਖਿਆ ਕੇਂਦਰ',
    subtitle: 'ਮੋਬਾਈਲ OTP, ਵਿਕਲਪਿਕ ਆਧਾਰ/PAN ਅਤੇ ਧੋਖਾਧੜੀ ਸ਼ਿਕਾਇਤ',
    mobileOtpTitle: '1. ਮੋਬਾਈਲ OTP ਤਸਦੀਕ',
    sendOtpBtn: 'OTP ਭੇਜੋ',
    verifyOtpBtn: 'OTP ਤਸਦੀਕ ਕਰੋ',
    mobileVerifiedBadge: 'ਮੋਬਾਈਲ OTP ਤਸਦੀਕਸ਼ੁਦਾ',
    notVerifiedBadge: 'ਗੈਰ-ਤਸਦੀਕਸ਼ੁਦਾ ਖਾਤਾ',
    identityVerifiedWorkerBadge: 'Verified Worker (ਤਸਦੀਕਸ਼ੁਦਾ ਕਾਮਾ)',
    identityVerifiedEmployerBadge: 'Verified Employer (ਤਸਦੀਕਸ਼ੁਦਾ ਮਾਲਕ)',
    reportFakeJobBtn: 'ਨਕਲੀ ਨੌਕਰੀ ਰਿਪੋਰਟ',
    reportFakeProfileBtn: 'ਨਕਲੀ ਪ੍ਰੋਫਾਈਲ ਰਿਪੋਰਟ',
    fileFraudComplaintBtn: 'ਧੋਖਾਧੜੀ ਸ਼ਿਕਾਇਤ',
    submitVerificationBtn: 'ਤਸਦੀਕ ਬੇਨਤੀ ਭੇਜੋ',
  },
  or: {
    title: 'ଯାଞ୍ଚ ଏବଂ ସୁରକ୍ଷା କେନ୍ଦ୍ର',
    subtitle: 'ମୋବାଇଲ୍ OTP, ବୈକଳ୍ପିକ ଆଧାର/PAN ଏବଂ ଠକେଇ ଅଭିଯୋଗ',
    mobileOtpTitle: '୧. ମୋବାଇଲ୍ OTP ଯାଞ୍ଚ',
    sendOtpBtn: 'OTP ପଠାନ୍ତୁ',
    verifyOtpBtn: 'OTP ଯାଞ୍ଚ କରନ୍ତୁ',
    mobileVerifiedBadge: 'ମୋବାଇଲ୍ OTP ଯାଞ୍ଚ ହୋଇଛି',
    notVerifiedBadge: 'ଅଯାଞ୍ଚିତ ଖାତା',
    identityVerifiedWorkerBadge: 'Verified Worker (ଯାଞ୍ଚିତ ଶ୍ରମିକ)',
    identityVerifiedEmployerBadge: 'Verified Employer (ଯାଞ୍ଚିତ ନିଯୁକ୍ତିଦାତା)',
    reportFakeJobBtn: 'ନକଲି ଚାକିରି ରିପୋର୍ଟ',
    reportFakeProfileBtn: 'ନକଲି ପ୍ରୋଫାଇଲ୍ ରିପୋର୍ଟ',
    fileFraudComplaintBtn: 'ଠକେଇ ଅଭିଯୋଗ',
    submitVerificationBtn: 'ଯାଞ୍ଚ ଅନୁରୋଧ ପଠାନ୍ତୁ',
  },
  as: {
    title: 'পৰীক্ষণ আৰু সুৰক্ষা কেন্দ্ৰ',
    mobileOtpTitle: '১. মোবাইল OTP পৰীক্ষণ',
    mobileVerifiedBadge: 'মোবাইল OTP পৰীক্ষিত',
    notVerifiedBadge: 'অপৰীক্ষিত একাউণ্ট',
    reportFakeJobBtn: 'ভুৱা চাকৰিৰ অভিযোগ',
    fileFraudComplaintBtn: 'প্ৰতাৰণাৰ অভিযোগ',
  },
  ur: {
    title: 'تصدیق اور حفاظتی مرکز',
    subtitle: 'موبائل OTP، اختیاری آدھار/PAN اور دھوکہ دہی کی شکایت',
    mobileOtpTitle: '1. موبائل OTP تصدیق',
    sendOtpBtn: 'OTP بھیجیں',
    verifyOtpBtn: 'OTP تصدیق کریں',
    mobileVerifiedBadge: 'موبائل OTP تصدیق شدہ',
    notVerifiedBadge: 'غیر تصدیق شدہ اکاؤنٹ',
    identityVerifiedWorkerBadge: 'Verified Worker (تصدیق شدہ مزدور)',
    identityVerifiedEmployerBadge: 'Verified Employer (تصدیق شدہ آجر)',
    reportFakeJobBtn: 'جعلی نوکری کی رپورٹ',
    reportFakeProfileBtn: 'جعلی پروفائل کی رپورٹ',
    fileFraudComplaintBtn: 'دھوکہ دہی کی شکایت',
    submitVerificationBtn: 'تصدیق کی درخواست بھیجیں',
  },
  ne: {
    title: 'प्रमाणीकरण र सुरक्षा केन्द्र',
    mobileOtpTitle: '१. मोबाइल OTP प्रमाणीकरण',
    mobileVerifiedBadge: 'मोबाइल OTP प्रमाणित',
    notVerifiedBadge: 'अप्रमाणित खाता',
    reportFakeJobBtn: 'नक्कली काम रिपोर्ट',
    fileFraudComplaintBtn: 'ठगी उजुरी',
  },
  mai: {
    title: 'सत्यापन आ सुरक्षा केंद्र',
    mobileOtpTitle: '1. मोबाइल OTP सत्यापन',
    mobileVerifiedBadge: 'मोबाइल OTP सत्यापित',
    notVerifiedBadge: 'असत्यापित खाता',
    reportFakeJobBtn: 'फर्जी नौकरी रिपोर्ट',
    fileFraudComplaintBtn: 'धोखाधड़ी शिकायत',
  },
  kok: {
    title: 'पडताळणी आनी सुरक्षा केंद्र',
    mobileOtpTitle: '1. मोबाईल OTP पडताळणी',
    mobileVerifiedBadge: 'मोबाईल OTP पडताळलां',
    reportFakeJobBtn: 'बनावट नोकरी रिपोर्ट',
  },
  doi: {
    title: 'तसदीक ते सुरक्षा केंद्र',
    mobileOtpTitle: '1. मोबाइल OTP तसदीक',
    mobileVerifiedBadge: 'मोबाइल OTP तसदीकशुदा',
    reportFakeJobBtn: 'फर्जी नौकरी रिपोर्ट',
  },
  brx: {
    title: 'नायफिननाय आरो रैखाथि मिरु',
    mobileOtpTitle: '1. मबाइल OTP नायफिननाय',
    mobileVerifiedBadge: 'मबाइल OTP थि जाबाय',
  },
  ks: {
    title: 'تصدیٖق تہٕ حِفاظتی مرڪز',
    mobileOtpTitle: '1. موبایِل OTP تصدیٖق',
    mobileVerifiedBadge: 'موبایِل OTP تصدیٖق شُد',
  },
  mni: {
    title: 'ꯁꯦꯡꯗꯣꯛꯅꯕꯥ ꯑꯃꯁꯨꯡ ꯉꯥꯛ-ꯁꯦꯟꯕꯒꯤ ꯃꯐꯝ',
    mobileOtpTitle: '1. ꯃꯣꯕꯥꯏꯜ OTP ꯁꯦꯡꯗꯣꯛꯄꯥ',
  },
  sa: {
    title: 'सत्यापन-सुरक्षा-केन्द्रम्',
    mobileOtpTitle: '१. दूरवाणी OTP सत्यापनम्',
    mobileVerifiedBadge: 'दूरवाणी OTP सत्यापितम्',
    reportFakeJobBtn: 'असत्य-कार्य-सूचना',
  },
  sat: {
    title: 'ᱛᱚᱞᱟᱥ ᱟᱨ ᱥᱩᱨᱚᱠᱷᱭᱟ ᱛᱟᱞᱢᱟ',
    mobileOtpTitle: '1. ᱢᱚᱵᱟᱭᱤᱞ OTP ᱛᱚᱞᱟᱥ',
  },
  sd: {
    title: 'تصديق ۽ حفاظتي مرڪز',
    mobileOtpTitle: '1. موبائل OTP تصديق',
    mobileVerifiedBadge: 'موبائل OTP تصديق ٿيل',
    reportFakeJobBtn: 'جعلي نوڪري رپورٽ',
  },
};

export function getVerificationStrings(language: Language): VerificationStrings {
  const base =
    language === 'en' || language === 'es' || language === 'fr' || language === 'ar'
      ? (VERIFICATION_STRINGS_MAP.en as VerificationStrings)
      : (VERIFICATION_STRINGS_MAP.hi as VerificationStrings);

  const override = VERIFICATION_STRINGS_MAP[language] || {};
  return {
    ...base,
    ...override,
  };
}
