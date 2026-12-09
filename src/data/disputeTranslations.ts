import {
  DisputeAppealStatus,
  DisputeCategory,
  DisputeOutcome,
  DisputePartyRole,
  DisputeStatus,
  Language,
} from '../types';

export interface DisputeStrings {
  portalTitle: string;
  portalSubtitle: string;
  tabFileDispute: string;
  tabMyCases: string;
  signInNotice: string;
  signInBtn: string;
  filerRoleLabel: string;
  categoryLabel: string;
  severityLabel: string;
  severityStandard: string;
  severityCriminal: string;
  criminalWarningTitle: string;
  criminalWarningBody: string;
  respondentLabel: string;
  respondentSelectHint: string;
  respondentManualPlaceholder: string;
  subjectLabel: string;
  statementLabel: string;
  jobRefLabel: string;
  privacySectionTitle: string;
  privacySectionNote: string;
  evidenceTitle: string;
  evidenceHint: string;
  attachFilesBtn: string;
  submitDisputeBtn: string;
  statusPending: string;
  statusUnderReview: string;
  statusResolved: string;
  statusRejected: string;
  noGuiltBeforeReview: string;
  fairHearingGuarantee: string;
  rightOfReplyTitle: string;
  replyPlaceholder: string;
  submitReplyBtn: string;
  appealTitle: string;
  appealPlaceholder: string;
  submitAppealBtn: string;
  auditTrailTitle: string;
  evidenceGalleryTitle: string;
  adminQueueTitle: string;
  adminQueueSubtitle: string;
  startReviewBtn: string;
  markBothSidesReviewedLabel: string;
  decisionOutcomeLabel: string;
  decisionReasonLabel: string;
  resolveCaseBtn: string;
  rejectCaseBtn: string;
  reopenAppealBtn: string;
  upholdAppealBtn: string;
  escalateAuthorityTitle: string;
  escalateAuthorityBtn: string;
  privateContactVaultTitle: string;
  categories: Record<DisputeCategory, string>;
  statuses: Record<DisputeStatus, string>;
  outcomes: Record<DisputeOutcome, string>;
  appeals: Record<DisputeAppealStatus, string>;
  roles: Record<DisputePartyRole, string>;
}

