import { Language } from '../types';

export interface WorkshopTranslationBundle {
  navLabel: string;
  sectionBadge: string;
  sectionTitle: string;
  sectionSubtitle: string;
  registerBtn: string;
  viewAllBtn: string;
  viewMapBtn: string;
  listTab: string;
  mapTab: string;
  myWorkshopsTab: string;
  allCategories: string;
  openOnlyFilter: string;
  hiringOnlyFilter: string;
  searchPlaceholder: string;
  availableArtisansLabel: string;
  openVacanciesLabel: string;
  openNowLabel: string;
  closedLabel: string;
  verifiedOwnerBadge: string;
  ownerBadge: string;
  regularUserNotice: string;
  ownerOnlyHint: string;
  callWorkshop: string;
  getDirections: string;
  viewProfile: string;
  editWorkshop: string;
  deleteWorkshop: string;
  confirmDeleteText: string;
  reportWorkshop: string;
  chatOwner: string;
  servicesLabel: string;
  artisanSkillsLabel: string;
  timingsLabel: string;
  ownerNameLabel: string;
  locationGpsLabel: string;
  useMyGpsBtn: string;
  gpsCapturedMsg: string;
  uploadPhotoBtn: string;
  noWorkshopsFound: string;
  quotaBannerText: string;
  catMechanic: string;
  catElectrician: string;
  catWelder: string;
  catCarpenter: string;
  catPlumber: string;
  catTractor: string;
}

const EN_WORKSHOP: WorkshopTranslationBundle = {
  navLabel: 'Workshops',
  sectionBadge: 'Verified Local Workshops & Repair Hubs',
  sectionTitle: 'Workshops & Service Centers Nearby',
  sectionSubtitle:
    'Find trusted mechanic, electrical, carpentry, plumbing & tractor workshops or register your own shop.',
  registerBtn: '+ Add Workshop',
  viewAllBtn: 'View All Workshops',
  viewMapBtn: 'Workshop Map',
  listTab: 'Workshop List',
  mapTab: 'Google Map',
  myWorkshopsTab: 'My Workshops',
  allCategories: 'All Categories',
  openOnlyFilter: 'Open Now',
  hiringOnlyFilter: 'Jobs / Hiring',
  searchPlaceholder: 'Search workshop name, area, artisan skill or service...',
  availableArtisansLabel: 'Artisans Available',
  openVacanciesLabel: 'Jobs Open',
  openNowLabel: 'Open Now',
  closedLabel: 'Closed',
  verifiedOwnerBadge: 'Verified Workshop',
  ownerBadge: 'Owner Access',
  regularUserNotice:
    'Customer / Worker View: Search nearby workshops, view artisans & contact owners.',
  ownerOnlyHint: 'Only the registered owner can edit or delete this workshop.',
  callWorkshop: 'Call Workshop',
  getDirections: 'Google Maps Directions',
  viewProfile: 'View Profile & Contact',
  editWorkshop: 'Edit Workshop',
  deleteWorkshop: 'Delete',
  confirmDeleteText: 'Delete this workshop permanently?',
  reportWorkshop: 'Report Issue',
  chatOwner: 'Chat with Owner',
  servicesLabel: 'Services Offered',
  artisanSkillsLabel: 'Available Artisans & Skills',
  timingsLabel: 'Working Hours',
  ownerNameLabel: 'Workshop Owner',
  locationGpsLabel: 'Shop GPS Coordinates',
  useMyGpsBtn: 'Capture My GPS',
  gpsCapturedMsg: 'Live GPS locked!',
  uploadPhotoBtn: 'Upload Shop Photo',
  noWorkshopsFound: 'No matching workshops found in this radius.',
  quotaBannerText:
    'Live interactive map quota exceeded — showing directions links & list view.',
  catMechanic: 'Auto / Vehicle Mechanic',
  catElectrician: 'Electrical & Motor Repair',
  catWelder: 'Welder & Fabrication',
  catCarpenter: 'Carpenter & Furniture',
  catPlumber: 'Plumber & Sanitary',
  catTractor: 'Tractor & Farm Machinery',
};

