import { SurveyRecord, Complaint, User, AdminHierarchyNode } from './types';

// Admin Hierarchy Node representation
export const ADMINISTRATIVE_HIERARCHY: AdminHierarchyNode[] = [
  {
    id: 'east_godavari',
    name: 'East Godavari',
    children: [
      {
        id: 'kottapeta',
        name: 'Kottapeta',
        children: [
          {
            id: 'vanapalli_panchayat',
            name: 'Vanapalli Panchayat',
            children: [
              { id: 'vanapalli', name: 'Vanapalli' },
              { id: 'palivela', name: 'Palivela' }
            ]
          },
          {
            id: 'kottapeta_panchayat',
            name: 'Kottapeta Panchayat',
            children: [
              { id: 'kottapeta_village', name: 'Kottapeta Village' }
            ]
          }
        ]
      },
      {
        id: 'ravulapalem',
        name: 'Ravulapalem',
        children: [
          {
            id: 'ravulapalem_panchayat',
            name: 'Ravulapalem Panchayat',
            children: [
              { id: 'ravulapalem_village', name: 'Ravulapalem Village' },
              { id: 'komaripalem', name: 'Komaripalem' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'west_godavari',
    name: 'West Godavari',
    children: [
      {
        id: 'tadepalligudem',
        name: 'Tadepalligudem',
        children: [
          {
            id: 'tadepalligudem_panchayat',
            name: 'Tadepalligudem Panchayat',
            children: [
              { id: 'tadepalligudem_village', name: 'Tadepalligudem Village' }
            ]
          }
        ]
      }
    ]
  }
];

export const MOCK_SURVEY_RECORDS: SurveyRecord[] = [
  {
    surveyNumber: '125/2',
    district: 'East Godavari',
    mandal: 'Kottapeta',
    panchayat: 'Vanapalli Panchayat',
    village: 'Vanapalli',
    ownerName: 'Koppisetti Satyanarayana',
    fatherName: 'Veeraiah',
    extentAcres: 2.4,
    landClassification: 'Patta',
    activeDisputes: 1,
    lastSurveyDate: '2024-11-12'
  },
  {
    surveyNumber: '125/3',
    district: 'East Godavari',
    mandal: 'Kottapeta',
    panchayat: 'Vanapalli Panchayat',
    village: 'Vanapalli',
    ownerName: 'Government of Andhra Pradesh (Revenue Department)',
    fatherName: 'N/A',
    extentAcres: 5.0,
    landClassification: 'Government',
    activeDisputes: 1,
    lastSurveyDate: '2023-05-20'
  },
  {
    surveyNumber: '126/1',
    district: 'East Godavari',
    mandal: 'Kottapeta',
    panchayat: 'Vanapalli Panchayat',
    village: 'Vanapalli',
    ownerName: 'Vundavalli Venkateswara Rao',
    fatherName: 'Subbarao',
    extentAcres: 1.8,
    landClassification: 'Patta',
    activeDisputes: 0,
    lastSurveyDate: '2025-02-15'
  },
  {
    surveyNumber: '45/1',
    district: 'East Godavari',
    mandal: 'Kottapeta',
    panchayat: 'Vanapalli Panchayat',
    village: 'Palivela',
    ownerName: 'Mutyala Ramachandra Raju',
    fatherName: 'Satyanarayana Raju',
    extentAcres: 3.2,
    landClassification: 'Patta',
    activeDisputes: 1,
    lastSurveyDate: '2024-08-10'
  },
  {
    surveyNumber: '89/4B',
    district: 'East Godavari',
    mandal: 'Ravulapalem',
    panchayat: 'Ravulapalem Panchayat',
    village: 'Ravulapalem Village',
    ownerName: 'Gedela Appala Naidu',
    fatherName: 'Surya Narayana',
    extentAcres: 1.25,
    landClassification: 'Assigned',
    activeDisputes: 0,
    lastSurveyDate: '2025-04-01'
  }
];

export const MOCK_OFFICERS: User[] = [
  {
    id: 'vro_vanapalli',
    name: 'Srinivasa Rao (VRO)',
    role: 'vro',
    employeeId: 'VRO-EG-KTP-VNP-001',
    status: 'Active',
    department: 'Revenue & Land Records',
    postingDetails: 'Vanapalli Village Jurisdiction',
    districtId: 'east_godavari',
    mandalId: 'kottapeta',
    panchayatId: 'vanapalli_panchayat',
    villageId: 'vanapalli'
  },
  {
    id: 'mro_kottapeta',
    name: 'Y. Ramanamma (MRO / Tahsildar)',
    role: 'mro',
    employeeId: 'MRO-EG-KTP-001',
    status: 'Active',
    department: 'Mandal Revenue Office',
    postingDetails: 'Kottapeta Mandal',
    districtId: 'east_godavari',
    mandalId: 'kottapeta'
  },
  {
    id: 'rdo_eastgodavari',
    name: 'P. Venkat Ramana (RDO)',
    role: 'rdo',
    employeeId: 'RDO-EG-001',
    status: 'Active',
    department: 'Revenue Divisional Office',
    postingDetails: 'East Godavari Division',
    districtId: 'east_godavari'
  },
  {
    id: 'collector_eastgodavari',
    name: 'K. Madhavi Latha, IAS (District Collector)',
    role: 'collector',
    employeeId: 'COLL-EG-001',
    status: 'Active',
    department: 'District Collectorate Office',
    postingDetails: 'East Godavari District',
    districtId: 'east_godavari'
  },
  {
    id: 'admin',
    name: 'System Admin (ILSCPMS)',
    role: 'admin',
    employeeId: 'ADMIN-SYS-001',
    status: 'Active',
    department: 'AP Revenue NIC Support',
    postingDetails: 'State HQ - Vijayawada'
  }
];

export const MOCK_COMPLAINTS: Complaint[] = [
  {
    id: 'CMP-2026-EG001',
    surveyNumber: '125/2',
    district: 'East Godavari',
    mandal: 'Kottapeta',
    panchayat: 'Vanapalli Panchayat',
    village: 'Vanapalli',
    complainantName: 'Koppisetti Satyanarayana',
    complainantAadhaar: '123456789012',
    complainantPhone: '9848022338',
    type: 'Boundary Dispute',
    description: 'My neighbor has shifted the survey boundary marker stone towards my farm by about 5 meters, encroaching into my patta land.',
    status: 'Inspection Completed',
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-04T15:30:00Z',
    lastActionAt: '2026-06-04T15:30:00Z',
    latitude: 16.7135,
    longitude: 81.8972,
    documents: [
      {
        id: 'doc_01',
        name: 'Land_Patta_Adangal_125_2.pdf',
        type: 'application/pdf',
        uploadedBy: 'Citizen (K. Satyanarayana)',
        uploadedAt: '2026-06-01T10:05:00Z',
        signature: 'SIG_CITIZEN_KOPPISETTI_8A8F9',
        checksum: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        version: 1,
        watermark: 'AP REVENUE DEPT - CITIZEN SUBMITTED',
        isTampered: false
      },
      {
        id: 'doc_02',
        name: 'VRO_Field_Inspection_Report.pdf',
        type: 'application/pdf',
        uploadedBy: 'Srinivasa Rao (VRO)',
        uploadedAt: '2026-06-04T15:20:00Z',
        signature: 'SIG_OFFICER_VRO_SRINIVAS_DF9E0',
        checksum: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        version: 1,
        watermark: 'VRO VERIFIED - CONFIDENTIAL REPORT',
        isTampered: false
      }
    ],
    proceedings: [
      {
        id: 'prc_01',
        date: '2026-06-01T10:00:00Z',
        action: 'Complaint Registered',
        description: 'New Boundary Dispute complaint registered by K. Satyanarayana for Survey No 125/2 in Vanapalli village.',
        officerName: 'System Auto-Route',
        officerRole: 'System',
        digitalSignature: 'SYSTEM_DIGITAL_SIG_HASH_991'
      },
      {
        id: 'prc_02',
        date: '2026-06-02T09:15:00Z',
        action: 'Assigned to VRO',
        description: 'Complaint assigned to Srinivasa Rao (VRO, Vanapalli village) for mandatory record checks and field verification.',
        officerName: 'System Auto-Route',
        officerRole: 'System',
        digitalSignature: 'SYSTEM_DIGITAL_SIG_HASH_992'
      },
      {
        id: 'prc_03',
        date: '2026-06-04T15:30:00Z',
        action: 'Field Inspection Completed',
        description: 'Conducted field survey using coordinates and physical boundary stones. Found discrepancy. Verified land records and uploaded report recommending re-survey by technical team.',
        officerName: 'Srinivasa Rao (VRO)',
        officerRole: 'vro',
        digitalSignature: 'SIG_OFFICER_VRO_SRINIVAS_DF9E0'
      }
    ],
    remarks: [
      {
        id: 'rem_01',
        date: '2026-06-04T15:25:00Z',
        authorName: 'Srinivasa Rao (VRO)',
        authorRole: 'vro',
        content: 'Boundary dispute found valid. Physical boundary stones have indeed been moved. Recommending MRO order a formal re-survey with Mandapalli border records to check layout.'
      }
    ]
  },
  {
    id: 'CMP-2026-EG002',
    surveyNumber: '125/3',
    district: 'East Godavari',
    mandal: 'Kottapeta',
    panchayat: 'Vanapalli Panchayat',
    village: 'Vanapalli',
    complainantName: 'Rao Bahadur',
    complainantAadhaar: '987654321098',
    complainantPhone: '9440123456',
    type: 'Government Land Occupation',
    description: 'A local brick kiln owner is illegally building a temporary shed and dumping clay inside the government grazing land survey number 125/3.',
    status: 'New',
    createdAt: '2026-06-06T14:20:00Z',
    updatedAt: '2026-06-06T14:20:00Z',
    lastActionAt: '2026-06-06T14:20:00Z',
    latitude: 16.7142,
    longitude: 81.8985,
    documents: [
      {
        id: 'doc_03',
        name: 'Encroachment_Photos.jpg',
        type: 'image/jpeg',
        uploadedBy: 'Citizen (Rao Bahadur)',
        uploadedAt: '2026-06-06T14:20:00Z',
        signature: 'SIG_CITIZEN_RAOBAHADUR_2B1F3',
        checksum: '4a8a08f09d37b73795649038408b5f33dc58b2dfb28e6db3b6f2f25b290df627',
        version: 1,
        watermark: 'AP REVENUE DEPT - EVIDENTIARY IMAGE',
        isTampered: false
      }
    ],
    proceedings: [
      {
        id: 'prc_04',
        date: '2026-06-06T14:20:00Z',
        action: 'Complaint Registered',
        description: 'New complaint of Government Land Occupation registered for Survey No 125/3 in Vanapalli village.',
        officerName: 'System Auto-Route',
        officerRole: 'System',
        digitalSignature: 'SYSTEM_DIGITAL_SIG_HASH_993'
      },
      {
        id: 'prc_05',
        date: '2026-06-07T08:30:00Z',
        action: 'Assigned to VRO',
        description: 'Complaint assigned to Srinivasa Rao (VRO, Vanapalli village) for immediate inspection of government lands.',
        officerName: 'System Auto-Route',
        officerRole: 'System',
        digitalSignature: 'SYSTEM_DIGITAL_SIG_HASH_994'
      }
    ],
    remarks: []
  },
  {
    id: 'CMP-2026-EG003',
    surveyNumber: '45/1',
    district: 'East Godavari',
    mandal: 'Kottapeta',
    panchayat: 'Vanapalli Panchayat',
    village: 'Palivela',
    complainantName: 'Mutyala Ramachandra Raju',
    complainantAadhaar: '123456789012',
    complainantPhone: '9988776655',
    type: 'Ownership Issue',
    description: 'My cousins have registered a partition deed on my survey number 45/1 using forged documents and matching names while I am residing out of station.',
    status: 'Escalated to Collector',
    // Created 35 days ago to trigger the 30-day Collector escalation logic
    createdAt: '2026-05-03T11:00:00Z',
    updatedAt: '2026-06-03T09:00:00Z',
    lastActionAt: '2026-06-03T09:00:00Z',
    latitude: 16.7205,
    longitude: 81.9124,
    documents: [
      {
        id: 'doc_04',
        name: 'Original_Ancestral_Will_1998.pdf',
        type: 'application/pdf',
        uploadedBy: 'Citizen (M. Ramachandra Raju)',
        uploadedAt: '2026-05-03T11:10:00Z',
        signature: 'SIG_CITIZEN_MUTYALA_9F2A1',
        checksum: '11a629f12d8a55efef60938408b5f33dc58b2dfb28e6db3b6f2f25b290df6231',
        version: 1,
        watermark: 'AP REVENUE DEPT - EVIDENTIARY LAND RECORD',
        isTampered: false
      }
    ],
    proceedings: [
      {
        id: 'prc_06',
        date: '2026-05-03T11:00:00Z',
        action: 'Complaint Registered',
        description: 'Ownership Issue registered by M. Ramachandra Raju for Survey No 45/1.',
        officerName: 'System',
        officerRole: 'System',
        digitalSignature: 'SYS_SIG_003'
      },
      {
        id: 'prc_07',
        date: '2026-05-10T11:00:00Z',
        action: 'Auto-Escalated to MRO',
        description: 'Escalated automatically to MRO due to no activity at village level within 7 days.',
        officerName: 'System Escalator',
        officerRole: 'System',
        digitalSignature: 'SYS_SIG_ESC_01'
      },
      {
        id: 'prc_08',
        date: '2026-05-18T14:00:00Z',
        action: 'Auto-Escalated to RDO',
        description: 'Escalated automatically to RDO due to no resolution or activity within 15 days.',
        officerName: 'System Escalator',
        officerRole: 'System',
        digitalSignature: 'SYS_SIG_ESC_02'
      },
      {
        id: 'prc_09',
        date: '2026-06-03T09:00:00Z',
        action: 'Auto-Escalated to Collector',
        description: 'Escalated automatically to District Collector due to critical pending duration exceeding 30 days without final resolution.',
        officerName: 'System Escalator',
        officerRole: 'System',
        digitalSignature: 'SYS_SIG_ESC_03'
      }
    ],
    remarks: [
      {
        id: 'rem_02',
        date: '2026-05-12T10:00:00Z',
        authorName: 'Srinivasa Rao (VRO)',
        authorRole: 'vro',
        content: 'Village records checked. Adangal matches ancestral ownership, but cousins have filed a civil suit copy. Recommend MRO verification of registry document.'
      },
      {
        id: 'rem_03',
        date: '2026-05-17T11:30:00Z',
        authorName: 'Y. Ramanamma (MRO / Tahsildar)',
        authorRole: 'mro',
        content: 'Registration Conflict noted. VRO report reviewed. Sub-registrar has been written to for the verification of the 2025 registration entries.'
      }
    ]
  }
];
