import { Language } from '../types';

export interface PostJobFormStrings {
  formTitle: string;
  formSubtitle: string;
  editTitle: string;
  requiredBadge: string;
  optionalBadge: string;
  missingRequiredBanner: string;
  saveChangesBtn: string;
  publishJobBtn: string;
  savingBtn: string;
  savedCloudNote: string;
  savedLocalNote: string;

  // Navigation / Step Tabs
  secBasic: string;
  secVerification: string;
  secAddress: string;
  secSalary: string;
  secFacilities: string;
  secGender: string;
  secSafety: string;
  secBenefits: string;

  // Basic Info
  jobTitleLabel: string;
  professionLabel: string;
  workHoursLabel: string;
  vacanciesLabel: string;
  startDateLabel: string;
  requiredSkillsLabel: string;
  descriptionLabel: string;
  interviewLabel: string;
  markUrgentLabel: string;

  // Employer Verification
  verifTitle: string;
  otpVerifiedLabel: string;
  otpPendingLabel: string;
  identityVerifiedLabel: string;
  identityPendingLabel: string;
  companyVerifiedLabel: string;
  workplaceVerifiedLabel: string;
  employerNameLabel: string;
  employerPhoneLabel: string;
  employerIdLabel: string;
  employerOfficeAddrLabel: string;
  openVerifCenterBtn: string;

  // Workplace & Address
  addrTitle: string;
  fullAddressLabel: string;
  stateLabel: string;
  districtLabel: string;
  blockLabel: string;
  panchayatLabel: string;
  villageCityLabel: string;
  pinCodeLabel: string;
  gpsLabel: string;
  detectGpsBtn: string;
  googleMapLabel: string;
  openMapBtn: string;
  photosLabel: string;
  uploadPhotoBtn: string;
  addPhotoUrlBtn: string;

  // Salary & Payment
  salaryTitle: string;
  dailyLabel: string;
  weeklyLabel: string;
  monthlyLabel: string;
  hourlyLabel: string;
  overtimeAvailLabel: string;
  overtimeRateLabel: string;
  advanceAvailLabel: string;
  advanceDetailsLabel: string;
  paymentDateLabel: string;
  paymentModesLabel: string;
  modeUpi: string;
  modeBank: string;
  modeCash: string;

  // Facility Statuses
  statusFree: string;
  statusPaid: string;
  statusNotAvailable: string;

  // Accommodation & Facilities
  facilitiesTitle: string;
  facilitiesHint: string;
  facStay: string;
  facFood: string;
  facWater: string;
  facElectricity: string;
  facBathroom: string;
  facToilet: string;
  facBedding: string;
  facCharging: string;
  facMedical: string;
  paidNoteLabel: string;

  // Gender-Specific Facilities
  genderTitle: string;
  hiringPrefLabel: string;
  prefBoth: string;
  prefMen: string;
  prefWomen: string;
  menCountLabel: string;
  womenCountLabel: string;
  womenToiletLabel: string;
  womenBathroomLabel: string;
  womenStayLabel: string;
  womenNightSafetyLabel: string;
  femaleSupervisorLabel: string;
  menToiletLabel: string;
  menBathroomLabel: string;
  menStayLabel: string;

  // Worker Safety
  safetyTitle: string;
  riskLevelLabel: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  riskNotesLabel: string;
  safetyEquipLabel: string;
  safetyEquipListLabel: string;
  firstAidLabel: string;
  emergencyContactNameLabel: string;
  emergencyContactPhoneLabel: string;
  accidentInsLabel: string;
  insuranceDetailsLabel: string;
  safetyTrainingLabel: string;
  safetyTrainingDetailsLabel: string;

  // Labour Benefits
  benefitsTitle: string;
  pfLabel: string;
  esicLabel: string;
  medicalBenLabel: string;
  weeklyHolidayLabel: string;
  bonusLabel: string;
  paidLeaveLabel: string;
  travelFareLabel: string;
  otherBenefitsLabel: string;

  // Legal declaration
  legalDeclText: string;
}