const HI_WORKSHOP: WorkshopTranslationBundle = {
  navLabel: 'वर्कशॉप',
  sectionBadge: 'सत्यापित स्थानीय वर्कशॉप व सर्विस सेंटर',
  sectionTitle: 'आसपास की वर्कशॉप और कारीगर केंद्र',
  sectionSubtitle:
    'मैकेनिक, इलेक्ट्रीशियन, वेल्डर, बढ़ई, प्लंबर व ट्रैक्टर वर्कशॉप खोजें या अपनी दुकान जोड़ें।',
  registerBtn: '+ वर्कशॉप जोड़ें',
  viewAllBtn: 'सभी वर्कशॉप देखें',
  viewMapBtn: 'वर्कशॉप मैप',
  listTab: 'वर्कशॉप सूची',
  mapTab: 'गूगल मैप',
  myWorkshopsTab: 'मेरी वर्कशॉप',
  allCategories: 'सभी श्रेणियां',
  openOnlyFilter: 'अभी खुली',
  hiringOnlyFilter: 'नौकरी खाली',
  searchPlaceholder: 'दुकान का नाम, पता, कारीगर या काम खोजें...',
  availableArtisansLabel: 'उपलब्ध कारीगर',
  openVacanciesLabel: 'रिक्त पद',
  openNowLabel: 'अभी खुला है',
  closedLabel: 'बंद है',
  verifiedOwnerBadge: 'सत्यापित वर्कशॉप',
  ownerBadge: 'मालिक नियंत्रण',
  regularUserNotice:
    'उपयोगकर्ता मोड: आप नजदीकी वर्कशॉप खोज सकते हैं, कारीगर देख सकते हैं व संपर्क कर सकते हैं।',
  ownerOnlyHint: 'इस वर्कशॉप में बदलाव या हटाने का अधिकार केवल मालिक के पास है।',
  callWorkshop: 'कॉल करें',
  getDirections: 'Google Maps रास्ता',
  viewProfile: 'प्रोफाइल व संपर्क',
  editWorkshop: 'संपादित करें',
  deleteWorkshop: 'हटाएं',
  confirmDeleteText: 'क्या आप यह वर्कशॉप हटाना चाहते हैं?',
  reportWorkshop: 'रिपोर्ट करें',
  chatOwner: 'मालिक से चैट',
  servicesLabel: 'दी जाने वाली सेवाएं',
  artisanSkillsLabel: 'उपलब्ध कारीगर व कौशल',
  timingsLabel: 'खुलने का समय',
  ownerNameLabel: 'वर्कशॉप मालिक',
  locationGpsLabel: 'दुकान की GPS लोकेशन',
  useMyGpsBtn: 'मेरी लाइव GPS लें',
  gpsCapturedMsg: 'लाइव GPS लॉक हो गई!',
  uploadPhotoBtn: 'दुकान की फोटो अपलोड करें',
  noWorkshopsFound: 'इस दूरी में कोई वर्कशॉप नहीं मिली।',
  quotaBannerText:
    'गूगल मैप कोटा समाप्त हो गया है — डायरेक्शन लिंक और सूची दृश्य सक्रिय है।',
  catMechanic: 'ऑटो / वाहन मैकेनिक',
  catElectrician: 'इलेक्ट्रीशियन / मोटर रिपेयर',
  catWelder: 'वेल्डिंग / फैब्रिकेशन',
  catCarpenter: 'बढ़ई / फर्नीचर',
  catPlumber: 'प्लंबर / सेनेटरी',
  catTractor: 'ट्रैक्टर व कृषि मशीनरी',
};

const mk = (overrides: Partial<WorkshopTranslationBundle>): WorkshopTranslationBundle => ({
  ...EN_WORKSHOP,
  ...overrides,
});