const EN_DISPUTE: DisputeStrings = {
  portalTitle: 'Fair Dispute & Complaint Center',
  portalSubtitle:
    'For Farmer Workers, Farmer Employers, Workers, Contractors & Companies — Equal Hearing, Evidence & Audit Trail',
  tabFileDispute: 'File Complaint / Dispute',
  tabMyCases: 'My Disputes & Replies',
  signInNotice:
    'Sign in with Google or Phone OTP so your dispute case, evidence hashes, and private contact vault are securely stored on Firebase.',
  signInBtn: 'Sign in with Google',
  filerRoleLabel: 'Your Role in This Dispute *',
  categoryLabel: 'Dispute Category *',
  severityLabel: 'Matter Severity *',
  severityStandard: 'Standard Labour / Service Dispute',
  severityCriminal: 'Serious Criminal / Assault / Major Fraud / Negligence',
  criminalWarningTitle: 'Mandatory Authority Escalation Notice (Serious Offenses)',
  criminalWarningBody:
    'Live Job does NOT privately settle serious criminal offenses (assault, severe accident negligence, bonded labour, extortion, or major cyber/financial fraud). Call Police (112), Cyber Crime (1930), Labour Commissioner (14434), or Ambulance (108) immediately.',
  respondentLabel: 'Other Party (Respondent) *',
  respondentSelectHint: 'Pick verified user (for Right of Reply) or enter name if unknown',
  respondentManualPlaceholder: 'Other party name / contractor / farmer employer',
  subjectLabel: 'Dispute Subject (Short Summary) *',
  statementLabel: 'Detailed Statement (Date, Work, Amount, Facts) *',
  jobRefLabel: 'Related Job / Work Order Ref (Optional)',
  privacySectionTitle: 'Complainant Privacy Protection (Isolated Vault)',
  privacySectionNote:
    'Your real name, phone, and exact incident address are stored in a separate protected vault visible ONLY to you and verified Admin — never shown to the respondent.',
  evidenceTitle: 'Attach Evidence (Photos, Videos, Documents)',
  evidenceHint:
    'Attach photos, videos, bills, muster rolls, or UPI screenshots (SHA-256 tamper-proof hash generated automatically), or add an https:// link.',
  attachFilesBtn: 'Select Photos / Videos / Docs',
  submitDisputeBtn: 'Submit Complaint Securely',
  statusPending: 'Pending',
  statusUnderReview: 'Under Review',
  statusResolved: 'Resolved',
  statusRejected: 'Rejected',
  noGuiltBeforeReview:
    'No person is declared guilty before fair investigation. Admin must first mark Under Review and examine both sides.',
  fairHearingGuarantee:
    'Right of Reply Active: Both complainant and respondent receive equal opportunity to present statements & proof.',
  rightOfReplyTitle: 'Submit Reply / Counter-Evidence (Equal Opportunity)',
  replyPlaceholder: 'Write your clear factual reply or counter-explanation (min 5 chars)...',
  submitReplyBtn: 'Submit Reply & Proof',
  appealTitle: 'Request Appeal / Reconsideration',
  appealPlaceholder: 'Explain why you are requesting reconsideration (min 10 chars)...',
  submitAppealBtn: 'Submit Appeal Request',
  auditTrailTitle: 'Tamper-Proof Chronological Audit Trail',
  evidenceGalleryTitle: 'Submitted Photos, Videos & Documents',
  adminQueueTitle: 'Admin Dispute Investigation & Fair Resolution Panel',
  adminQueueSubtitle:
    'Inspect both parties, grant Right of Reply, enforce Under Review before verdict, record reasoned decisions & escalate criminal cases.',
  startReviewBtn: 'Start Investigation (Under Review)',
  markBothSidesReviewedLabel:
    'I confirm I have reviewed BOTH sides’ statements & evidence fairly before recording any decision.',
  decisionOutcomeLabel: 'Investigation Outcome *',
  decisionReasonLabel: 'Written Decision Reason & Facts (min 15 chars) *',
  resolveCaseBtn: 'Mark Resolved (With Reason)',
  rejectCaseBtn: 'Mark Rejected (With Reason)',
  reopenAppealBtn: 'Reopen Case for Reconsideration',
  upholdAppealBtn: 'Uphold Decision (Final Written Note)',
  escalateAuthorityTitle: 'Escalate to Relevant Government / Police Authority',
  escalateAuthorityBtn: 'Record Authority Escalation',
  privateContactVaultTitle: 'Protected Complainant Contact Vault (Admin Eyes Only)',
  categories: {
    unpaid_wages: 'Unpaid Wages',
    payment_delay: 'Payment Delay',
    wrong_work: 'Wrong / Defective Work',
    misconduct: 'Misconduct / Harassment',
    accident: 'Workplace Accident',
    fraud: 'Fraud / Cheating',
    other: 'Other Dispute',
  },
  statuses: {
    pending: 'Pending',
    under_review: 'Under Review',
    resolved: 'Resolved',
    rejected: 'Rejected',
  },
  outcomes: {
    none: 'Pending Investigation',
    complainant_upheld: 'Complainant Claim Upheld',
    partial_settlement: 'Fair Partial Settlement Recommended',
    respondent_cleared: 'Respondent Cleared After Review',
    rejected_insufficient_proof: 'Rejected — Insufficient Evidence',
    escalated_to_authority: 'Escalated to Police / Labour Authority',
  },
  appeals: {
    none: 'No Appeal Filed',
    requested: 'Appeal / Reconsideration Requested',
    reopened: 'Reopened for Review',
    final_upheld: 'Original Decision Upheld After Appeal',
  },
  roles: {
    worker: 'Worker (कामगार)',
    farmer_worker: 'Farmer Worker (कृषि मजदूर)',
    farmer_employer: 'Farmer Employer (किसान मालिक)',
    farmer: 'Farmer (किसान)',
    contractor: 'Contractor (ठेकेदार)',
    company: 'Company (कंपनी)',
    homeowner: 'Homeowner (मकान मालिक)',
  },
};