const EN_STRINGS: PostJobFormStrings = {
  formTitle: 'Post a Complete Job Vacancy',
  formSubtitle: 'Clear, transparent wages, address, safety, facilities & verification for workers.',
  editTitle: 'Edit Job Vacancy',
  requiredBadge: 'Required',
  optionalBadge: 'Optional',
  missingRequiredBanner: 'Please fill all required fields marked with * before publishing:',
  saveChangesBtn: 'Save Job Changes',
  publishJobBtn: 'Publish Job Now',
  savingBtn: 'Saving to Firebase...',
  savedCloudNote: 'Job saved to Firebase Firestore & live on Map.',
  savedLocalNote: 'Job saved locally & live on Map (Verify Firebase Auth to sync cloud).',

  secBasic: 'Job Basics',
  secVerification: 'Verification',
  secAddress: 'Workplace & GPS',
  secSalary: 'Salary & Pay',
  secFacilities: 'Stay & Facilities',
  secGender: 'Women & Men',
  secSafety: 'Worker Safety',
  secBenefits: 'PF, ESIC & Benefits',

  jobTitleLabel: 'Job Title / Work Name *',
  professionLabel: 'Work Category / Trade *',
  workHoursLabel: 'Working Hours *',
  vacanciesLabel: 'Workers Needed *',
  startDateLabel: 'Work Start Date',
  requiredSkillsLabel: 'Required Skills',
  descriptionLabel: 'Work Description & Instructions',
  interviewLabel: 'Interview / Joining Details',
  markUrgentLabel: 'Mark as Urgent Hiring',

  verifTitle: 'Employer Verification Status',
  otpVerifiedLabel: 'Mobile OTP Verified',
  otpPendingLabel: 'Mobile OTP Pending',
  identityVerifiedLabel: 'Identity Verified',
  identityPendingLabel: 'Identity Unverified',
  companyVerifiedLabel: 'Company / Employer Details Entered',
  workplaceVerifiedLabel: 'Workplace GPS & Address Added',
  employerNameLabel: 'Company / Employer Name *',
  employerPhoneLabel: 'Contact Mobile Number *',
  employerIdLabel: 'ID / GST / Contractor Reg',
  employerOfficeAddrLabel: 'Employer / Office Address',
  openVerifCenterBtn: 'Open OTP & KYC Verification Center',

  addrTitle: 'Workplace & Full Address',
  fullAddressLabel: 'Full Site / Workplace Address *',
  stateLabel: 'State *',
  districtLabel: 'District *',
  blockLabel: 'Block / Taluka',
  panchayatLabel: 'Gram Panchayat / Ward',
  villageCityLabel: 'Village / Town / City *',
  pinCodeLabel: 'PIN Code',
  gpsLabel: 'Live GPS Coordinates',
  detectGpsBtn: 'Detect Live GPS',
  googleMapLabel: 'Google Map Location Link',
  openMapBtn: 'View on Google Map',
  photosLabel: 'Workplace Photos',
  uploadPhotoBtn: 'Upload Photo (JPG/PNG)',
  addPhotoUrlBtn: 'Add Photo URL',

  salaryTitle: 'Salary & Payment Details',
  dailyLabel: 'Daily Wage (₹) *',
  weeklyLabel: 'Weekly Pay (₹)',
  monthlyLabel: 'Monthly Salary (₹)',
  hourlyLabel: 'Hourly Rate (₹)',
  overtimeAvailLabel: 'Overtime Available',
  overtimeRateLabel: 'Overtime Rate / Pay',
  advanceAvailLabel: 'Advance Payment Available',
  advanceDetailsLabel: 'Advance Terms',
  paymentDateLabel: 'Payment Date / Cycle *',
  paymentModesLabel: 'Accepted Payment Modes *',
  modeUpi: 'UPI',
  modeBank: 'Bank Transfer',
  modeCash: 'Cash',

  statusFree: 'Free',
  statusPaid: 'Paid',
  statusNotAvailable: 'Not Available',

  facilitiesTitle: 'Accommodation & Workplace Facilities',
  facilitiesHint: 'Clearly mark whether each facility is Free, Paid, or Not Available:',
  facStay: 'Accommodation / Stay',
  facFood: 'Food / Meals',
  facWater: 'Clean Drinking Water',
  facElectricity: 'Electricity',
  facBathroom: 'Bathroom',
  facToilet: 'Toilet',
  facBedding: 'Bedding / Cot',
  facCharging: 'Mobile Charging',
  facMedical: 'Medical / First Care',
  paidNoteLabel: 'Paid Facility Charges Note',

  genderTitle: 'Separate Facilities for Women & Men',
  hiringPrefLabel: 'Who Can Apply',
  prefBoth: 'Both Women & Men',
  prefMen: 'Men Only',
  prefWomen: 'Women Only',
  menCountLabel: 'Men Vacancies',
  womenCountLabel: 'Women Vacancies',
  womenToiletLabel: 'Women Separate Toilet',
  womenBathroomLabel: 'Women Separate Bathroom',
  womenStayLabel: 'Women Separate Safe Stay',
  womenNightSafetyLabel: 'Women Night Safety & Transport',
  femaleSupervisorLabel: 'Female Supervisor Available',
  menToiletLabel: 'Men Separate Toilet',
  menBathroomLabel: 'Men Separate Bathroom',
  menStayLabel: 'Men Separate Stay',

  safetyTitle: 'Worker Safety & Emergency Readiness',
  riskLevelLabel: 'Workplace Risk Level *',
  riskLow: 'Low Risk',
  riskMedium: 'Medium Risk',
  riskHigh: 'High Risk',
  riskNotesLabel: 'Site Hazards & Safety Instructions *',
  safetyEquipLabel: 'Safety Equipment Provided on Site',
  safetyEquipListLabel: 'Safety Gear List (Helmet, Gloves, Boots, Belt...)',
  firstAidLabel: 'First Aid Kit Available on Site',
  emergencyContactNameLabel: 'Site Emergency Contact Person',
  emergencyContactPhoneLabel: 'Emergency Helpline / Contact Phone',
  accidentInsLabel: 'Accident Insurance Available',
  insuranceDetailsLabel: 'Insurance Policy / Coverage Details',
  safetyTrainingLabel: 'Pre-Work Safety Training Provided',
  safetyTrainingDetailsLabel: 'Safety Training Details',

  benefitsTitle: 'PF, ESIC & Labour Benefits',
  pfLabel: 'PF (Provident Fund)',
  esicLabel: 'ESIC Health Benefit',
  medicalBenLabel: 'Medical Facility',
  weeklyHolidayLabel: 'Weekly Holiday *',
  bonusLabel: 'Bonus / Incentive',
  paidLeaveLabel: 'Paid Leave',
  travelFareLabel: 'Travel Allowance / Fare',
  otherBenefitsLabel: 'Other Worker Benefits',

  legalDeclText:
    'I confirm all wages, workplace location, safety risk, insurance, and facility statuses (Free/Paid/Not Available) are truthful. Employer holds legal responsibility for site safety and timely wages.',
};

