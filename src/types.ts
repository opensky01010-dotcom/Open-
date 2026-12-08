export type UserRole = 'worker' | 'homeowner' | 'contractor' | 'company' | 'admin';

export type Language =
  | 'en'
  | 'hi'
  | 'as'
  | 'bn'
  | 'brx'
  | 'doi'
  | 'gu'
  | 'kn'
  | 'ks'
  | 'kok'
  | 'mai'
  | 'ml'
  | 'mni'
  | 'mr'
  | 'ne'
  | 'or'
  | 'pa'
  | 'sa'
  | 'sat'
  | 'sd'
  | 'ta'
  | 'te'
  | 'ur'
  | 'es'
  | 'fr'
  | 'ar';

export interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  profession?: string;
  skills?: string[];
  experienceYears?: number;
  expectedSalary?: number;
  available: boolean;
  verified: boolean;
  mobileVerified: boolean;
  rating: number;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  photos?: string[];
  companyName?: string;
  bloodGroup?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  drivingLicense?: string;
  education?: string;
  skillType?: 'skilled' | 'unskilled' | 'semi-skilled';
  preferredLanguage?: Language;
}

export interface JobPerks {
  food: boolean;
  accommodation: boolean;
  drinkingWater: boolean;
  electricity: boolean;
  bathroom: boolean;
  travelAllowance: number; // in INR
  pf: boolean;
  esic: boolean;
  medical: boolean;
  foodType?: 'cooked_provided' | 'cooking_allowed' | 'none';
  bedProvided?: boolean;
  utensilsProvided?: boolean;
  toiletAccess?: boolean;
  travelFarePaidBy?: 'employer' | 'worker' | 'shared';
}

export interface JobLocalizedContent {
  title?: string;
  description?: string;
  interviewDetails?: string;
}

export interface Job {
  id: string;
  title: string;
  titleHi: string;
  profession: string;
  employerId: string;
  employerName: string;
  employerRole: 'homeowner' | 'contractor' | 'company' | 'farmer' | 'government_contractor';
  employerVerified: boolean;
  employerRating: number;
  salaryDaily: number;
  salaryMonthly: number;
  workingHours: string;
  weeklyHoliday: string;
  overtimeRate: string;
  perks: JobPerks;
  skillType?: 'skilled' | 'unskilled' | 'semi-skilled';
  durationDays?: number;
  location: {
    lat: number;
    lng: number;
    address: string;
    distanceKm: number;
  };
  description: string;
  descriptionHi: string;
  vacanciesCount?: number;
  vacancies: number;
  filledVacancies: number;
  interviewDetails: string;
  interviewDetailsHi: string;
  urgent: boolean;
  createdAt: string;
  sourceLanguage?: Language;
  translations?: Partial<Record<Language, JobLocalizedContent>>;
}

export interface AnimalEmergency {
  id: string;
  animalType: string;
  condition: string;
  location: string;
  phone: string;
  photoUrl?: string;
  status: 'pending' | 'ambulance_dispatched' | 'rescued';
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  workerId: string;
  workerName: string;
  workerProfession: string;
  workerPhone: string;
  status: 'applied' | 'interview_scheduled' | 'hired' | 'rejected';
  appliedAt: string;
  interviewTime?: string;
  workerLanguage?: Language;
  note?: string;
}

export interface AppNotification {
  id: string;
  type: 'job_posted' | 'applied' | 'language' | 'system';
  titleKey: string;
  detailText: string;
  jobTitle?: string;
  sourceLanguage?: Language;
  createdAt: string;
  read: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
}

export interface Workshop {
  id: string;
  name: string;
  nameHi: string;
  category: string;
  ownerName: string;
  phone: string;
  address: string;
  lat: number;
  lng: number;
  distanceKm: number;
  rating: number;
  openTime: string;
  services: string[];
  verified: boolean;
}
