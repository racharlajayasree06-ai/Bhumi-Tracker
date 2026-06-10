import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, Complaint, ComplaintStatus, ComplaintType, ComplaintDocument, Proceeding, Remark, AuditLog, Notification, SurveyRecord, AdminHierarchyNode } from './types';
import { ADMINISTRATIVE_HIERARCHY, MOCK_SURVEY_RECORDS, MOCK_OFFICERS, MOCK_COMPLAINTS } from './seedData';
import { Language, translations } from './translations';

interface StorageContextType {
  currentUser: User | null;
  complaints: Complaint[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  surveyRecords: SurveyRecord[];
  language: Language;
  audioEnabled: boolean;
  timeOffsetDays: number;
  loginCitizen: (aadhaar: string, otp: string) => boolean;
  loginOfficer: (employeeId: string, password: string) => boolean;
  logout: () => void;
  changeLanguage: (lang: Language) => void;
  setAudioEnabled: (enabled: boolean) => void;
  registerComplaint: (data: {
    district: string;
    mandal: string;
    panchayat: string;
    village: string;
    surveyNumber: string;
    type: ComplaintType;
    description: string;
    complainantName: string;
    complainantPhone: string;
    latitude?: number;
    longitude?: number;
  }, files: { name: string; type: string }[]) => string;
  updateStatus: (
    complaintId: string,
    status: ComplaintStatus,
    description: string,
    attachment?: { name: string; type: string; watermark: string }
  ) => void;
  addRemarks: (complaintId: string, content: string) => void;
  toggleTamper: (complaintId: string, docId: string) => void;
  triggerTimeTravel: (days: number) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  searchRecords: (query: string) => any[];
}

const StorageContext = createContext<StorageContextType | undefined>(undefined);

export const StorageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Global States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [surveyRecords, setSurveyRecords] = useState<SurveyRecord[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [timeOffsetDays, setTimeOffsetDays] = useState<number>(0);

  // Initialize DB from LocalStorage or seed data
  useEffect(() => {
    const storedUser = localStorage.getItem('ilscpms_user');
    const storedComplaints = localStorage.getItem('ilscpms_complaints');
    const storedNotifications = localStorage.getItem('ilscpms_notifications');
    const storedAudits = localStorage.getItem('ilscpms_audits');
    const storedSurveys = localStorage.getItem('ilscpms_surveys');
    const storedLang = localStorage.getItem('ilscpms_lang');
    const storedAudio = localStorage.getItem('ilscpms_audio');
    const storedOffset = localStorage.getItem('ilscpms_time_offset');

    if (storedUser) setCurrentUser(JSON.parse(storedUser));
    if (storedLang) setLanguage(storedLang as Language);
    if (storedAudio) setAudioEnabled(JSON.parse(storedAudio));
    if (storedOffset) setTimeOffsetDays(Number(storedOffset));

    // Load or seed complaints
    if (storedComplaints) {
      setComplaints(JSON.parse(storedComplaints));
    } else {
      setComplaints(MOCK_COMPLAINTS);
      localStorage.setItem('ilscpms_complaints', JSON.stringify(MOCK_COMPLAINTS));
    }

    // Load or seed notifications
    if (storedNotifications) {
      setNotifications(JSON.parse(storedNotifications));
    } else {
      const initialNotifs: Notification[] = [
        {
          id: 'notif_init',
          date: new Date().toISOString(),
          message: 'Welcome to ILSCPMS AP Portal. System status normal.',
          type: 'info',
          read: false,
          audioPlayed: true
        }
      ];
      setNotifications(initialNotifs);
      localStorage.setItem('ilscpms_notifications', JSON.stringify(initialNotifs));
    }

    // Load or seed audits
    if (storedAudits) {
      setAuditLogs(JSON.parse(storedAudits));
    } else {
      const initialAudits: AuditLog[] = [
        {
          id: 'aud_init',
          date: new Date().toISOString(),
          user: 'SYSTEM',
          role: 'admin',
          action: 'DB_INITIALIZATION',
          details: 'Secure databases seeded and active.',
          ip: '10.240.12.188',
          status: 'SUCCESS'
        }
      ];
      setAuditLogs(initialAudits);
      localStorage.setItem('ilscpms_audits', JSON.stringify(initialAudits));
    }

    // Load or seed surveys
    if (storedSurveys) {
      setSurveyRecords(JSON.parse(storedSurveys));
    } else {
      setSurveyRecords(MOCK_SURVEY_RECORDS);
      localStorage.setItem('ilscpms_surveys', JSON.stringify(MOCK_SURVEY_RECORDS));
    }
  }, []);

  // Save changes helper
  const saveComplaints = (newComplaints: Complaint[]) => {
    setComplaints(newComplaints);
    localStorage.setItem('ilscpms_complaints', JSON.stringify(newComplaints));
  };

  const saveNotifications = (newNotifs: Notification[]) => {
    setNotifications(newNotifs);
    localStorage.setItem('ilscpms_notifications', JSON.stringify(newNotifs));
  };

  const saveAuditLogs = (newAudits: AuditLog[]) => {
    setAuditLogs(newAudits);
    localStorage.setItem('ilscpms_audits', JSON.stringify(newAudits));
  };

  // Audit Log helper
  const logAction = (
    user: string,
    role: string,
    action: string,
    details: string,
    status: 'SUCCESS' | 'WARNING' | 'FAILED'
  ) => {
    const newAudit: AuditLog = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: getSimulatedNow().toISOString(),
      user,
      role,
      action,
      details,
      ip: `192.168.12.${Math.floor(Math.random() * 254) + 1}`,
      status
    };
    const updated = [newAudit, ...auditLogs];
    saveAuditLogs(updated);
  };

