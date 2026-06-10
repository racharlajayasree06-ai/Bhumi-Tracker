export type UserRole = 'citizen' | 'vro' | 'mro' | 'rdo' | 'collector' | 'admin';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  aadhaar?: string;
  employeeId?: string;
  status: 'Active' | 'Inactive';
  department?: string;
  postingDetails?: string;
  districtId?: string;
  mandalId?: string;
  panchayatId?: string;
  villageId?: string;
}

export type ComplaintType =
  | 'Boundary Dispute'
  | 'Encroachment'
  | 'Ownership Issue'
  | 'Illegal Occupation'
  | 'Survey Mismatch'
  | 'Government Land Occupation'
  | 'Mutation Issue'
  | 'Registration Conflict'
  | 'Land Record Error'
  | 'Other';

export type ComplaintStatus =
  | 'New'
  | 'Under Verification'
  | 'Inspection Completed'
  | 'Forwarded to MRO'
  | 'Re-Survey Ordered'
  | 'Decision Pending'
  | 'Escalated to RDO'
  | 'Escalated to Collector'
  | 'Resolved'
  | 'Closed';

export interface ComplaintDocument {
  id: string;
  name: string;
  type: string;
  uploadedBy: string;
  uploadedAt: string;
  signature: string;
  checksum: string;
  version: number;
  watermark: string;
  isTampered: boolean;
}

export interface Proceeding {
  id: string;
  date: string;
  action: string;
  description: string;
  officerName: string;
  officerRole: string;
  digitalSignature: string;
}

export interface Remark {
  id: string;
  date: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
}

export interface Complaint {
  id: string;
  surveyNumber: string;
  district: string;
  mandal: string;
  panchayat: string;
  village: string;
  complainantName: string;
  complainantAadhaar: string;
  complainantPhone: string;
  type: ComplaintType;
  description: string;
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
  lastActionAt: string;
  documents: ComplaintDocument[];
  proceedings: Proceeding[];
  remarks: Remark[];
  latitude?: number;
  longitude?: number;
  escalatedTo?: 'mro' | 'rdo' | 'collector';
}

export interface AuditLog {
  id: string;
  date: string;
  user: string;
  role: string;
  action: string;
  details: string;
  ip: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
}

export interface Notification {
  id: string;
  date: string;
  message: string;
  messageKey?: string;
  messageParams?: string[];
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  audioPlayed: boolean;
  targetRole?: UserRole;
  targetUserId?: string;
  targetVillage?: string;
  targetMandal?: string;
  targetDistrict?: string;
}

export interface SurveyRecord {
  surveyNumber: string;
  district: string;
  mandal: string;
  panchayat: string;
  village: string;
  ownerName: string;
  fatherName: string;
  extentAcres: number;
  landClassification: 'Government' | 'Patta' | 'Assigned' | 'Inam';
  activeDisputes: number;
  lastSurveyDate: string;
}

export interface AdminHierarchyNode {
  id: string;
  name: string;
  children?: AdminHierarchyNode[];
}