const HI_DISPUTE: DisputeStrings = {
  portalTitle: 'निष्पक्ष विवाद व शिकायत समाधान केंद्र',
  portalSubtitle:
    'किसान, किसान मालिक, मजदूर, ठेकेदार व कंपनी सभी के लिए — समान सुनवाई, सबूत व सुरक्षित ऑडिट रिकॉर्ड',
  tabFileDispute: 'नई शिकायत / विवाद दर्ज करें',
  tabMyCases: 'मेरी शिकायतें व जवाब',
  signInNotice:
    'आपकी शिकायत, सबूत और गोपनीय संपर्क विवरण Firebase में सुरक्षित सहेजने के लिए Google या मोबाइल OTP से लॉगिन करें।',
  signInBtn: 'Google से लॉगिन करें',
  filerRoleLabel: 'इस मामले में आपकी भूमिका *',
  categoryLabel: 'शिकायत की श्रेणी (Category) *',
  severityLabel: 'मामले की गंभीरता *',
  severityStandard: 'सामान्य श्रम / भुगतान / कार्य विवाद',
  severityCriminal: 'गंभीर आपराधिक मामला / मारपीट / गंभीर दुर्घटना / बड़ा फ्रॉड',
  criminalWarningTitle: 'गंभीर आपराधिक मामलों के लिए अनिवार्य सरकारी सूचना',
  criminalWarningBody:
    'Live Job गंभीर आपराधिक मामलों (मारपीट, जानलेवा लापरवाही, बंधुआ मजदूरी, धमकी या बड़ी आर्थिक ठगी) का निजी समझौता नहीं करता। तुरंत पुलिस (112), साइबर क्राइम (1930), श्रम आयुक्त (14434) या एम्बुलेंस (108) से संपर्क करें।',
  respondentLabel: 'दूसरा पक्ष (Respondent) *',
  respondentSelectHint: 'पंजीकृत यूजर चुनें (ताकि उन्हें जवाब देने का मौका मिले) या नाम लिखें',
  respondentManualPlaceholder: 'दूसरे पक्ष का नाम / ठेकेदार / किसान मालिक',
  subjectLabel: 'शिकायत का विषय (संक्षेप में) *',
  statementLabel: 'पूरा बयान व विवरण (तारीख, काम, रकम, तथ्य) *',
  jobRefLabel: 'संबंधित काम / जॉब का विवरण (वैकल्पिक)',
  privacySectionTitle: 'शिकायतकर्ता की प्राइवेसी सुरक्षा (गोपनीय वॉल्ट)',
  privacySectionNote:
    'आपका असली नाम, फोन और सटीक पता अलग गोपनीय वॉल्ट में सुरक्षित रहेगा — केवल आपको और अधिकृत Admin को दिखेगा, दूसरे पक्ष को नहीं।',
  evidenceTitle: 'सबूत अपलोड करें (फोटो, वीडियो, दस्तावेज)',
  evidenceHint:
    'फोटो, वीडियो, बिल, मस्टर रोल या UPI रसीद जोड़ें (स्वतः SHA-256 डिजिटल हैश बनेगा), या https:// लिंक दें।',
  attachFilesBtn: 'फोटो / वीडियो / दस्तावेज चुनें',
  submitDisputeBtn: 'शिकायत व सबूत सुरक्षित दर्ज करें',
  statusPending: 'लंबित (Pending)',
  statusUnderReview: 'जाँच जारी (Under Review)',
  statusResolved: 'निपटारा हुआ (Resolved)',
  statusRejected: 'अस्वीकृत (Rejected)',
  noGuiltBeforeReview:
    'बिना निष्पक्ष जाँच के किसी को दोषी घोषित नहीं किया जाएगा। Admin पहले "Under Review" में दोनों पक्षों को सुनेगा।',
  fairHearingGuarantee:
    'समान अवसर गारंटी: शिकायतकर्ता और दूसरे पक्ष दोनों को अपना बयान व सबूत रखने का पूरा अवसर मिलता है।',
  rightOfReplyTitle: 'अपना जवाब / प्रति-सबूत दर्ज करें (समान अवसर)',
  replyPlaceholder: 'अपना तथ्यात्मक जवाब या स्पष्टीकरण लिखें (कम से कम 5 अक्षर)...',
  submitReplyBtn: 'जवाब व सबूत भेजें',
  appealTitle: 'निर्णय पर अपील / पुनर्विचार अनुरोध',
  appealPlaceholder: 'पुनर्विचार का कारण व नए तथ्य लिखें (कम से कम 10 अक्षर)...',
  submitAppealBtn: 'अपील अनुरोध भेजें',
  auditTrailTitle: 'छेड़छाड़-रोधी समयबद्ध ऑडिट रिकॉर्ड (Audit Trail)',
  evidenceGalleryTitle: 'दर्ज फोटो, वीडियो व दस्तावेज सबूत',
  adminQueueTitle: 'Admin विवाद जाँच व निष्पक्ष निर्णय पैनल',
  adminQueueSubtitle:
    'दोनों पक्षों के बयान व सबूत देखें, समान जवाब का अवसर दें, जाँच के बाद कारण सहित निर्णय लिखें व गंभीर केस पुलिस/श्रम विभाग को भेजें।',
  startReviewBtn: 'निष्पक्ष जाँच शुरू करें (Under Review)',
  markBothSidesReviewedLabel:
    'मैं पुष्टि करता हूँ कि मैंने निर्णय दर्ज करने से पहले दोनों पक्षों के बयान और सबूत निष्पक्ष रूप से जाँच लिए हैं।',
  decisionOutcomeLabel: 'जाँच का निष्कर्ष *',
  decisionReasonLabel: 'निर्णय का कारण व तथ्य (कम से कम 15 अक्षर) *',
  resolveCaseBtn: 'निपटारा दर्ज करें (Resolved)',
  rejectCaseBtn: 'अस्वीकृत दर्ज करें (Rejected)',
  reopenAppealBtn: 'पुनर्विचार हेतु केस फिर खोलें',
  upholdAppealBtn: 'निर्णय यथावत रखें (अंतिम कारण)',
  escalateAuthorityTitle: 'पुलिस / श्रम आयुक्त / साइबर क्राइम को अग्रेषित करें',
  escalateAuthorityBtn: 'सरकारी प्राधिकरण संदर्भ दर्ज करें',
  privateContactVaultTitle: 'शिकायतकर्ता गोपनीय संपर्क (केवल Admin हेतु)',
  categories: {
    unpaid_wages: 'मजदूरी नहीं मिली',
    payment_delay: 'भुगतान में देरी',
    wrong_work: 'गलत काम',
    misconduct: 'दुर्व्यवहार',
    accident: 'दुर्घटना',
    fraud: 'धोखाधड़ी',
    other: 'अन्य विवाद',
  },
  statuses: {
    pending: 'Pending (लंबित)',
    under_review: 'Under Review (जाँच जारी)',
    resolved: 'Resolved (समाधान)',
    rejected: 'Rejected (अस्वीकृत)',
  },
  outcomes: {
    none: 'जाँच प्रतीक्षित',
    complainant_upheld: 'शिकायत सही पाई गई (सुधार निर्देश)',
    partial_settlement: 'दोनों पक्षों के बीच उचित समझौता अनुशंसित',
    respondent_cleared: 'जाँच के बाद दूसरा पक्ष निर्दोष पाया गया',
    rejected_insufficient_proof: 'अस्वीकृत — पर्याप्त प्रमाण नहीं',
    escalated_to_authority: 'पुलिस / श्रम अधिकारी को संदर्भित',
  },
  appeals: {
    none: 'कोई अपील नहीं',
    requested: 'अपील / पुनर्विचार लंबित',
    reopened: 'पुनर्विचार हेतु दोबारा खुला',
    final_upheld: 'अपील के बाद अंतिम निर्णय कायम',
  },
  roles: {
    worker: 'मजदूर / कामगार',
    farmer_worker: 'कृषि मजदूर (Farmer Worker)',
    farmer_employer: 'किसान मालिक (Farmer Employer)',
    farmer: 'किसान',
    contractor: 'ठेकेदार',
    company: 'कंपनी',
    homeowner: 'मकान मालिक',
  },
};