  // Get current simulated datetime based on Time Travel Offset
  const getSimulatedNow = (): Date => {
    const now = new Date();
    if (timeOffsetDays > 0) {
      now.setDate(now.getDate() + timeOffsetDays);
    }
    return now;
  };

  // Voice Speech Synthesizer
  const playVoiceAlert = (text: string) => {
    if (!audioEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel(); // cancel any active speaking
    const msg = new SpeechSynthesisUtterance(text);
    // Find AP / Indian accent if possible, otherwise default
    const voices = window.speechSynthesis.getVoices();
    const indVoice = voices.find(v => v.lang.includes('IN') || v.lang.includes('en-GB'));
    if (indVoice) msg.voice = indVoice;
    msg.rate = 0.9;
    window.speechSynthesis.speak(msg);
  };

  // In-app Notification helper
  const addNotification = (message: string, type: 'info' | 'success' | 'warning' | 'error') => {
    const newNotif: Notification = {
      id: `NTF-${Date.now()}`,
      date: getSimulatedNow().toISOString(),
      message,
      type,
      read: false,
      audioPlayed: false
    };
    saveNotifications([newNotif, ...notifications]);
    
    // Play the physical voice prompt requested in spec
    if (audioEnabled) {
      playVoiceAlert('Important Revenue Department Message');
    }
  };

  // Demo Citizen Login (Aadhaar: 123456789012, OTP: 123456)
  const loginCitizen = (aadhaar: string, otp: string): boolean => {
    const cleanAadhaar = aadhaar.replace(/\s/g, '');
    if (cleanAadhaar === '123456789012' && otp === '123456') {
      const citizenUser: User = {
        id: 'citizen_1234',
        name: 'Koppisetti Satyanarayana',
        role: 'citizen',
        aadhaar: '123456789012',
        status: 'Active',
        postingDetails: 'Registered Land Owner (Vanapalli)'
      };
      setCurrentUser(citizenUser);
      
      localStorage.setItem('ilscpms_user', JSON.stringify(citizenUser));

      logAction('Koppisetti Satyanarayana', 'citizen', 'LOGIN_AADHAAR', 'Citizen verified Aadhaar and OTP successfully.', 'SUCCESS');
      addNotification('Citizen login authenticated via Aadhaar OTP simulation.', 'success');
      return true;
    }
    logAction(aadhaar || 'UNKNOWN', 'citizen', 'LOGIN_AADHAAR_FAIL', `Aadhaar login attempt failed. Aadhaar: ${aadhaar}, OTP: ${otp}`, 'FAILED');
    return false;
  };

  // Demo Officer Login
  const loginOfficer = (employeeId: string, password: string): boolean => {
    const officer = MOCK_OFFICERS.find(o => o.id === employeeId);
    if (officer && password === 'password') {
      if (officer.status !== 'Active') {
        logAction(employeeId, 'officer', 'LOGIN_OFFICER_INACTIVE', 'Blocked login attempt of inactive employee', 'WARNING');
        return false;
      }
      setCurrentUser(officer);
      localStorage.setItem('ilscpms_user', JSON.stringify(officer));
      logAction(officer.name, officer.role, 'LOGIN_OFFICER', `Officer logged in successfully. employeeId: ${employeeId}`, 'SUCCESS');
      addNotification(`Officer ${officer.name} logged in successfully.`, 'success');
      return true;
    }
    logAction(employeeId || 'UNKNOWN', 'officer', 'LOGIN_OFFICER_FAIL', `Officer login credentials invalid. employeeId: ${employeeId}`, 'FAILED');
    return false;
  };

  // Logout
  const logout = () => {
    if (currentUser) {
      logAction(currentUser.name, currentUser.role, 'LOGOUT', 'User logged out of session.', 'SUCCESS');
    }
    setCurrentUser(null);
    
    localStorage.removeItem('ilscpms_user');
    // Removed demo view_role storage
  };

  // Language change
  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('ilscpms_lang', lang);
    logAction(currentUser?.name || 'GUEST', currentUser?.role || 'citizen', 'CHANGE_LANGUAGE', `Language preference changed to ${lang}`, 'SUCCESS');
  };