const HI_STRINGS: PostJobFormStrings = {
  formTitle: 'पूर्ण व प्रोफेशनल नौकरी पोस्ट करें',
  formSubtitle: 'मजदूरी, पूरा पता, GPS, रहने-खाने की स्थिति, सुरक्षा और अधिकार की स्पष्ट जानकारी।',
  editTitle: 'जॉब पोस्ट संपादित करें',
  requiredBadge: 'अनिवार्य',
  optionalBadge: 'वैकल्पिक',
  missingRequiredBanner: 'प्रकाशित करने से पहले * चिह्नित सभी अनिवार्य जानकारी भरें:',
  saveChangesBtn: 'बदलाव सहेजें',
  publishJobBtn: 'नौकरी प्रकाशित करें',
  savingBtn: 'Firebase में सहेजा जा रहा है...',
  savedCloudNote: 'जॉब Firebase में सुरक्षित हो गई और लाइव मैप पर दिख रही है।',
  savedLocalNote: 'जॉब लोकल में सहेजी गई और मैप पर दिख रही है (क्लाउड सिंक हेतु OTP सत्यापन करें)।',

  secBasic: 'काम की जानकारी',
  secVerification: 'सत्यापन',
  secAddress: 'कार्यस्थल व GPS',
  secSalary: 'वेतन व भुगतान',
  secFacilities: 'आवास व सुविधाएँ',
  secGender: 'महिला व पुरुष',
  secSafety: 'श्रमिक सुरक्षा',
  secBenefits: 'PF, ESIC व लाभ',

  jobTitleLabel: 'काम का नाम / शीर्षक *',
  professionLabel: 'काम की श्रेणी / ट्रेड *',
  workHoursLabel: 'काम के घंटे *',
  vacanciesLabel: 'कितने श्रमिक चाहिए *',
  startDateLabel: 'काम शुरू होने की तारीख',
  requiredSkillsLabel: 'जरूरी कौशल / अनुभव',
  descriptionLabel: 'काम का विवरण व निर्देश',
  interviewLabel: 'इंटरव्यू / जॉइनिंग जानकारी',
  markUrgentLabel: 'तुरंत भर्ती (Urgent) चिह्नित करें',

  verifTitle: 'नियोक्ता व कार्यस्थल सत्यापन स्थिति',
  otpVerifiedLabel: 'मोबाइल OTP सत्यापित',
  otpPendingLabel: 'मोबाइल OTP बाकी',
  identityVerifiedLabel: 'पहचान (KYC) सत्यापित',
  identityPendingLabel: 'पहचान असत्यापित',
  companyVerifiedLabel: 'कंपनी / नियोक्ता विवरण दर्ज',
  workplaceVerifiedLabel: 'कार्यस्थल पता व GPS जुड़ा',
  employerNameLabel: 'कंपनी / मालिक का नाम *',
  employerPhoneLabel: 'संपर्क मोबाइल नंबर *',
  employerIdLabel: 'पहचान / GST / ठेकेदार लाइसेंस',
  employerOfficeAddrLabel: 'कार्यालय / मालिक का पता',
  openVerifCenterBtn: 'मोबाइल OTP व KYC सत्यापन केंद्र खोलें',

  addrTitle: 'कार्यस्थल व पूरा पता',
  fullAddressLabel: 'काम का पूरा पता *',
  stateLabel: 'राज्य (State) *',
  districtLabel: 'जिला (District) *',
  blockLabel: 'ब्लॉक / तहसील',
  panchayatLabel: 'ग्राम पंचायत / वार्ड',
  villageCityLabel: 'गाँव / कस्बा / शहर *',
  pinCodeLabel: 'पिन कोड (PIN)',
  gpsLabel: 'लाइव GPS लोकेशन',
  detectGpsBtn: 'GPS लोकेशन पकड़ें',
  googleMapLabel: 'Google Map लिंक',
  openMapBtn: 'Google Map में देखें',
  photosLabel: 'कार्यस्थल की तस्वीरें',
  uploadPhotoBtn: 'फोटो अपलोड करें',
  addPhotoUrlBtn: 'फोटो लिंक जोड़ें',

  salaryTitle: 'वेतन व भुगतान व्यवस्था',
  dailyLabel: 'दैनिक मजदूरी (₹) *',
  weeklyLabel: 'साप्ताहिक वेतन (₹)',
  monthlyLabel: 'मासिक वेतन (₹)',
  hourlyLabel: 'प्रति घंटा दर (₹)',
  overtimeAvailLabel: 'ओवरटाइम उपलब्ध',
  overtimeRateLabel: 'ओवरटाइम दर',
  advanceAvailLabel: 'एडवांस भुगतान उपलब्ध',
  advanceDetailsLabel: 'एडवांस शर्तें',
  paymentDateLabel: 'भुगतान तारीख / चक्र *',
  paymentModesLabel: 'भुगतान माध्यम चुनें *',
  modeUpi: 'UPI',
  modeBank: 'बैंक खाता',
  modeCash: 'नकद (Cash)',

  statusFree: 'मुफ़्त (Free)',
  statusPaid: 'सशुल्क (Paid)',
  statusNotAvailable: 'उपलब्ध नहीं',

  facilitiesTitle: 'रहने, खाने व कार्यस्थल सुविधाएँ',
  facilitiesHint: 'प्रत्येक सुविधा स्पष्ट चुनें — मुफ़्त, सशुल्क (Paid) या उपलब्ध नहीं:',
  facStay: 'रहने की जगह',
  facFood: 'भोजन / खाना',
  facWater: 'स्वच्छ पीने का पानी',
  facElectricity: 'बिजली',
  facBathroom: 'बाथरूम',
  facToilet: 'शौचालय',
  facBedding: 'बिस्तर / चारपाई',
  facCharging: 'मोबाइल चार्जिंग',
  facMedical: 'मेडिकल सहायता',
  paidNoteLabel: 'सशुल्क (Paid) सुविधा का शुल्क विवरण',

  genderTitle: 'महिला और पुरुष श्रमिकों के लिए अलग सुविधाएँ',
  hiringPrefLabel: 'भर्ती श्रेणी',
  prefBoth: 'महिला और पुरुष दोनों',
  prefMen: 'केवल पुरुष',
  prefWomen: 'केवल महिला',
  menCountLabel: 'पुरुष पद संख्या',
  womenCountLabel: 'महिला पद संख्या',
  womenToiletLabel: 'महिला अलग शौचालय',
  womenBathroomLabel: 'महिला अलग बाथरूम',
  womenStayLabel: 'महिला अलग सुरक्षित आवास',
  womenNightSafetyLabel: 'महिला रात्रि सुरक्षा व वाहन',
  femaleSupervisorLabel: 'महिला सुपरवाइज़र उपलब्ध',
  menToiletLabel: 'पुरुष अलग शौचालय',
  menBathroomLabel: 'पुरुष अलग बाथरूम',
  menStayLabel: 'पुरुष अलग आवास',

  safetyTitle: 'श्रमिक सुरक्षा व आपातकालीन व्यवस्था',
  riskLevelLabel: 'कार्यस्थल जोखिम स्तर *',
  riskLow: 'कम जोखिम (Low)',
  riskMedium: 'मध्यम जोखिम (Medium)',
  riskHigh: 'उच्च जोखिम (High)',
  riskNotesLabel: 'संभावित खतरे व सुरक्षा निर्देश *',
  safetyEquipLabel: 'सुरक्षा उपकरण (PPE) उपलब्ध',
  safetyEquipListLabel: 'उपकरण सूची (हेलमेट, दस्ताने, जूते, बेल्ट...)',
  firstAidLabel: 'प्राथमिक चिकित्सा (First Aid Kit)',
  emergencyContactNameLabel: 'आपातकालीन संपर्क व्यक्ति नाम',
  emergencyContactPhoneLabel: 'आपातकालीन संपर्क नंबर',
  accidentInsLabel: 'दुर्घटना बीमा उपलब्ध',
  insuranceDetailsLabel: 'बीमा पॉलिसी विवरण',
  safetyTrainingLabel: 'सुरक्षा प्रशिक्षण (Safety Training)',
  safetyTrainingDetailsLabel: 'सुरक्षा प्रशिक्षण विवरण',

  benefitsTitle: 'PF, ESIC व श्रमिक लाभ',
  pfLabel: 'PF (भविष्य निधि)',
  esicLabel: 'ESIC स्वास्थ्य लाभ',
  medicalBenLabel: 'मेडिकल सुविधा',
  weeklyHolidayLabel: 'साप्ताहिक अवकाश *',
  bonusLabel: 'बोनस / प्रोत्साहन राशि',
  paidLeaveLabel: 'सवेतन अवकाश (Paid Leave)',
  travelFareLabel: 'यात्रा भत्ता / किराया',
  otherBenefitsLabel: 'अन्य श्रमिक लाभ',

  legalDeclText:
    'मैं प्रमाणित करता हूँ कि मजदूरी, पूरा पता, सुविधाएँ (Free/Paid/Not Available), जोखिम और बीमा संबंधी सभी जानकारियाँ सत्य हैं। कार्यस्थल सुरक्षा व समय पर वेतन भुगतान की कानूनी जिम्मेदारी नियोक्ता की है।',
};

