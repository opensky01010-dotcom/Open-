export type UserRole =
  | 'worker'
  | 'homeowner'
  | 'contractor'
  | 'company'
  | 'farmer'
  | 'workshop_owner'
  | 'admin';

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
  identityVerified?: boolean;
  verificationStatus?: VerificationStatus;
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
  farmDetails?: {
    farmSize?: string;
    mainCrops?: string;
    machinery?: string;
    irrigationType?: string;
    agriSkills?: string[];
  };
  privacy?: WorkerPrivacySettings;
}

export interface WorkerPrivacySettings {
  locationSharingConsent: boolean;
  consentUpdatedAt: string;
  revokedAt?: string;
  showApproximateOnly: boolean;
  hideExactHomeAddress: boolean;
  hidePhoneWithoutConsent: boolean;
  autoDisableAvailabilityOnComplete: boolean;
  allowAdminEmergencyAccess: boolean;
}

export interface ContactRequest {
  id: string;
  workerId: string;
  workerName: string;
  workerProfession: string;
  employerId: string;
  employerName: string;
  employerRole: UserRole;
  employerVerified: boolean;
  jobTitle: string;
  proposedDailyWage: number;
  workAreaApprox: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected' | 'revoked';
  createdAt: string;
  respondedAt?: string;
}

export interface AdminLocationAccessRequest {
  id: string;
  workerId: string;
  workerName: string;
  adminName: string;
  validPurpose: 'emergency_sos' | 'legal_compliance' | 'safety_investigation';
  reasonNote: string;
  status: 'pending' | 'approved' | 'denied';
  requestedAt: string;
  respondedAt?: string;
}

export interface AdminPrivacyAuditEntry {
  id: string;
  adminName: string;
  workerId: string;
  workerName: string;
  validPurpose: string;
  reasonNote: string;
  workerConsentPresent: boolean;
  outcome: 'granted_with_consent' | 'denied_no_consent' | 'requested_permission';
  timestamp: string;
}

export type FacilityStatus = 'free' | 'paid' | 'not_available';

export interface DetailedJobFacilities {
  stay: FacilityStatus;
  food: FacilityStatus;
  cleanWater: FacilityStatus;
  electricity: FacilityStatus;
  bathroom: FacilityStatus;
  toilet: FacilityStatus;
  bedding: FacilityStatus;
  mobileCharging: FacilityStatus;
  medical: FacilityStatus;
  paidChargesNote?: string;
}

export interface WorkplaceAddressDetails {
  fullAddress: string;
  state: string;
  district: string;
  block?: string;
  panchayat?: string;
  villageOrCity: string;
  pinCode?: string;
  googleMapUrl?: string;
}

export interface SalaryAndPaymentDetails {
  daily?: number;
  weekly?: number;
  monthly?: number;
  hourly?: number;
  overtimeAvailable?: boolean;
  overtimeRate?: string;
  advanceAvailable?: boolean;
  advanceDetails?: string;
  paymentDate?: string;
  paymentModes?: Array<'upi' | 'bank' | 'cash'>;
}

export interface WorkerSafetyDetails {
  riskLevel: 'low' | 'medium' | 'high';
  riskNotes?: string;
  safetyEquipmentProvided: boolean;
  safetyEquipmentList?: string;
  firstAidAvailable: boolean;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  accidentInsuranceAvailable: boolean;
  insurancePolicyDetails?: string;
  safetyTrainingProvided: boolean;
  safetyTrainingDetails?: string;
}

export interface LabourBenefitsDetails {
  pfStatus: FacilityStatus;
  esicStatus: FacilityStatus;
  medicalStatus: FacilityStatus;
  weeklyHoliday: string;
  bonusOrIncentive?: boolean;
  paidLeave?: boolean;
  travelFareStatus?: FacilityStatus;
  otherBenefitsNote?: string;
}

export interface GenderFacilitiesDetails {
  hiringPreference: 'both' | 'men_only' | 'women_only';
  menVacancies?: number;
  womenVacancies?: number;
  separateWomenToilet: FacilityStatus;
  separateWomenBathroom: FacilityStatus;
  separateWomenStay: FacilityStatus;
  womenNightSafetyTransport?: boolean;
  femaleSupervisorAvailable?: boolean;
  separateMenToilet: FacilityStatus;
  separateMenBathroom: FacilityStatus;
  separateMenStay: FacilityStatus;
}