export const WORKSHOP_TRANSLATIONS: Record<Language, WorkshopTranslationBundle> = {
  en: EN_WORKSHOP,
  hi: HI_WORKSHOP,
  as: mk({
    navLabel: 'ৱৰ্কশ্বপ',
    sectionTitle: 'ওচৰৰ ৱৰ্কশ্বপ আৰু কাৰিকৰ',
    registerBtn: '+ ৱৰ্কশ্বপ যোগ কৰক',
    viewAllBtn: 'সকলো ৱৰ্কশ্বপ চাওক',
    viewMapBtn: 'ৱৰ্কশ্বপ মেপ',
    listTab: 'ৱৰ্কশ্বপ তালিকা',
    mapTab: 'গুগল মেপ',
    myWorkshopsTab: 'মোৰ ৱৰ্কশ্বপ',
    availableArtisansLabel: 'উপলব্ধ কাৰিকৰ',
    openNowLabel: 'এতিয়া খোলা',
    closedLabel: 'বন্ধ',
    callWorkshop: 'কল কৰক',
    getDirections: 'Google Maps পথ',
    viewProfile: 'প্ৰ’ফাইল ও যোগাযোগ',
  }),
  bn: mk({
    navLabel: 'ওয়ার্কশপ',
    sectionTitle: 'কাছাকাছি ওয়ার্কশপ ও মেরামত কেন্দ্র',
    sectionSubtitle: 'কাছাকাছি মেকানিক, ইলেকট্রিশিয়ান, কাঠমিস্ত্রি ওয়ার্কশপ খুঁজুন বা নিজের দোকান যোগ করুন।',
    registerBtn: '+ ওয়ার্কশপ যোগ করুন',
    viewAllBtn: 'সব ওয়ার্কশপ দেখুন',
    viewMapBtn: 'ওয়ার্কশপ ম্যাপ',
    listTab: 'ওয়ার্কশপ তালিকা',
    mapTab: 'গুগল ম্যাপ',
    myWorkshopsTab: 'আমার ওয়ার্কশপ',
    availableArtisansLabel: 'উপলব্ধ কারিগর',
    openNowLabel: 'এখন খোলা',
    closedLabel: 'বন্ধ',
    callWorkshop: 'কল করুন',
    getDirections: 'Google Maps দিকনির্দেশ',
    viewProfile: 'প্রোফাইল ও যোগাযোগ',
  }),
  brx: mk({
    navLabel: 'वर्कशप',
    sectionTitle: 'खाथिनि वर्कशप आरो कारिगर',
    registerBtn: '+ वर्कशप दाजाब',
    viewAllBtn: 'गासै वर्कशप नाय',
    viewMapBtn: 'वर्कशप मेप',
    availableArtisansLabel: 'दंनाय कारिगर',
    callWorkshop: 'कल खालाम',
    viewProfile: 'प्रोफाइल आरो फोनांजाब',
  }),
  doi: mk({
    navLabel: 'वर्कशॉप',
    sectionTitle: 'नेड़े दियां वर्कशॉप ते कारीगर',
    registerBtn: '+ वर्कशॉप जोड़ो',
    viewAllBtn: 'सब वर्कशॉप दिक्खो',
    viewMapBtn: 'वर्कशॉप नक्शा',
    availableArtisansLabel: 'उपलब्ध कारीगर',
    callWorkshop: 'कॉल करो',
    viewProfile: 'प्रोफाइल ते संपर्क',
  }),
  gu: mk({
    navLabel: 'વર્કશોપ',
    sectionTitle: 'નજીકના વર્કશોપ અને સર્વિસ સેન્ટર',
    sectionSubtitle: 'મેકેનિક, ઇલેક્ટ્રિશિયન, વેલ્ડર અને ટ્રેક્ટર વર્કશોપ શોધો અથવા તમારી દુકાન ઉમેરો.',
    registerBtn: '+ વર્કશોપ ઉમેરો',
    viewAllBtn: 'બધા વર્કશોપ જુઓ',
    viewMapBtn: 'વર્કશોપ મેપ',
    listTab: 'વર્કશોપ યાદી',
    mapTab: 'ગૂગલ મેપ',
    myWorkshopsTab: 'મારા વર્કશોપ',
    availableArtisansLabel: 'ઉપલબ્ધ કારીગરો',
    openNowLabel: 'અત્યારે ખુલ્લું',
    closedLabel: 'બંધ છે',
    callWorkshop: 'કૉલ કરો',
    getDirections: 'Google Maps રસ્તો',
    viewProfile: 'પ્રોફાઇલ અને સંપર્ક',
  }),
  kn: mk({
    navLabel: 'ವರ್ಕ್‌ಶಾಪ್',
    sectionTitle: 'ಹತ್ತಿರದ ವರ್ಕ್‌ಶಾಪ್ ಮತ್ತು ಸೇವಾ ಕೇಂದ್ರಗಳು',
    sectionSubtitle: 'ಮೆಕ್ಯಾನಿಕ್, ಎಲೆಕ್ಟ್ರಿಷಿಯನ್, ವೆಲ್ಡರ್ ವರ್ಕ್‌ಶಾಪ್ ಹುಡುಕಿ ಅಥವಾ ನಿಮ್ಮ ಅಂಗಡಿ ಸೇರಿಸಿ.',
    registerBtn: '+ ವರ್ಕ್‌ಶಾಪ್ ಸೇರಿಸಿ',
    viewAllBtn: 'ಎಲ್ಲಾ ವರ್ಕ್‌ಶಾಪ್ ನೋಡಿ',
    viewMapBtn: 'ವರ್ಕ್‌ಶಾಪ್ ನಕ್ಷೆ',
    listTab: 'ವರ್ಕ್‌ಶಾಪ್ ಪಟ್ಟಿ',
    mapTab: 'ಗೂಗಲ್ ನಕ್ಷೆ',
    myWorkshopsTab: 'ನನ್ನ ವರ್ಕ್‌ಶಾಪ್',
    availableArtisansLabel: 'ಲಭ್ಯವಿರುವ ಕುಶಲಕರ್ಮಿಗಳು',
    openNowLabel: 'ತೆರೆದಿದೆ',
    closedLabel: 'ಮುಚ್ಚಿದೆ',
    callWorkshop: 'ಕರೆ ಮಾಡಿ',
    getDirections: 'Google Maps ದಾರಿ',
    viewProfile: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸಂಪರ್ಕ',
  }),
  ks: mk({
    navLabel: 'ورکشاپ',
    sectionTitle: 'نزدیٖک ورکشاپ تہٕ کاریگر',
    registerBtn: '+ ورکشاپ شٲمل کٔرو',
    viewAllBtn: 'تمام ورکشاپ وُچھِو',
    viewMapBtn: 'ورکشاپ نقشہٕ',
    availableArtisansLabel: 'دستیاب کاریگر',
    callWorkshop: 'کال کٔرو',
    viewProfile: 'پروفائل تہٕ رابطہٕ',
  }),
  kok: mk({
    navLabel: 'वर्कशॉप',
    sectionTitle: 'लागचीं वर्कशॉप आनी कारागीर',
    registerBtn: '+ वर्कशॉप जोडात',
    viewAllBtn: 'सगळीं वर्कशॉप पळयात',
    viewMapBtn: 'वर्कशॉप नकसो',
    availableArtisansLabel: 'उपलब्ध कारागीर',
    callWorkshop: 'कॉल करात',
    viewProfile: 'प्रोफायल आनी संपर्क',
  }),
  mai: mk({
    navLabel: 'वर्कशॉप',
    sectionTitle: 'लगक वर्कशॉप आ कारीगर केंद्र',
    registerBtn: '+ वर्कशॉप जोड़ू',
    viewAllBtn: 'सभ वर्कशॉप देखू',
    viewMapBtn: 'वर्कशॉप नक्शा',
    availableArtisansLabel: 'उपलब्ध कारीगर',
    callWorkshop: 'कॉल करू',
    viewProfile: 'प्रोफाइल आ संपर्क',
  }),
  ml: mk({
    navLabel: 'വർക്ക്‌ഷോപ്പ്',
    sectionTitle: 'അടുത്തുള്ള വർക്ക്‌ഷോപ്പുകളും സർവീസ് സെന്ററുകളും',
    sectionSubtitle: 'മെക്കാനിക്, ഇലക്ട്രീഷ്യൻ, വെൽഡർ വർക്ക്‌ഷോപ്പുകൾ തിരയുക അല്ലെങ്കിൽ സ്വന്തം കട ചേർക്കുക.',
    registerBtn: '+ വർക്ക്‌ഷോപ്പ് ചേർക്കുക',
    viewAllBtn: 'എല്ലാ വർക്ക്‌ഷോപ്പുകളും',
    viewMapBtn: 'വർക്ക്‌ഷോപ്പ് മാപ്പ്',
    listTab: 'വർക്ക്‌ഷോപ്പ് പട്ടിക',
    mapTab: 'ഗൂഗിൾ മാപ്പ്',
    myWorkshopsTab: 'എന്റെ വർക്ക്‌ഷോപ്പ്',
    availableArtisansLabel: 'ലഭ്യമായ തൊഴിലാളികൾ',
    openNowLabel: 'തുറന്നിരിക്കുന്നു',
    closedLabel: 'അടച്ചിരിക്കുന്നു',
    callWorkshop: 'വിളിക്കുക',
    getDirections: 'Google Maps വഴി',
    viewProfile: 'പ്രൊഫൈൽ & കോൺടാക്റ്റ്',
  }),
  mni: mk({
    navLabel: 'ꯋꯔꯛꯁꯣꯞ',
    sectionTitle: 'ꯅꯛꯄꯥ ꯋꯔꯛꯁꯣꯞ ꯑꯃꯁꯨꯡ ꯁꯤꯟꯃꯤ',
    registerBtn: '+ ꯋꯔꯛꯁꯣꯞ ꯍꯥꯞꯆꯤꯜꯂꯨ',
    viewAllBtn: 'ꯄꯨꯝꯅꯃꯛ ꯌꯦꯡꯎ',
    viewMapBtn: 'ꯋꯔꯛꯁꯣꯞ ꯃꯦꯞ',
    availableArtisansLabel: 'ꯂꯩꯔꯤꯕꯥ ꯁꯤꯟꯃꯤ',
    callWorkshop: 'ꯀꯣꯜ ꯇꯧꯕꯥ',
    viewProfile: 'ꯄ꯭ꯔꯣꯐꯥꯏꯜ ꯑꯃꯁꯨꯡ ꯀꯣꯟꯇꯦꯛꯠ',
  }),
  mr: mk({
    navLabel: 'वर्कशॉप',
    sectionTitle: 'जवळची वर्कशॉप व सर्व्हिस सेंटर्स',
    sectionSubtitle: 'मेकॅनिक, इलेक्ट्रिशियन, वेल्डर, सुतार व ट्रॅक्टर वर्कशॉप शोधा किंवा तुमचे दुकान जोडा.',
    registerBtn: '+ वर्कशॉप जोडा',
    viewAllBtn: 'सर्व वर्कशॉप पहा',
    viewMapBtn: 'वर्कशॉप नकाशा',
    listTab: 'वर्कशॉप यादी',
    mapTab: 'गूगल नकाशा',
    myWorkshopsTab: 'माझे वर्कशॉप',
    availableArtisansLabel: 'उपलब्ध कारागीर',
    openNowLabel: 'सध्या सुरू',
    closedLabel: 'बंद आहे',
    callWorkshop: 'कॉल करा',
    getDirections: 'Google Maps मार्ग',
    viewProfile: 'प्रोफाइल व संपर्क',
  }),
  ne: mk({
    navLabel: 'वर्कशप',
    sectionTitle: 'नजिकका वर्कशप र मर्मत केन्द्रहरू',
    registerBtn: '+ वर्कशप थप्नुहोस्',
    viewAllBtn: 'सबै वर्कशप हेर्नुहोस्',
    viewMapBtn: 'वर्कशप नक्सा',
    availableArtisansLabel: 'उपलब्ध कारिगर',
    openNowLabel: 'अहिले खुला छ',
    closedLabel: 'बन्द छ',
    callWorkshop: 'कल गर्नुहोस्',
    getDirections: 'Google Maps बाटो',
    viewProfile: 'प्रोफाइल र सम्पर्क',
  }),
  or: mk({
    navLabel: 'ୱାର୍କସପ୍',
    sectionTitle: 'ନିକଟସ୍ଥ ୱାର୍କସପ୍ ଓ ମରାମତି କେନ୍ଦ୍ର',
    registerBtn: '+ ୱାର୍କସପ୍ ଯୋଡ଼ନ୍ତୁ',
    viewAllBtn: 'ସବୁ ୱାର୍କସପ୍ ଦେଖନ୍ତୁ',
    viewMapBtn: 'ୱାର୍କସପ୍ ମ୍ୟାପ୍',
    listTab: 'ୱାର୍କସପ୍ ତାଲିକା',
    mapTab: 'ଗୁଗୁଲ୍ ମ୍ୟାପ୍',
    availableArtisansLabel: 'ଉପଲବ୍ଧ କାରିଗର',
    openNowLabel: 'ବର୍ତ୍ତମାନ ଖୋଲା',
    closedLabel: 'ବନ୍ଦ',
    callWorkshop: 'କଲ୍ କରନ୍ତୁ',
    getDirections: 'Google Maps ରାସ୍ତା',
    viewProfile: 'ପ୍ରୋଫାଇଲ୍ ଓ ଯୋଗାଯୋଗ',
  }),
  pa: mk({
    navLabel: 'ਵਰਕਸ਼ਾਪ',
    sectionTitle: 'ਨੇੜਲੇ ਵਰਕਸ਼ਾਪ ਅਤੇ ਸਰਵਿਸ ਸੈਂਟਰ',
    sectionSubtitle: 'ਮਕੈਨਿਕ, ਇਲੈਕਟ੍ਰੀਸ਼ੀਅਨ, ਵੈਲਡਰ ਅਤੇ ਟਰੈਕਟਰ ਵਰਕਸ਼ਾਪ ਲੱਭੋ ਜਾਂ ਆਪਣੀ ਦੁਕਾਨ ਜੋੜੋ।',
    registerBtn: '+ ਵਰਕਸ਼ਾਪ ਜੋੜੋ',
    viewAllBtn: 'ਸਾਰੇ ਵਰਕਸ਼ਾਪ ਦੇਖੋ',
    viewMapBtn: 'ਵਰਕਸ਼ਾਪ ਮੈਪ',
    listTab: 'ਵਰਕਸ਼ਾਪ ਸੂਚੀ',
    mapTab: 'ਗੂਗਲ ਮੈਪ',
    myWorkshopsTab: 'ਮੇਰੀ ਵਰਕਸ਼ਾਪ',
    availableArtisansLabel: 'ਉਪਲਬਧ ਕਾਰੀਗਰ',
    openNowLabel: 'ਹੁਣ ਖੁੱਲ੍ਹਾ ਹੈ',
    closedLabel: 'ਬੰਦ ਹੈ',
    callWorkshop: 'ਕਾਲ ਕਰੋ',
    getDirections: 'Google Maps ਰਸਤਾ',
    viewProfile: 'ਪ੍ਰੋਫਾਈਲ ਅਤੇ ਸੰਪਰਕ',
  }),
  sa: mk({
    navLabel: 'कार्यशाला',
    sectionTitle: 'समीपस्थाः कार्यशालाः शिल्पिनश्च',
    registerBtn: '+ कार्यशालां योजयतु',
    viewAllBtn: 'सर्वाः पश्यतु',
    viewMapBtn: 'कार्यशाला मानचित्रम्',
    availableArtisansLabel: 'उपलब्धाः शिल्पिनः',
    callWorkshop: 'आह्वयतु',
    viewProfile: 'परिचयः सम्पर्कश्च',
  }),
  sat: mk({
    navLabel: 'ᱣᱟᱨᱠᱥᱚᱯ',
    sectionTitle: 'ᱥᱩᱨ ᱨᱮᱱᱟᱜ ᱣᱟᱨᱠᱥᱚᱯ ᱟᱨ ᱠᱟᱹᱢᱤᱭᱟᱹ',
    registerBtn: '+ ᱣᱟᱨᱠᱥᱚᱯ ᱥᱮᱞᱮᱫᱽ',
    viewAllBtn: 'ᱡᱚᱛᱚ ᱣᱟᱨᱠᱥᱚᱯ ᱧᱮᱞ',
    viewMapBtn: 'ᱣᱟᱨᱠᱥᱚᱯ ᱱᱚᱠᱥᱟ',
    availableArtisansLabel: 'ᱢᱮᱱᱟᱜ ᱠᱟᱹᱨᱤᱜᱚᱞ',
    callWorkshop: 'ᱠᱚᱞ ᱢᱮ',
    viewProfile: 'ᱯᱨᱚᱯᱷᱟᱭᱤᱞ ᱟᱨ ᱥᱟᱹᱜᱟᱹᱭ',
  }),
  sd: mk({
    navLabel: 'ورڪشاپ',
    sectionTitle: 'ويجها ورڪشاپ ۽ سروس سينٽر',
    registerBtn: '+ ورڪشاپ شامل ڪريو',
    viewAllBtn: 'سڀ ورڪشاپ ڏسو',
    viewMapBtn: 'ورڪشاپ نقشو',
    availableArtisansLabel: 'موجود ڪاريگر',
    callWorkshop: 'ڪال ڪريو',
    viewProfile: 'پروفائيل ۽ رابطو',
  }),
  ta: mk({
    navLabel: 'பணிமனை',
    sectionTitle: 'அருகிலுள்ள பணிமனைகள் & சேவை மையங்கள்',
    sectionSubtitle: 'மெக்கானிக், எலக்ட்ரீஷியன், வெல்டர், தச்சர் பணிமனைகளை தேடுங்கள் அல்லது சேருங்கள்.',
    registerBtn: '+ பணிமனை சேர்',
    viewAllBtn: 'அனைத்து பணிமனைகள்',
    viewMapBtn: 'பணிமனை வரைபடம்',
    listTab: 'பணிமனை பட்டியல்',
    mapTab: 'கூகுள் வரைபடம்',
    myWorkshopsTab: 'என் பணிமனை',
    availableArtisansLabel: 'கிடைக்கும் பணியாளர்கள்',
    openNowLabel: 'திறந்துள்ளது',
    closedLabel: 'மூடப்பட்டுள்ளது',
    callWorkshop: 'அழைக்கவும்',
    getDirections: 'Google Maps வழி',
    viewProfile: 'சுயவிவரம் & தொடர்பு',
  }),
  te: mk({
    navLabel: 'వర్క్‌షాప్',
    sectionTitle: 'సమీప వర్క్‌షాప్‌లు & సర్వీస్ సెంటర్లు',
    sectionSubtitle: 'మెకానిక్, ఎలక్ట్రీషియన్, వెల్డర్, ట్రాక్టర్ వర్క్‌షాప్‌లు వెతకండి లేదా మీ షాప్ చేర్చండి.',
    registerBtn: '+ వర్క్‌షాప్ చేర్చండి',
    viewAllBtn: 'అన్ని వర్క్‌షాప్‌లు',
    viewMapBtn: 'వర్క్‌షాప్ మ్యాప్',
    listTab: 'వర్క్‌షాప్ జాబితా',
    mapTab: 'గూగుల్ మ్యాప్',
    myWorkshopsTab: 'నా వర్క్‌షాప్',
    availableArtisansLabel: 'అందుబాటులో ఉన్న కార్మికులు',
    openNowLabel: 'తెరిచి ఉంది',
    closedLabel: 'మూసి ఉంది',
    callWorkshop: 'కాల్ చేయండి',
    getDirections: 'Google Maps దారి',
    viewProfile: 'ప్రొఫైల్ & సంప్రదింపు',
  }),
  ur: mk({
    navLabel: 'ورکشاپ',
    sectionTitle: 'قریبی ورکشاپس اور سروس سینٹرز',
    sectionSubtitle: 'مکینک، الیکٹریشن، ویلڈر، بڑھئی اور ٹریکٹر ورکشاپ تلاش کریں یا اپنی دکان شامل کریں۔',
    registerBtn: '+ ورکشاپ شامل کریں',
    viewAllBtn: 'تمام ورکشاپس دیکھیں',
    viewMapBtn: 'ورکشاپ نقشہ',
    listTab: 'ورکشاپ فہرست',
    mapTab: 'گوگل میپ',
    myWorkshopsTab: 'میری ورکشاپ',
    availableArtisansLabel: 'دستیاب کاریگر',
    openNowLabel: 'ابھی کھلا ہے',
    closedLabel: 'بند ہے',
    callWorkshop: 'کال کریں',
    getDirections: 'Google Maps راستہ',
    viewProfile: 'پروفائل اور رابطہ',
  }),
  es: mk({
    navLabel: 'Talleres',
    sectionTitle: 'Talleres y Centros de Servicio Cercanos',
    registerBtn: '+ Agregar Taller',
    viewAllBtn: 'Ver Todos los Talleres',
    viewMapBtn: 'Mapa de Talleres',
    callWorkshop: 'Llamar',
    viewProfile: 'Ver Perfil y Contacto',
  }),
  fr: mk({
    navLabel: 'Ateliers',
    sectionTitle: 'Ateliers et Centres de Service à Proximité',
    registerBtn: '+ Ajouter un Atelier',
    viewAllBtn: 'Voir Tous les Ateliers',
    viewMapBtn: 'Carte des Ateliers',
    callWorkshop: 'Appeler',
    viewProfile: 'Voir Profil et Contact',
  }),
  ar: mk({
    navLabel: 'الورش',
    sectionTitle: 'الورش ومراكز الصيانة القريبة',
    registerBtn: '+ أضف ورشة',
    viewAllBtn: 'عرض جميع الورش',
    viewMapBtn: 'خريطة الورش',
    callWorkshop: 'اتصال',
    viewProfile: 'الملف الشخصي والتواصل',
  }),
};

export function getWorkshopStrings(lang: Language): WorkshopTranslationBundle {
  return WORKSHOP_TRANSLATIONS[lang] || WORKSHOP_TRANSLATIONS.en;
}

export function getWorkshopCategoryLabel(category: string, lang: Language): string {
  const s = getWorkshopStrings(lang);
  switch (category) {
    case 'mechanic':
      return s.catMechanic;
    case 'electrician':
      return s.catElectrician;
    case 'welder':
      return s.catWelder;
    case 'carpenter':
      return s.catCarpenter;
    case 'plumber':
      return s.catPlumber;
    case 'tractor':
      return s.catTractor;
    default:
      return category;
  }
}