const UR_PATCH: Partial<PostJobFormStrings> = {
  formTitle: 'مکمل ملازمت پوسٹ کریں',
  editTitle: 'ملازمت میں ترمیم کریں',
  requiredBadge: 'لازمی',
  optionalBadge: 'اختیاری',
  publishJobBtn: 'ملازمت شائع کریں',
  saveChangesBtn: 'تبدیلیاں محفوظ کریں',
  secBasic: 'کام کی تفصیل',
  secVerification: 'تصدیق',
  secAddress: 'پتہ اور GPS',
  secSalary: 'تنخواہ اور ادائیگی',
  secFacilities: 'رہائش اور سہولیات',
  secGender: 'خواتین اور مرد',
  secSafety: 'مزدور تحفظ',
  secBenefits: 'PF، ESIC اور فوائد',
  jobTitleLabel: 'کام کا نام *',
  employerNameLabel: 'کمپنی / مالک کا نام *',
  employerPhoneLabel: 'موبائل نمبر *',
  fullAddressLabel: 'مکمل پتہ *',
  stateLabel: 'ریاست *',
  districtLabel: 'ضلع *',
  villageCityLabel: 'گاؤں / شہر *',
  detectGpsBtn: 'GPS لوکیشن لیں',
  dailyLabel: 'یومیہ اجرت (₹) *',
  statusFree: 'مفت (Free)',
  statusPaid: 'معاوضہ (Paid)',
  statusNotAvailable: 'دستیاب نہیں',
  facStay: 'رہائش',
  facFood: 'کھانا',
  facWater: 'پینے کا صاف پانی',
  facElectricity: 'بجلی',
  facBathroom: 'باتھ روم',
  facToilet: 'ٹوائلٹ',
  facBedding: 'بستر',
  facCharging: 'موبائل چارجنگ',
  facMedical: 'طبی امداد',
};