export interface EmployerVerificationSnapshot {
  mobileOtpVerified: boolean;
  identityVerified: boolean;
  companyDetailsVerified: boolean;
  workplaceVerified: boolean;
  workplaceVerificationMethod?: string;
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
  status?: 'open' | 'closed' | 'removed';
  title: string;
  titleHi: string;
  profession: string;
  employerId: string;
  employerName: string;
  employerRole: 'homeowner' | 'contractor' | 'company' | 'farmer' | 'government_contractor';
  employerVerified: boolean;
  employerRating: number;
  employerPhone?: string;
  employerIdProof?: string;
  employerAddress?: string;
  workplaceRiskLevel?: 'low' | 'medium' | 'high';
  workplaceRiskNotes?: string;
  safetyGearProvided?: boolean;
  accidentInsuranceAvailable?: boolean;
  insurancePolicyDetails?: string;
  paymentSchedule?: string;
  requiredSkills?: string;
  facilityConditions?: string;
  category?: 'general' | 'agriculture';
  workDate?: string;
  cropOrFarmInfo?: string;
  salaryDaily: number;
  salaryWeekly?: number;
  salaryMonthly: number;
  salaryHourly?: number;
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
  workplaceAddress?: WorkplaceAddressDetails;
  workplacePhotos?: string[];
  facilities?: DetailedJobFacilities;
  paymentDetails?: SalaryAndPaymentDetails;
  safetyDetails?: WorkerSafetyDetails;
  labourBenefits?: LabourBenefitsDetails;
  genderFacilities?: GenderFacilitiesDetails;
  employerVerification?: EmployerVerificationSnapshot;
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

export interface WorkAgreement {
  id: string;
  jobId: string;
  jobTitle: string;
  employerName: string;
  workerName: string;
  salaryDaily: number;
  workingHours: string;
  paymentSchedule: string;
  siteAddress: string;
  facilityConditions: string;
  safetyGearProvided: boolean;
  insuranceStatus: string;
  signedAt: string;
}

export interface GpsCheckIn {
  id: string;
  jobId: string;
  jobTitle: string;
  siteAddress: string;
  lat: number;
  lng: number;
  checkedInAt: string;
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
  type: 'job_posted' | 'applied' | 'language' | 'system' | 'privacy' | 'contact_request';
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
  date?: string;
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
  vacancies?: number;
  availableWorkersCount?: number;
  workerSkills?: string[];
  description?: string;
  googleMapUrl?: string;
  isOpen?: boolean;
  photoUrl?: string;
  ownerUid?: string;
  reportedCount?: number;
  status?: 'active' | 'under_review' | 'closed' | 'removed';
  createdAt?: string;
  updatedAt?: string;
}

export type TermsRuleCategory =
  | 'worker'
  | 'employer'
  | 'platform'
  | 'farmer_worker'
  | 'farmer_employer'
  | 'common_agri'
  | 'legal';

export type FarmerSubRole = 'farmer_worker' | 'farmer_employer' | 'both';

export interface TermsRuleItem {
  id: string;
  number: number;
  category: TermsRuleCategory;
  title: { en: string; hi: string } & Partial<Record<Language, string>>;
  description: { en: string; hi: string } & Partial<Record<Language, string>>;
  active?: boolean;
}

export interface TermsVersion {
  version: string;
  effectiveDate: string;
  updatedAt: string;
  updatedBy: string;
  changeSummary: string;
  changeSummaryHi: string;
  rules: TermsRuleItem[];
}

export interface ConsentRecord {
  id: string;
  userName: string;
  phoneOrEmail: string;
  role: UserRole;
  farmerSubRole?: FarmerSubRole;
  acceptedVersion: string;
  acceptedAt: string;
  language: Language;
  source: 'registration' | 'terms_modal';
}

export type VerificationAccountRole = 'worker' | 'farmer' | 'contractor' | 'company' | 'homeowner';

export type VerificationUiRole =
  | 'worker'
  | 'farmer'
  | 'contractor'
  | 'company'
  | 'homeowner'
  | 'workshop_owner';

export type GovIdType =
  | 'aadhaar'
  | 'pan'
  | 'voter_id'
  | 'driving_license'
  | 'ration_card'
  | 'mnrega_card'
  | 'business_udyam';

export type VerificationStatus =
  | 'unverified'
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'blocked'
  | 'expired'
  | 're_verification_required';

export interface VerificationPublicProfile {
  userId: string;
  displayName: string;
  accountRole: VerificationAccountRole;
  mobileVerified: boolean;
  identityVerified: boolean;
  verificationStatus: VerificationStatus;
  businessName?: string;
  businessType?: string;
  skillsSummary?: string;
  experienceYears?: number;
  available: boolean;
  consentAccepted: boolean;
  adminRemarks?: string;
  lastAuditActionId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrivateKycVault {
  userId: string;
  phoneMasked: string;
  phoneVerifiedByOtp: boolean;
  aadhaarLast4?: string;
  aadhaarMasked?: string;
  panMasked?: string;
  businessRegRef?: string;
  altGovIdType?: GovIdType;
  altGovIdMasked?: string;
  consentAccepted: boolean;
  consentLanguage?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VerificationRequestRecord {
  id: string;
  userId: string;
  applicantName: string;
  applicantRole: VerificationAccountRole;
  mobileVerified: boolean;
  hasOptionalAadhaar: boolean;
  aadhaarMasked?: string;
  hasOptionalPan: boolean;
  panMasked?: string;
  businessName?: string;
  businessInfo?: string;
  skills?: string;
  experienceYears?: number;
  altGovIdType?: GovIdType;
  altGovIdMasked?: string;
  consentAccepted: boolean;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  reviewedBy?: string;
  lastAuditActionId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type FraudReportType = 'fake_job' | 'fake_profile' | 'fraud_complaint';
export type FraudReportStatus = 'submitted' | 'under_review' | 'action_taken' | 'dismissed';
export type FraudActionType =
  | 'none'
  | 'warning_issued'
  | 'job_removed'
  | 'account_suspended'
  | 'account_blocked';

export interface FraudReportRecord {
  id: string;
  reporterId: string;
  reporterName: string;
  reporterRole?: string;
  reportType: FraudReportType;
  targetId: string;
  targetName: string;
  reasonCategory: string;
  description: string;
  status: FraudReportStatus;
  actionTaken: FraudActionType;
  adminResolutionNote?: string;
  lastAuditActionId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AdminAuditActionType =
  | 'approve_verification'
  | 'reject_verification'
  | 'suspend_account'
  | 'block_account'
  | 'unblock_account'
  | 'resolve_report'
  | 'remove_job'
  | 'remove_workshop'
  | 'dispute_start_review'
  | 'dispute_link_respondent'
  | 'dispute_resolve'
  | 'dispute_reject'
  | 'dispute_reopen_appeal'
  | 'dispute_uphold_appeal'
  | 'dispute_escalate_authority'
  | 'dispute_coi_declared'
  | 'dispute_recused'
  | 'dispute_reassigned_neutral'
  | 'integrity_review_started'
  | 'integrity_action_taken'
  | 'appoint_neutral_admin'
  | 'update_admin_charter';

export interface AdminAuditActionRecord {
  id: string;
  adminUid: string;
  adminEmail: string;
  actionType: AdminAuditActionType;
  targetId: string;
  targetName: string;
  reason: string;
  createdAt?: unknown;
}

export type DisputeCategory =
  | 'unpaid_wages'
  | 'payment_delay'
  | 'wrong_work'
  | 'misconduct'
  | 'accident'
  | 'fraud'
  | 'other';

export type DisputeStatus = 'pending' | 'under_review' | 'resolved' | 'rejected';

export type DisputeSeverity = 'standard' | 'serious_criminal';

export type DisputeOutcome =
  | 'none'
  | 'complainant_upheld'
  | 'partial_settlement'
  | 'respondent_cleared'
  | 'rejected_insufficient_proof'
  | 'escalated_to_authority';

export type DisputeAppealStatus = 'none' | 'requested' | 'reopened' | 'final_upheld';

export type DisputePartyRole =
  | 'worker'
  | 'farmer_worker'
  | 'farmer_employer'
  | 'farmer'
  | 'contractor'
  | 'company'
  | 'homeowner';

export type DisputeEvidenceMediaType = 'photo' | 'video' | 'document';

export interface DisputeCaseRecord {
  id: string;
  caseNumber: string;
  complainantUid: string;
  complainantAlias: string;
  complainantRole: DisputePartyRole;
  respondentUid: string;
  respondentName: string;
  respondentRole: DisputePartyRole;
  jobReference?: string;
  category: DisputeCategory;
  severity: DisputeSeverity;
  status: DisputeStatus;
  subject: string;
  complainantStatement: string;
  respondentStatement?: string;
  respondentRepliedAt?: string;
  bothSidesReviewed: boolean;
  investigationStartedBy?: string;
  decisionOutcome: DisputeOutcome;
  decisionReason?: string;
  decidedByUid?: string;
  decidedByEmail?: string;
  decidedAt?: string;
  criminalEscalationFlagged: boolean;
  escalationAuthority?: string;
  escalationReferenceNo?: string;
  escalationNotes?: string;
  appealStatus: DisputeAppealStatus;
  appealByUid?: string;
  appealReason?: string;
  appealSubmittedAt?: string;
  appealAdminNote?: string;
  appealDecidedByUid?: string;
  appealDecidedByEmail?: string;
  coiStatus?: DisputeCoiStatus;
  coiDeclaredByUid?: string;
  coiDeclarationNote?: string;
  recusedAdminUid?: string;
  recusedReason?: string;
  assignedAdminUid?: string;
  assignedAdminLabel?: string;
  biasObjectionByUid?: string;
  biasObjectionReason?: string;
  lastAuditActionId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DisputePrivateContactRecord {
  disputeId: string;
  complainantUid: string;
  complainantRealName: string;
  complainantPhoneMasked: string;
  complainantEmailMasked?: string;
  incidentLocationDetail?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DisputeStatementRecord {
  id: string;
  disputeId: string;
  authorUid: string;
  partySide: 'complainant' | 'respondent' | 'admin';
  authorDisplay: string;
  statementType:
    | 'initial'
    | 'reply'
    | 'counter_evidence'
    | 'investigation_notice'
    | 'decision_note'
    | 'appeal';
  message: string;
  createdAt?: unknown;
}

export interface DisputeEvidenceRecord {
  id: string;
  disputeId: string;
  uploaderUid: string;
  partySide: 'complainant' | 'respondent' | 'admin';
  mediaType: DisputeEvidenceMediaType;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Hash: string;
  storageUrl?: string;
  caption: string;
  createdAt?: unknown;
}

export interface DisputeAuditEntryRecord {
  id: string;
  disputeId: string;
  actorUid: string;
  actorSide: 'complainant' | 'respondent' | 'admin';
  actorLabel: string;
  action: string;
  details: string;
  createdAt?: unknown;
}

export type DisputeCoiStatus =
  | 'pending_declaration'
  | 'clear'
  | 'recused'
  | 'reassigned_neutral';

export interface AdminRecord {
  uid: string;
  email: string;
  displayName: string;
  roleTitle: 'Lead Admin' | 'Neutral Ombudsman Admin' | 'Fairness Review Officer';
  active: boolean;
  powersSummary: string;
  responsibilitiesSummary: string;
  appointedByEmail?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type IntegrityReportCategory =
  | 'bribery_demand'
  | 'forced_withdrawal'
  | 'favoritism_bias'
  | 'personal_vendetta'
  | 'evidence_tampering'
  | 'privacy_breach';

export type IntegrityReportStatus =
  | 'submitted'
  | 'under_independent_review'
  | 'escalated_vigilance'
  | 'action_taken'
  | 'closed_unfounded';

export interface AdminDirectoryPublicRecord {
  uid: string;
  displayName: string;
  roleTitle: 'Lead Admin' | 'Neutral Ombudsman Admin' | 'Fairness Review Officer';
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface IntegrityReportRecord {
  id: string;
  reporterUid: string;
  reporterAlias: string;
  reportCategory: IntegrityReportCategory;
  relatedDisputeId?: string;
  accusedRole: 'admin' | 'employer' | 'contractor' | 'farmer_employer' | 'company' | 'other';
  accusedAdminUid?: string;
  accusedName: string;
  description: string;
  evidenceSummary?: string;
  status: IntegrityReportStatus;
  neutralReviewerUid?: string;
  neutralReviewerEmail?: string;
  resolutionReason?: string;
  externalAuthorityRef?: string;
  lastAuditActionId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminCharterRecord {
  id: string;
  version: string;
  updatedByUid: string;
  updatedByEmail: string;
  powersList: string[];
  prohibitionsList: string[];
  responsibilitiesList: string[];
  escalationPolicy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}