  // Register Complaint (Citizen action)
  const registerComplaint = (
    data: {
      district: string;
      mandal: string;
      panchayat: string;
      village: string;
      surveyNumber: string;
      type: ComplaintType;
      description: string;
      complainantName: string;
      complainantPhone: string;
      latitude?: number;
      longitude?: number;
    },
    files: { name: string; type: string }[]
  ): string => {
    const cmpId = `CMP-2026-EG${Math.floor(Math.random() * 900) + 100}`;
    const nowStr = getSimulatedNow().toISOString();
    
    // Generate secure documents list
    const documents: ComplaintDocument[] = files.map((f, i) => ({
      id: `doc_${Date.now()}_${i}`,
      name: f.name,
      type: f.type,
      uploadedBy: `Citizen (${data.complainantName})`,
      uploadedAt: nowStr,
      signature: `SIG_CITIZEN_${data.complainantName.substring(0, 4).toUpperCase()}_${Math.floor(Math.random() * 89999 + 10000)}`,
      checksum: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      version: 1,
      watermark: 'AP REVENUE DEPT - CITIZEN SUBMITTED',
      isTampered: false
    }));

    const newComplaint: Complaint = {
      id: cmpId,
      surveyNumber: data.surveyNumber,
      district: data.district,
      mandal: data.mandal,
      panchayat: data.panchayat,
      village: data.village,
      complainantName: data.complainantName,
      complainantAadhaar: currentUser?.aadhaar || '123456789012',
      complainantPhone: data.complainantPhone,
      type: data.type,
      description: data.description,
      status: 'New',
      createdAt: nowStr,
      updatedAt: nowStr,
      lastActionAt: nowStr,
      documents,
      proceedings: [
        {
          id: `prc_${Date.now()}_init`,
          date: nowStr,
          action: 'Complaint Registered',
          description: `Citizen registered complaint of type ${data.type} for Survey No ${data.surveyNumber}. Coordinates: ${data.latitude || 16.7135}, ${data.longitude || 81.8972}`,
          officerName: 'AP Revenue Portal',
          officerRole: 'System',
          digitalSignature: 'PORTAL_AUTO_SIGN_2026_001'
        },
        {
          id: `prc_${Date.now()}_assign`,
          date: nowStr,
          action: 'Assigned to VRO',
          description: `Automatically routed to Srinivasa Rao (VRO, ${data.village} village jurisdiction) for records verification and land inspection.`,
          officerName: 'Portal Router',
          officerRole: 'System',
          digitalSignature: 'PORTAL_AUTO_SIGN_2026_002'
        }
      ],
      remarks: [],
      latitude: data.latitude || 16.7135,
      longitude: data.longitude || 81.8972
    };

    saveComplaints([newComplaint, ...complaints]);
    logAction(data.complainantName, 'citizen', 'REGISTER_COMPLAINT', `Complaint ${cmpId} registered for Survey ${data.surveyNumber}`, 'SUCCESS');
    addNotification(`New Land Dispute Complaint registered: ${cmpId}`, 'success');

    // Update survey record dispute count
    const updatedSurveys = surveyRecords.map(s => {
      if (s.surveyNumber === data.surveyNumber && s.village === data.village) {
        return { ...s, activeDisputes: s.activeDisputes + 1 };
      }
      return s;
    });
    setSurveyRecords(updatedSurveys);
    localStorage.setItem('ilscpms_surveys', JSON.stringify(updatedSurveys));

    return cmpId;
  };