const PARTIAL_DISPUTE_LANGS: Partial<Record<Language, Partial<DisputeStrings>>> = {
  bn: {
    portalTitle: 'ন্যায্য বিরোধ ও অভিযোগ কেন্দ্র',
    tabFileDispute: 'অভিযোগ দায়ের করুন',
    tabMyCases: 'আমার অভিযোগ ও উত্তর',
    statusPending: 'মুলতুবি (Pending)',
    statusUnderReview: 'তদন্তাধীন (Under Review)',
    statusResolved: 'সমাধান হয়েছে (Resolved)',
    statusRejected: 'প্রত্যাখ্যাত (Rejected)',
  },
  mr: {
    portalTitle: 'निष्पक्ष वाद व तक्रार निवारण केंद्र',
    tabFileDispute: 'नवीन तक्रार नोंदवा',
    tabMyCases: 'माझ्या तक्रारी व उत्तरे',
    statusPending: 'प्रलंबित (Pending)',
    statusUnderReview: 'तपास सुरू (Under Review)',
    statusResolved: 'निराकरण झाले (Resolved)',
    statusRejected: 'नाकारले (Rejected)',
  },
  gu: {
    portalTitle: 'નિષ્પક્ષ વિવાદ અને ફરિયાદ કેન્દ્ર',
    tabFileDispute: 'નવી ફરિયાદ નોંધાવો',
    tabMyCases: 'મારી ફરિયાદો અને જવાબો',
    statusPending: 'બાકી (Pending)',
    statusUnderReview: 'તપાસ હેઠળ (Under Review)',
    statusResolved: 'નિરાકરણ (Resolved)',
    statusRejected: 'નામંજૂર (Rejected)',
  },
  ta: {
    portalTitle: 'நியாயமான புகார் மற்றும் தகராறு மையம்',
    tabFileDispute: 'புகார் பதிவு செய்க',
    tabMyCases: 'என் புகார்கள் & பதில்கள்',
    statusPending: 'நிலுவையில்',
    statusUnderReview: 'விசாரணையில்',
    statusResolved: 'தீர்க்கப்பட்டது',
    statusRejected: 'நிராகரிக்கப்பட்டது',
  },
  te: {
    portalTitle: 'న్యాయమైన వివాద & ఫిర్యాదు కేంద్రం',
    tabFileDispute: 'ఫిర్యాదు నమోదు చేయండి',
    tabMyCases: 'నా ఫిర్యాదులు & సమాధానాలు',
    statusPending: 'పెండింగ్',
    statusUnderReview: 'సమీక్షలో ఉంది',
    statusResolved: 'పరిష్కరించబడింది',
    statusRejected: 'తిరస్కరించబడింది',
  },
  kn: {
    portalTitle: 'ನ್ಯಾಯಯುತ ವಿವಾದ ಮತ್ತು ದೂರು ಕೇಂದ್ರ',
    tabFileDispute: 'ದೂರು ದಾಖಲಿಸಿ',
    tabMyCases: 'ನನ್ನ ದೂರುಗಳು ಮತ್ತು ಉತ್ತರಗಳು',
  },
  ml: {
    portalTitle: 'ന്യായമായ പരാതി & തർക്ക പരിഹാര കേന്ദ്രം',
    tabFileDispute: 'പരാതി നൽകുക',
    tabMyCases: 'എന്റെ പരാതികളും മറുപടികളും',
  },
  pa: {
    portalTitle: 'ਨਿਰਪੱਖ ਵਿਵਾਦ ਅਤੇ ਸ਼ਿਕਾਇਤ ਕੇਂਦਰ',
    tabFileDispute: 'ਨਵੀਂ ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰੋ',
    tabMyCases: 'ਮੇਰੀਆਂ ਸ਼ਿਕਾਇਤਾਂ ਅਤੇ ਜਵਾਬ',
  },
  or: {
    portalTitle: 'ନିରପେକ୍ଷ ବିବାଦ ଓ ଅଭିଯୋଗ କେନ୍ଦ୍ର',
    tabFileDispute: 'ଅଭିଯୋଗ ଦାଖଲ କରନ୍ତୁ',
    tabMyCases: 'ମୋର ଅଭିଯୋଗ ଓ ଉତ୍ତର',
  },
  as: {
    portalTitle: 'নিৰপেক্ষ বিবাদ আৰু অভিযোগ কেন্দ্ৰ',
    tabFileDispute: 'অভিযোগ দাখিল কৰক',
    tabMyCases: 'মোৰ অভিযোগ আৰু উত্তৰ',
  },
  ur: {
    portalTitle: 'منصفانہ تنازعہ اور شکایت مرکز',
    tabFileDispute: 'نئی شکایت درج کریں',
    tabMyCases: 'میری شکایات اور جوابات',
  },
  mai: {
    portalTitle: 'निष्पक्ष विवाद आ शिकायत केंद्र',
    tabFileDispute: 'नव शिकायत दर्ज करू',
    tabMyCases: 'हमर शिकायत आ जवाब',
  },
  ne: {
    portalTitle: 'निष्पक्ष विवाद तथा गुनासो केन्द्र',
    tabFileDispute: 'नयाँ गुनासो दर्ता गर्नुहोस्',
    tabMyCases: 'मेरा गुनासो र जवाफहरू',
  },
  kok: {
    portalTitle: 'निष्पक्ष तक्रार आनी वाद केंद्र',
    tabFileDispute: 'नवी तक्रार नोंद करची',
    tabMyCases: 'म्हज्यो तक्रारी आनी जापो',
  },
  doi: {
    portalTitle: 'निष्पक्ष विवाद ते शिकायत केंद्र',
    tabFileDispute: 'नमीं शिकायत दर्ज करो',
    tabMyCases: 'मेरियां शिकायतें ते जवाब',
  },
  sa: {
    portalTitle: 'निष्पक्षविवाद-परिवाद-केन्द्रम्',
    tabFileDispute: 'नूतनपरिवादं पञ्जीकुरुत',
    tabMyCases: 'मम परिवादाः उत्तराणि च',
  },
  sd: {
    portalTitle: 'منصفاڻو تڪرار ۽ شڪايت مرڪز',
    tabFileDispute: 'نئين شڪايت داخل ڪريو',
    tabMyCases: 'منهنجيون شڪايتون ۽ جواب',
  },
  ks: {
    portalTitle: 'منصفانہ تنازعہ تہ شکایت مرکز',
    tabFileDispute: 'نٔو شکایت درج کٔریو',
    tabMyCases: 'میانہ شکایات تہ جواب',
  },
  brx: {
    portalTitle: 'न्याय्य दाव-दाबाय आरो अजद मिरु',
    tabFileDispute: 'गोदान अजद लिर',
    tabMyCases: 'आंनि अजद आरो फिननाय',
  },
  sat: {
    portalTitle: 'ᱱᱮᱭᱟᱭ ᱵᱤᱵᱟᱫᱽ ᱟᱨ ᱩᱡᱩᱨ ᱛᱟᱞᱢᱟ',
    tabFileDispute: 'ᱱᱟᱣᱟ ᱩᱡᱩᱨ ᱚᱞ ᱢᱮ',
    tabMyCases: 'ᱤᱧᱟᱜ ᱩᱡᱩᱨ ᱟᱨ ᱛᱮᱞᱟ',
  },
  mni: {
    portalTitle: 'ꯃꯇꯤꯛ ꯆꯥꯕ ꯋꯥꯀꯠ ꯑꯃꯁꯨꯡ ꯌꯥꯅꯗꯕ ꯁꯦꯟꯇꯔ',
    tabFileDispute: 'ꯑꯅꯧꯕ ꯋꯥꯀꯠ ꯊꯥꯖꯤꯟꯕꯤꯌꯨ',
    tabMyCases: 'ঐꯒꯤ ꯋꯥꯀꯠꯁꯤꯡ ꯑꯃꯁꯨꯡ ꯄꯥꯎꯈꯨꯝꯁꯤꯡ',
  },
};

export function getDisputeStrings(lang: Language): DisputeStrings {
  if (lang === 'hi') return HI_DISPUTE;
  if (lang === 'en') return EN_DISPUTE;
  const override = PARTIAL_DISPUTE_LANGS[lang];
  if (!override) return EN_DISPUTE;
  return {
    ...EN_DISPUTE,
    ...override,
  };
}