const PATCHES: Partial<Record<Language, Partial<PostJobFormStrings>>> = {
  bn: {
    formTitle: 'সম্পূর্ণ চাকরির বিজ্ঞপ্তি পোস্ট করুন',
    editTitle: 'চাকরি সম্পাদনা করুন',
    requiredBadge: 'আবশ্যিক',
    optionalBadge: 'ঐচ্ছিক',
    publishJobBtn: 'চাকরি প্রকাশ করুন',
    saveChangesBtn: 'পরিবর্তন সংরক্ষণ করুন',
    secBasic: 'কাজের তথ্য',
    secVerification: 'যাচাইকরণ',
    secAddress: 'কর্মস্থল ও GPS',
    secSalary: 'বেতন ও পেমেন্ট',
    secFacilities: 'থাকা-খাওয়া ও সুবিধা',
    secGender: 'নারী ও পুরুষ',
    secSafety: 'কর্মী সুরক্ষা',
    secBenefits: 'PF, ESIC ও সুবিধা',
    jobTitleLabel: 'কাজের নাম / পদ *',
    employerNameLabel: 'কোম্পানি / মালিকের নাম *',
    employerPhoneLabel: 'মোবাইল নম্বর *',
    fullAddressLabel: 'সম্পূর্ণ ঠিকানা *',
    stateLabel: 'রাজ্য *',
    districtLabel: 'জেলা *',
    blockLabel: 'ব্লক',
    panchayatLabel: 'পঞ্চায়েত',
    villageCityLabel: 'গ্রাম / শহর *',
    pinCodeLabel: 'পিন কোড',
    detectGpsBtn: 'GPS লোকেশন নিন',
    dailyLabel: 'দৈনিক মজুরি (₹) *',
    weeklyLabel: 'সাপ্তাহিক বেতন (₹)',
    monthlyLabel: 'মাসিক বেতন (₹)',
    hourlyLabel: 'ঘণ্টা প্রতি হার (₹)',
    statusFree: 'বিনামূল্যে',
    statusPaid: 'সশুল্ক (Paid)',
    statusNotAvailable: 'উপলব্ধ নয়',
    facStay: 'থাকার ব্যবস্থা',
    facFood: 'খাবার',
    facWater: 'বিশুদ্ধ জল',
    facElectricity: 'বিদ্যুৎ',
    facBathroom: 'বাথরুম',
    facToilet: 'টয়লেট',
    facBedding: 'বিছানা',
    facCharging: 'মোবাইল চার্জিং',
    facMedical: 'চিকিৎসা',
    riskLow: 'কম ঝুঁকি',
    riskMedium: 'মাঝারি ঝুঁকি',
    riskHigh: 'উচ্চ ঝুঁকি',
  },
  mr: {
    formTitle: 'संपूर्ण नोकरीची जाहिरात पोस्ट करा',
    editTitle: 'नोकरी संपादित करा',
    requiredBadge: 'आवश्यक',
    optionalBadge: 'ऐच्छिक',
    publishJobBtn: 'नोकरी प्रकाशित करा',
    saveChangesBtn: 'बदल जतन करा',
    secBasic: 'कामाची माहिती',
    secVerification: 'पडताळणी',
    secAddress: 'कामाचा पत्ता व GPS',
    secSalary: 'पगार व पेमेंट',
    secFacilities: 'राहणे व सुविधा',
    secGender: 'महिला व पुरुष',
    secSafety: 'कामगार सुरक्षा',
    secBenefits: 'PF, ESIC व लाभ',
    jobTitleLabel: 'कामाचे नाव *',
    employerNameLabel: 'कंपनी / मालकाचे नाव *',
    employerPhoneLabel: 'मोबाईल नंबर *',
    fullAddressLabel: 'पूर्ण पत्ता *',
    stateLabel: 'राज्य *',
    districtLabel: 'जिल्हा *',
    blockLabel: 'तालुका / ब्लॉक',
    panchayatLabel: 'ग्रामपंचायत',
    villageCityLabel: 'गाव / शहर *',
    pinCodeLabel: 'पिन कोड',
    detectGpsBtn: 'GPS लोकेशन घ्या',
    dailyLabel: 'दैनिक मजुरी (₹) *',
    weeklyLabel: 'साप्ताहिक पगार (₹)',
    monthlyLabel: 'मासिक पगार (₹)',
    hourlyLabel: 'प्रति तास दर (₹)',
    statusFree: 'मोफत (Free)',
    statusPaid: 'सशुल्क (Paid)',
    statusNotAvailable: 'उपलब्ध नाही',
    facStay: 'राहण्याची सोय',
    facFood: 'जेवण',
    facWater: 'स्वच्छ पाणी',
    facElectricity: 'वीज',
    facBathroom: 'बाथरूम',
    facToilet: 'शौचालय',
    facBedding: 'अंथरूण',
    facCharging: 'मोबाईल चार्जिंग',
    facMedical: 'वैद्यकीय मदत',
    riskLow: 'कमी धोका',
    riskMedium: 'मध्यम धोका',
    riskHigh: 'जास्त धोका',
  },
  gu: {
    formTitle: 'સંપૂર્ણ નોકરીની જાહેરાત પોસ્ટ કરો',
    editTitle: 'નોકરી સુધારો',
    requiredBadge: 'ફરજિયાત',
    optionalBadge: 'વૈકલ્પિક',
    publishJobBtn: 'નોકરી પ્રકાશિત કરો',
    saveChangesBtn: 'ફેરફાર સાચવો',
    secBasic: 'કામની માહિતી',
    secVerification: 'ચકાસણી',
    secAddress: 'સ્થળ અને GPS',
    secSalary: 'પગાર અને ચુકવણી',
    secFacilities: 'રહેવા-જમવાની સુવિધા',
    secGender: 'મહિલા અને પુરુષ',
    secSafety: 'કામદાર સુરક્ષા',
    secBenefits: 'PF, ESIC અને લાભ',
    jobTitleLabel: 'કામનું નામ *',
    employerNameLabel: 'કંપની / માલિકનું નામ *',
    employerPhoneLabel: 'મોબાઈલ નંબર *',
    fullAddressLabel: 'પૂરું સરનામું *',
    stateLabel: 'રાજ્ય *',
    districtLabel: 'જિલ્લો *',
    blockLabel: 'તાલુકો / બ્લોક',
    panchayatLabel: 'પંચાયત',
    villageCityLabel: 'ગામ / શહેર *',
    pinCodeLabel: 'પિન કોડ',
    detectGpsBtn: 'GPS લોકેશન મેળવો',
    dailyLabel: 'દૈનિક વેતન (₹) *',
    weeklyLabel: 'સાપ્તાહિક પગાર (₹)',
    monthlyLabel: 'માસિક પગાર (₹)',
    hourlyLabel: 'કલાક દીઠ દર (₹)',
    statusFree: 'મફત (Free)',
    statusPaid: 'ચૂકવણીપાત્ર (Paid)',
    statusNotAvailable: 'ઉપલબ્ધ નથી',
    facStay: 'રહેવાની સગવડ',
    facFood: 'જમવાનું',
    facWater: 'શુદ્ધ પાણી',
    facElectricity: 'વીજળી',
    facBathroom: 'બાથરૂમ',
    facToilet: 'શૌચાલય',
    facBedding: 'પથારી',
    facCharging: 'મોબાઈલ ચાર્જિંગ',
    facMedical: 'મેડિકલ',
    riskLow: 'ઓછું જોખમ',
    riskMedium: 'મધ્યમ જોખમ',
    riskHigh: 'વધુ જોખમ',
  },
  ta: {
    formTitle: 'முழுமையான வேலை வாய்ப்பை பதிவிடவும்',
    editTitle: 'வேலை பதிவை திருத்து',
    requiredBadge: 'கட்டாயம்',
    optionalBadge: 'விருப்பம்',
    publishJobBtn: 'வேலையை வெளியிடவும்',
    saveChangesBtn: 'மாற்றங்களை சேமி',
    secBasic: 'வேலை விவரம்',
    secVerification: 'சரிபார்ப்பு',
    secAddress: 'முகவரி & GPS',
    secSalary: 'சம்பளம் & கட்டணம்',
    secFacilities: 'தங்குமிடம் & வசதி',
    secGender: 'பெண் & ஆண் வசதி',
    secSafety: 'தொழிலாளர் பாதுகாப்பு',
    secBenefits: 'PF, ESIC & சலுகை',
    jobTitleLabel: 'வேலையின் பெயர் *',
    employerNameLabel: 'நிறுவனம் / உரிமையாளர் பெயர் *',
    employerPhoneLabel: 'மொபைல் எண் *',
    fullAddressLabel: 'முழு முகவரி *',
    stateLabel: 'மாநிலம் *',
    districtLabel: 'மாவட்டம் *',
    villageCityLabel: 'கிராமம் / நகரம் *',
    detectGpsBtn: 'GPS இருப்பிடம் பெறு',
    dailyLabel: 'தினக்கூலி (₹) *',
    statusFree: 'இலவசம் (Free)',
    statusPaid: 'கட்டணம் (Paid)',
    statusNotAvailable: 'இல்லை',
    facStay: 'தங்குமிடம்',
    facFood: 'உணவு',
    facWater: 'குடிநீர்',
    facElectricity: 'மின்சாரம்',
    facBathroom: 'குளியலறை',
    facToilet: 'கழிவறை',
    facBedding: 'படுக்கை',
    facCharging: 'மொபைல் சார்ஜ்',
    facMedical: 'மருத்துவம்',
    riskLow: 'குறைந்த ஆபத்து',
    riskMedium: 'நடுத்தர ஆபத்து',
    riskHigh: 'அதிக ஆபத்து',
  },
  te: {
    formTitle: 'పూర్తి ఉద్యోగ ప్రకటనను పోస్ట్ చేయండి',
    editTitle: 'ఉద్యోగ వివరాలు సవరించండి',
    requiredBadge: 'తప్పనిసరి',
    optionalBadge: 'ఐచ్ఛికం',
    publishJobBtn: 'ఉద్యోగాన్ని ప్రచురించండి',
    saveChangesBtn: 'మార్పులు సేవ్ చేయండి',
    secBasic: 'పని వివరాలు',
    secVerification: 'ధృవీకరణ',
    secAddress: 'చిరునామా & GPS',
    secSalary: 'జీతం & చెల్లింపు',
    secFacilities: 'వసతి & సదుపాయాలు',
    secGender: 'మహిళ & పురుష',
    secSafety: 'కార్మిక భద్రత',
    secBenefits: 'PF, ESIC & ప్రయోజనాలు',
    jobTitleLabel: 'పని పేరు *',
    employerNameLabel: 'కంపెనీ / యజమాని పేరు *',
    employerPhoneLabel: 'మొబైల్ నంబర్ *',
    fullAddressLabel: 'పూర్తి చిరునామా *',
    stateLabel: 'రాష్ట్రం *',
    districtLabel: 'జిల్లా *',
    villageCityLabel: 'గ్రామం / నగరం *',
    detectGpsBtn: 'GPS లొకేషన్ తీసుకోండి',
    dailyLabel: 'రోజువారీ వేతనం (₹) *',
    statusFree: 'ఉచితం (Free)',
    statusPaid: 'చెల్లింపు (Paid)',
    statusNotAvailable: 'అందుబాటులో లేదు',
    facStay: 'వసతి',
    facFood: 'భోజనం',
    facWater: 'తాగునీరు',
    facElectricity: 'విద్యుత్',
    facBathroom: 'బాత్రూమ్',
    facToilet: 'టాయిలెట్',
    facBedding: 'పడక',
    facCharging: 'మొబైల్ ఛార్జింగ్',
    facMedical: 'వైద్యం',
    riskLow: 'తక్కువ ప్రమాదం',
    riskMedium: 'మధ్యస్థ ప్రమాదం',
    riskHigh: 'అధిక ప్రమాదం',
  },
  kn: {
    formTitle: 'ಸಂಪೂರ್ಣ ಉದ್ಯೋಗ ಜಾಹೀರಾತು ಪೋಸ್ಟ್ ಮಾಡಿ',
    editTitle: 'ಉದ್ಯೋಗ ಮಾಹಿತಿ ತಿದ್ದುಪಡಿ',
    requiredBadge: 'ಕಡ್ಡಾಯ',
    optionalBadge: 'ಐಚ್ಛಿಕ',
    publishJobBtn: 'ಉದ್ಯೋಗ ಪ್ರಕಟಿಸಿ',
    saveChangesBtn: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ',
    secBasic: 'ಕೆಲಸದ ವಿವರ',
    secVerification: 'ಪರಿಶೀಲನೆ',
    secAddress: 'ವಿಳಾಸ ಮತ್ತು GPS',
    secSalary: 'ವೇತನ ಮತ್ತು ಪಾವತಿ',
    secFacilities: 'ವಸತಿ ಮತ್ತು ಸೌಲಭ್ಯ',
    secGender: 'ಮಹಿಳೆ ಮತ್ತು ಪುರುಷ',
    secSafety: 'ಕಾರ್ಮಿಕ ಸುರಕ್ಷತೆ',
    secBenefits: 'PF, ESIC ಮತ್ತು ಲಾಭ',
    jobTitleLabel: 'ಕೆಲಸದ ಹೆಸರು *',
    employerNameLabel: 'ಕಂಪನಿ / ಮಾಲೀಕರ ಹೆಸರು *',
    employerPhoneLabel: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *',
    fullAddressLabel: 'ಪೂರ್ಣ ವಿಳಾಸ *',
    stateLabel: 'ರಾಜ್ಯ *',
    districtLabel: 'ಜಿಲ್ಲೆ *',
    villageCityLabel: 'ಗ್ರಾಮ / ನಗರ *',
    detectGpsBtn: 'GPS ಸ್ಥಳ ಪಡೆಯಿರಿ',
    dailyLabel: 'ದಿನಗೂಲಿ (₹) *',
    statusFree: 'ಉಚಿತ (Free)',
    statusPaid: 'ಪಾವತಿ (Paid)',
    statusNotAvailable: 'ಲಭ್ಯವಿಲ್ಲ',
    facStay: 'ವಸತಿ',
    facFood: 'ಊಟ',
    facWater: 'ಕುಡಿಯುವ ನೀರು',
    facElectricity: 'ವಿದ್ಯುತ್',
    facBathroom: 'ಸ್ನಾನಗೃಹ',
    facToilet: 'ಶೌಚಾಲಯ',
    facBedding: 'ಹಾಸಿಗೆ',
    facCharging: 'ಮೊಬೈಲ್ ಚಾರ್ಜಿಂಗ್',
    facMedical: 'ವೈದ್ಯಕೀಯ',
    riskLow: 'ಕಡಿಮೆ ಅಪಾಯ',
    riskMedium: 'ಮಧ್ಯಮ ಅಪಾಯ',
    riskHigh: 'ಹೆಚ್ಚು ಅಪಾಯ',
  },
  ml: {
    formTitle: 'പൂർണ്ണമായ ജോലി ഒഴിവ് പോസ്റ്റ് ചെയ്യുക',
    editTitle: 'ജോലി വിവരങ്ങൾ തിരുത്തുക',
    requiredBadge: 'നിർബന്ധം',
    optionalBadge: 'ഐച്ഛികം',
    publishJobBtn: 'ജോലി പ്രസിദ്ധീകരിക്കുക',
    saveChangesBtn: 'മാറ്റങ്ങൾ സേവ് ചെയ്യുക',
    secBasic: 'ജോലി വിവരം',
    secVerification: 'പരിശോധന',
    secAddress: 'വിലാസവും GPS ഉം',
    secSalary: 'ശമ്പളവും പേയ്‌മെന്റും',
    secFacilities: 'താമസവും സൗകര്യവും',
    secGender: 'സ്ത്രീ & പുരുഷ',
    secSafety: 'തൊഴിലാളി സുരക്ഷ',
    secBenefits: 'PF, ESIC & ആനുകൂല്യം',
    jobTitleLabel: 'ജോലിയുടെ പേര് *',
    employerNameLabel: 'കമ്പനി / ഉടമയുടെ പേര് *',
    employerPhoneLabel: 'മൊബൈൽ നമ്പർ *',
    fullAddressLabel: 'പൂർണ്ണ വിലാസം *',
    stateLabel: 'സംസ്ഥാനം *',
    districtLabel: 'ജില്ല *',
    villageCityLabel: 'ഗ്രാമം / നഗരം *',
    detectGpsBtn: 'GPS ലൊക്കേഷൻ എടുക്കുക',
    dailyLabel: 'ദിവസക്കൂലി (₹) *',
    statusFree: 'സൗജന്യം (Free)',
    statusPaid: 'പണമടച്ചത് (Paid)',
    statusNotAvailable: 'ലഭ്യമല്ല',
    facStay: 'താമസം',
    facFood: 'ഭക്ഷണം',
    facWater: 'കുടിവെള്ളം',
    facElectricity: 'വൈദ്യുതി',
    facBathroom: 'ബാത്ത്റൂം',
    facToilet: 'ടോയ്‌ലറ്റ്',
    facBedding: 'കിടക്ക',
    facCharging: 'മൊബൈൽ ചാർജിംഗ്',
    facMedical: 'മെഡിക്കൽ',
  },
  pa: {
    formTitle: 'ਪੂਰੀ ਨੌਕਰੀ ਦੀ ਪੋਸਟ ਪਾਓ',
    editTitle: 'ਨੌਕਰੀ ਅੱਪਡੇਟ ਕਰੋ',
    requiredBadge: 'ਲਾਜ਼ਮੀ',
    optionalBadge: 'ਵਿਕਲਪਿਕ',
    publishJobBtn: 'ਨੌਕਰੀ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰੋ',
    saveChangesBtn: 'ਬਦਲਾਅ ਸੰਭਾਲੋ',
    secBasic: 'ਕੰਮ ਦੀ ਜਾਣਕਾਰੀ',
    secVerification: 'ਤਸਦੀਕ',
    secAddress: 'ਪਤਾ ਅਤੇ GPS',
    secSalary: 'ਤਨਖ਼ਾਹ ਅਤੇ ਭੁਗਤਾਨ',
    secFacilities: 'ਰਹਿਣਾ-ਖਾਣਾ ਸਹੂਲਤਾਂ',
    secGender: 'ਔਰਤਾਂ ਅਤੇ ਮਰਦ',
    secSafety: 'ਮਜ਼ਦੂਰ ਸੁਰੱਖਿਆ',
    secBenefits: 'PF, ESIC ਅਤੇ ਲਾਭ',
    jobTitleLabel: 'ਕੰਮ ਦਾ ਨਾਮ *',
    employerNameLabel: 'ਕੰਪਨੀ / ਮਾਲਕ ਦਾ ਨਾਮ *',
    employerPhoneLabel: 'ਮੋਬਾਈਲ ਨੰਬਰ *',
    fullAddressLabel: 'ਪੂਰਾ ਪਤਾ *',
    stateLabel: 'ਰਾਜ *',
    districtLabel: 'ਜ਼ਿਲ੍ਹਾ *',
    villageCityLabel: 'ਪਿੰਡ / ਸ਼ਹਿਰ *',
    detectGpsBtn: 'GPS ਲੋਕੇਸ਼ਨ ਲਓ',
    dailyLabel: 'ਦਿਹਾੜੀ (₹) *',
    statusFree: 'ਮੁਫ਼ਤ (Free)',
    statusPaid: 'ਪੈਸੇ ਵਾਲੀ (Paid)',
    statusNotAvailable: 'ਉਪਲਬਧ ਨਹੀਂ',
    facStay: 'ਰਹਿਣ ਦੀ ਥਾਂ',
    facFood: 'ਖਾਣਾ',
    facWater: 'ਸਾਫ਼ ਪਾਣੀ',
    facElectricity: 'ਬਿਜਲੀ',
    facBathroom: 'ਬਾਥਰੂਮ',
    facToilet: 'ਟਾਇਲਟ',
    facBedding: 'ਬਿਸਤਰਾ',
    facCharging: 'ਮੋਬਾਈਲ ਚਾਰਜਿੰਗ',
    facMedical: 'ਮੈਡੀਕਲ',
  },
  or: {
    formTitle: 'ସମ୍ପୂର୍ଣ୍ଣ ଚାକିରି ପୋଷ୍ଟ କରନ୍ତୁ',
    requiredBadge: 'ଆବଶ୍ୟକ',
    optionalBadge: 'ଇଚ୍ଛାଧୀନ',
    publishJobBtn: 'ଚାକିରି ପ୍ରକାଶ କରନ୍ତୁ',
    secBasic: 'କାମର ସୂଚନା',
    secAddress: 'ଠିକଣା ଓ GPS',
    secSalary: 'ଦରମା ଓ ଦେୟ',
    secFacilities: 'ରହିବା ଓ ଖାଇବା',
    secSafety: 'ଶ୍ରମିକ ସୁରକ୍ଷା',
    statusFree: 'ମାଗଣା (Free)',
    statusPaid: 'ଶୁଳ୍କଯୁକ୍ତ (Paid)',
    statusNotAvailable: 'ଉପଲବ୍ଧ ନାହିଁ',
    jobTitleLabel: 'କାମର ନାମ *',
    employerNameLabel: 'କମ୍ପାନୀ / ମାଲିକଙ୍କ ନାମ *',
    dailyLabel: 'ଦୈନିକ ମଜୁରୀ (₹) *',
  },
  as: {
    formTitle: 'সম্পূৰ্ণ চাকৰিৰ বিজ্ঞাপন পোষ্ট কৰক',
    requiredBadge: 'প্ৰয়োজনীয়',
    optionalBadge: 'বৈকল্পিক',
    publishJobBtn: 'চাকৰি প্ৰকাশ কৰক',
    secBasic: 'কামৰ তথ্য',
    secAddress: 'ঠিকনা আৰু GPS',
    secSalary: 'দৰমহা আৰু পৰিশোধ',
    secFacilities: 'থকা-খোৱা সুবিধা',
    secSafety: 'শ্ৰমিক সুৰক্ষা',
    statusFree: 'বিনামূলীয়া',
    statusPaid: 'মাচুলযুক্ত (Paid)',
    statusNotAvailable: 'উপলব্ধ নহয়',
    jobTitleLabel: 'কামৰ নাম *',
    employerNameLabel: 'কোম্পানী / মালিকৰ নাম *',
    dailyLabel: 'দৈনিক মজুৰি (₹) *',
  },
  ur: UR_PATCH,
  // Devanagari-script Scheduled Indian Languages share rich regional terms + Devanagari clarity
  mai: {
    ...HI_STRINGS,
    formTitle: 'पूर्ण काजक सूचना पोस्ट करू',
    publishJobBtn: 'काज प्रकाशित करू',
    jobTitleLabel: 'काजक नाम *',
    dailyLabel: 'दैनिक मजूरी (₹) *',
  },
  ne: {
    ...HI_STRINGS,
    formTitle: 'पूर्ण काम र रोजगारी पोस्ट गर्नुहोस्',
    publishJobBtn: 'रोजगारी प्रकाशित गर्नुहोस्',
    jobTitleLabel: 'कामको नाम *',
    employerNameLabel: 'कम्पनी / मालिकको नाम *',
    fullAddressLabel: 'पूरा ठेगाना *',
    dailyLabel: 'दैनिक ज्याला (₹) *',
  },
  kok: {
    ...HI_STRINGS,
    formTitle: 'पूर्ण कामाची जाहिरात पोस्ट करा',
    publishJobBtn: 'काम प्रसिद्ध करा',
    jobTitleLabel: 'कामाचे नांव *',
    dailyLabel: 'दैनिक मजुरी (₹) *',
  },
  doi: {
    ...HI_STRINGS,
    formTitle: 'पूरा कम्म पोस्ट करो',
    publishJobBtn: 'नौकरी प्रकाशित करो',
  },
  brx: {
    ...HI_STRINGS,
    formTitle: 'आबुं हाबा पोस्ट खालाम',
    publishJobBtn: 'हाबा फोसाव',
  },
  sa: {
    ...HI_STRINGS,
    formTitle: 'संपूर्णं कार्यं योजयतु',
    publishJobBtn: 'कार्यं प्रकाशयतु',
    requiredBadge: 'आवश्यकम्',
    optionalBadge: 'ऐच्छिकम्',
  },
  mni: {
    formTitle: 'ꯃꯄꯨꯡ ꯐꯥꯕ ꯊꯕꯛꯀꯤ ꯏ-ꯄꯥꯎ ꯊꯥꯒꯠꯄꯤꯌꯨ',
    publishJobBtn: 'ꯊꯕꯛ ꯐꯣꯡꯕ',
    statusFree: 'ꯂꯦꯝꯅ (Free)',
    statusPaid: 'ꯃꯃꯜ ꯄꯤꯕ (Paid)',
    statusNotAvailable: 'ꯐꯪꯗꯦ',
  },
  sat: {
    formTitle: 'ᱯᱩᱨᱟᱹ ᱠᱟᱹᱢᱤ ᱯᱚᱥᱴ ᱢᱮ',
    publishJobBtn: 'ᱠᱟᱹᱢᱤ ᱩᱪᱷᱟᱹᱱ ᱢᱮ',
    statusFree: 'ᱯᱷᱨᱤ (Free)',
    statusPaid: 'ᱴᱟᱠᱟ ᱛᱮ (Paid)',
    statusNotAvailable: 'ᱵᱟᱹᱱᱩᱜᱼᱟ',
  },
  ks: {
    ...UR_PATCH,
    formTitle: 'مکمل کامہٕ پوسٹ کٔرِو',
  },
  sd: {
    ...UR_PATCH,
    formTitle: 'مڪمل نوڪري پوسٽ ڪريو',
    publishJobBtn: 'نوڪري شايع ڪريو',
  },
};

export function getPostJobStrings(lang: Language): PostJobFormStrings {
  if (lang === 'hi') return HI_STRINGS;
  if (lang === 'en') return EN_STRINGS;
  const patch = PATCHES[lang];
  if (!patch) return EN_STRINGS;
  return { ...EN_STRINGS, ...patch };
}