  // Update Status / Step in workflow (VRO report, MRO action, RDO action, Collector action)
  const updateStatus = (
    complaintId: string,
    status: ComplaintStatus,
    description: string,
    attachment?: { name: string; type: string; watermark: string }
  ) => {
    const nowStr = getSimulatedNow().toISOString();
    const updated = complaints.map(c => {
      if (c.id === complaintId) {
        const docs = [...c.documents];
        if (attachment) {
          docs.push({
            id: `doc_${Date.now()}`,
            name: attachment.name,
            type: attachment.type,
            uploadedBy: `${currentUser?.name} (${currentUser?.role.toUpperCase()})`,
            uploadedAt: nowStr,
            signature: `SIG_OFFICER_${currentUser?.role.toUpperCase()}_${Math.floor(Math.random() * 89999 + 10000)}`,
            checksum: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
            version: 1,
            watermark: attachment.watermark,
            isTampered: false
          });
        }

        const newProceeding: Proceeding = {
          id: `prc_${Date.now()}`,
          date: nowStr,
          action: status,
          description,
          officerName: currentUser?.name || 'System',
          officerRole: currentUser?.role || 'System',
          digitalSignature: `SIG_${currentUser?.role.toUpperCase()}_AUTH_${Math.floor(Math.random() * 89999 + 10000)}`
        };

        return {
          ...c,
          status,
          updatedAt: nowStr,
          lastActionAt: nowStr,
          documents: docs,
          proceedings: [...c.proceedings, newProceeding]
        };
      }
      return c;
    });

    saveComplaints(updated);
    logAction(currentUser?.name || 'SYSTEM', currentUser?.role || 'admin', 'UPDATE_COMPLAINT_STATUS', `Updated Complaint ${complaintId} to ${status}.`, 'SUCCESS');
    addNotification(`Complaint ${complaintId} status updated to: ${status}`, 'info');
  };

  // Add Remark (Higher remarks display above lower, lower visible upward)
  const addRemarks = (complaintId: string, content: string) => {
    const nowStr = getSimulatedNow().toISOString();
    const updated = complaints.map(c => {
      if (c.id === complaintId) {
        const newRemark: Remark = {
          id: `rem_${Date.now()}`,
          date: nowStr,
          authorName: currentUser?.name || 'Unknown Officer',
          authorRole: currentUser?.role || 'citizen',
          content
        };
        return {
          ...c,
          remarks: [...c.remarks, newRemark],
          lastActionAt: nowStr
        };
      }
      return c;
    });

    saveComplaints(updated);
    logAction(currentUser?.name || 'SYSTEM', currentUser?.role || 'admin', 'ADD_REMARK', `Added official comment on Complaint ${complaintId}`, 'SUCCESS');
    addNotification(`New official remarks added to complaint ${complaintId}`, 'info');
  };

  // Toggle Tamper simulation (for demonstrating Document Security Audit logs)
  const toggleTamper = (complaintId: string, docId: string) => {
    const updated = complaints.map(c => {
      if (c.id === complaintId) {
        const docs = c.documents.map(d => {
          if (d.id === docId) {
            const nextTamper = !d.isTampered;
            logAction(
              currentUser?.name || 'DEMO_USER',
              currentUser?.role || 'admin',
              nextTamper ? 'TAMPER_ALERT_TRIGGERED' : 'TAMPER_ALERT_RESOLVED',
              `Document '${d.name}' integrity test. Tamper status set to ${nextTamper}.`,
              nextTamper ? 'WARNING' : 'SUCCESS'
            );
            if (nextTamper) {
              addNotification(`CRITICAL: Tamper alert triggered on file ${d.name} for complaint ${complaintId}!`, 'error');
            } else {
              addNotification(`Security: Restored integrity of file ${d.name} in complaint ${complaintId}.`, 'success');
            }
            return { ...d, isTampered: nextTamper };
          }
          return d;
        });
        return { ...c, documents: docs };
      }
      return c;
    });
    saveComplaints(updated);
  };

  // Time Travel Simulator (+7, +15, +30 days) and Auto-Escalation Engine
  const triggerTimeTravel = (days: number) => {
    const nextOffset = timeOffsetDays + days;
    setTimeOffsetDays(nextOffset);
    localStorage.setItem('ilscpms_time_offset', String(nextOffset));

    logAction('ADMIN', 'admin', 'SIMULATE_TIME_TRAVEL', `Fast-forwarded administrative calendar by +${days} days. Total Offset: ${nextOffset} days.`, 'WARNING');

    // Run auto-escalation check
    // We deduct 'days' from complaint lastActionAt OR we virtually age all active complaints
    // Let's iterate through all complaints. If not resolved/closed, we calculate how many virtual days
    // have passed since their lastActionAt.
    // For prototyping, we can aging their timestamps (subtract days from creation and lastActionAt) to simulate
    // inactivity, then run the escalation rules:
    // 7 days -> escalate to MRO
    // 15 days -> escalate to RDO
    // 30 days -> escalate to Collector

    const updatedComplaints = complaints.map(c => {
      if (c.status === 'Resolved' || c.status === 'Closed') return c;

      // Adjust complaint dates to be 'days' older, to simulate elapsed time
      const createdDate = new Date(c.createdAt);
      createdDate.setDate(createdDate.getDate() - days);
      const updatedDate = new Date(c.updatedAt);
      updatedDate.setDate(updatedDate.getDate() - days);
      const lastActionDate = new Date(c.lastActionAt);
      lastActionDate.setDate(lastActionDate.getDate() - days);

      let status = c.status;
      const proceedings = [...c.proceedings];
      let escalationRemark = '';

      // Calculate how many days have elapsed from updated lastActionDate to current simulated time
      const simulatedNow = new Date();
      simulatedNow.setDate(simulatedNow.getDate() + nextOffset);
      const diffMs = simulatedNow.getTime() - lastActionDate.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      let updatedLastAction = lastActionDate.toISOString();

      if (diffDays >= 30 && status !== 'Escalated to Collector') {
        status = 'Escalated to Collector';
        updatedLastAction = simulatedNow.toISOString();
        proceedings.push({
          id: `prc_esc_coll_${Date.now()}`,
          date: updatedLastAction,
          action: 'Auto-Escalated to Collector',
          description: `Auto-escalation triggered: Case unresolved for 30+ days. Escalated to District Collector for monitoring and direct intervention.`,
          officerName: 'System Auto-Escalator',
          officerRole: 'admin',
          digitalSignature: 'SYSTEM_ESC_SIG_COLL'
        });
        escalationRemark = 'Auto-escalated to District Collector due to 30 days of inactivity.';
      } else if (diffDays >= 15 && diffDays < 30 && !['Escalated to RDO', 'Escalated to Collector'].includes(status)) {
        status = 'Escalated to RDO';
        updatedLastAction = simulatedNow.toISOString();
        proceedings.push({
          id: `prc_esc_rdo_${Date.now()}`,
          date: updatedLastAction,
          action: 'Auto-Escalated to RDO',
          description: `Auto-escalation triggered: Case unresolved at Mandal level for 15+ days. Escalated to Divisional level (RDO).`,
          officerName: 'System Auto-Escalator',
          officerRole: 'admin',
          digitalSignature: 'SYSTEM_ESC_SIG_RDO'
        });
        escalationRemark = 'Auto-escalated to RDO due to 15 days of inactivity.';
      } else if (diffDays >= 7 && diffDays < 15 && ['New', 'Under Verification'].includes(status)) {
        status = 'Forwarded to MRO';
        updatedLastAction = simulatedNow.toISOString();
        proceedings.push({
          id: `prc_esc_mro_${Date.now()}`,
          date: updatedLastAction,
          action: 'Auto-Escalated to MRO',
          description: `Auto-escalation triggered: Case unresolved at Village level for 7+ days. Escalated to Mandal Revenue Officer (Tahsildar).`,
          officerName: 'System Auto-Escalator',
          officerRole: 'admin',
          digitalSignature: 'SYSTEM_ESC_SIG_MRO'
        });
        escalationRemark = 'Auto-escalated to MRO due to 7 days of inactivity.';
      }

      if (escalationRemark) {
        addNotification(`Complaint ${c.id} auto-escalated: ${escalationRemark}`, 'warning');
        return {
          ...c,
          status,
          createdAt: createdDate.toISOString(),
          updatedAt: updatedLastAction,
          lastActionAt: updatedLastAction,
          proceedings,
          remarks: escalationRemark 
            ? [...c.remarks, {
                id: `rem_esc_${Date.now()}`,
                date: updatedLastAction,
                authorName: 'System Escalator',
                authorRole: 'admin' as UserRole,
                content: escalationRemark
              }]
            : c.remarks
        };
      }

      // If no escalation, we just update the dates to be older
      return {
        ...c,
        createdAt: createdDate.toISOString(),
        updatedAt: updatedDate.toISOString(),
        lastActionAt: lastActionDate.toISOString()
      };
    });

    saveComplaints(updatedComplaints);
    addNotification(`Administrative calendar advanced by +${days} days. Checked auto-escalation rules.`, 'info');
  };

  const markNotificationRead = (id: string) => {
    const updated = notifications.map(n => (n.id === id ? { ...n, read: true } : n));
    saveNotifications(updated);
  };

  const clearNotifications = () => {
    saveNotifications([]);
  };

  // Search survey records / complaints
  const searchRecords = (query: string): any[] => {
    if (!query) return [];
    const lower = query.toLowerCase();
    const records = surveyRecords.filter(
      r =>
        r.surveyNumber.toLowerCase().includes(lower) ||
        r.ownerName.toLowerCase().includes(lower) ||
        r.village.toLowerCase().includes(lower) ||
        r.mandal.toLowerCase().includes(lower)
    );
    const cmps = complaints.filter(
      c =>
        c.id.toLowerCase().includes(lower) ||
        c.surveyNumber.toLowerCase().includes(lower) ||
        c.complainantName.toLowerCase().includes(lower) ||
        c.village.toLowerCase().includes(lower)
    );
    return [...records.map(r => ({ ...r, searchType: 'survey' })), ...cmps.map(c => ({ ...c, searchType: 'complaint' }))];
  };

  return React.createElement(
    StorageContext.Provider,
    {
      value: {
        currentUser,
        complaints,
        notifications,
        auditLogs,
        surveyRecords,
        language,
        audioEnabled,
        timeOffsetDays,
        loginCitizen,
        loginOfficer,
        logout,
        changeLanguage,
        setAudioEnabled,
        registerComplaint,
        updateStatus,
        addRemarks,
        toggleTamper,
        triggerTimeTravel,
        markNotificationRead,
        clearNotifications,
        searchRecords
      }
    },
    children
  );
};

export const useStorage = () => {
  const context = useContext(StorageContext);
  if (!context) throw new Error('useStorage must be used within a StorageProvider');
  return context;
};
