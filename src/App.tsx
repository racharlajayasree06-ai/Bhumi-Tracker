import React, { useState } from 'react';
import { useStorage } from './store';
import citizenAvatar from './assets/images/profiles/citizen.png';
import vroAvatar from './assets/images/profiles/vro.png';
import mroAvatar from './assets/images/profiles/mro.png';
import rdoAvatar from './assets/images/profiles/rdo.png';
import collectorAvatar from './assets/images/profiles/collector.png';
import adminAvatar from './assets/images/profiles/admin.png';

const roleAvatars: Record<string, string> = {
  citizen: citizenAvatar,
  vro: vroAvatar,
  mro: mroAvatar,
  rdo: rdoAvatar,
  collector: collectorAvatar,
  admin: adminAvatar
};


import { translations, Language } from './translations';
import { Complaint, ComplaintType, ComplaintStatus, SurveyRecord, AuditLog } from './types';
import { ADMINISTRATIVE_HIERARCHY } from './seedData';

export default function App() {
  const {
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
  } = useStorage();

  // Local UI State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const role = currentUser?.role || 'citizen';
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  
  // Login Forms
  const [loginMode, setLoginMode] = useState<'citizen' | 'officer'>('citizen');
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [empIdInput, setEmpIdInput] = useState('');
  const [empPasswordInput, setEmpPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Complaint Form state
  const [formDistrict, setFormDistrict] = useState('');
  const [formMandal, setFormMandal] = useState('');
  const [formPanchayat, setFormPanchayat] = useState('');
  const [formVillage, setFormVillage] = useState('');
  const [formSurveyNo, setFormSurveyNo] = useState('');
  const [formType, setFormType] = useState<ComplaintType>('Boundary Dispute');
  const [formDesc, setFormDesc] = useState('');
  const [formComplainant, setFormComplainant] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; type: string }[]>([]);
  const [customFileText, setCustomFileText] = useState('');

  // Action desk state
  const [actionRemark, setActionRemark] = useState('');
  const [selectedSurveyor, setSelectedSurveyor] = useState('Revenue Division Survey Team A');
  const [actionFileText, setActionFileText] = useState('');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Notification panel open
  const [notifOpen, setNotifOpen] = useState(false);

  // Localization translator helper
  const t = (key: keyof typeof translations.en) => {
    return translations[language][key] || translations.en[key];
  };

  // Switch tabs & reset detail view
  const switchTab = (tab: string) => {
    setActiveTab(tab);
    setSelectedComplaintId(null);
    setSearchQuery('');
    setSearchResults([]);
  };

  // Send mock OTP
  const handleSendOtp = () => {
    if (aadhaarInput.replace(/\s/g, '').length !== 12) {
      setLoginError('Aadhaar number must be exactly 12 digits.');
      return;
    }
    setOtpSent(true);
    setLoginError('');
    setOtpInput('123456'); // Prepopulate mock OTP for easy logging in
  };

  // Perform Citizen/Officer log-in
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (loginMode === 'citizen') {
      const success = loginCitizen(aadhaarInput, otpInput);
      if (!success) {
        setLoginError('Invalid Aadhaar or OTP. Use Aadhaar: 123456789012 and OTP: 123456.');
      } else {
        switchTab('dashboard');
      }
    } else {
      const success = loginOfficer(empIdInput, empPasswordInput);
      if (!success) {
        setLoginError('Invalid Officer credentials. Check employee status/posting assignment.');
      } else {
        switchTab('dashboard');
      }
    }
  };

  // Demo credential filler removed

  // Add mock file to upload list
  const handleAddMockFile = () => {
    if (!customFileText) return;
    const isPdf = customFileText.toLowerCase().endsWith('.pdf');
    setUploadedFiles([...uploadedFiles, { name: customFileText, type: isPdf ? 'application/pdf' : 'image/jpeg' }]);
    setCustomFileText('');
  };

  // Submit Complaint
  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDistrict || !formMandal || !formPanchayat || !formVillage || !formSurveyNo || !formDesc || !formComplainant || !formPhone) {
      alert('Please fill out all required fields.');
      return;
    }
    
    // Auto populate mock coordinate inside bounds
    const lat = 16.7130 + (Math.random() * 0.01);
    const lon = 81.8960 + (Math.random() * 0.01);

    const cmpId = registerComplaint({
      district: formDistrict,
      mandal: formMandal,
      panchayat: formPanchayat,
      village: formVillage,
      surveyNumber: formSurveyNo,
      type: formType,
      description: formDesc,
      complainantName: formComplainant,
      complainantPhone: formPhone,
      latitude: Number(lat.toFixed(4)),
      longitude: Number(lon.toFixed(4))
    }, uploadedFiles.length > 0 ? uploadedFiles : [{ name: 'Ownership_Title_Doc.pdf', type: 'application/pdf' }]);

    // Clear form
    setFormSurveyNo('');
    setFormDesc('');
    setUploadedFiles([]);
    alert(`Complaint successfully registered! Ticket ID: ${cmpId}`);
    setSelectedComplaintId(cmpId);
    switchTab('dashboard');
  };

  // Search Handler
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const results = searchRecords(searchQuery);
    setSearchResults(results);
  };

  // Render Login Screen if not authenticated
  if (!currentUser) {
    return (
      <div className="app-container">
        {/* Banner */}
        <header className="ap-gov-banner">
          <div className="ap-logo-section">
            <div className="emblem-placeholder">AP</div>
            <div className="ap-title-text">
              <h1>{t('title')}</h1>
              <p>{t('apGovt')} • {t('deptName')}</p>
            </div>
          </div>
          <div className="ap-header-controls">
            <div className="lang-selector">
              <button className={`lang-btn ${language === 'en' ? 'active' : ''}`} onClick={() => changeLanguage('en')}>EN</button>
              <button className={`lang-btn ${language === 'te' ? 'active' : ''}`} onClick={() => changeLanguage('te')}>తెలుగు</button>
              <button className={`lang-btn ${language === 'hi' ? 'active' : ''}`} onClick={() => changeLanguage('hi')}>हिन्दी</button>
            </div>
          </div>
        </header>

        {/* Auth Body */}
        <main className="auth-page">
          <div className="auth-card">
            <div className="auth-showcase-panel">
              <div>
                <span className="badge badge-new" style={{ marginBottom: '1rem' }}>Secure Portal</span>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#D4AF37' }}>Andhra Pradesh</h2>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 400, color: '#CBD5E1', marginTop: '0.25rem' }}>Integrated Land Registry & Survey Grievances</h3>
                <p style={{ marginTop: '1.5rem', fontSize: '0.92rem', color: '#94A3B8', lineHeight: 1.6 }}>
                  A secure, role-based workflow platform connecting citizens directly with the Revenue administration. From Village Revenue Officer verification to District Collector reviews, trace grievances with absolute transparency.
                </p>
                {/* Demo credentials UI removed */}
              </div>
            </div>

            <div className="auth-form-panel">
              <div className="auth-tabs">
                <button className={`auth-tab-btn ${loginMode === 'citizen' ? 'active' : ''}`} onClick={() => { setLoginMode('citizen'); setLoginError(''); }}>
                  {t('citizen')}
                </button>
                <button className={`auth-tab-btn ${loginMode === 'officer' ? 'active' : ''}`} onClick={() => { setLoginMode('officer'); setLoginError(''); }}>
                  Officer Login
                </button>
              </div>

              <form onSubmit={handleLoginSubmit}>
                {loginMode === 'citizen' ? (
                  <div>
                    <h4 className="auth-form-title">{t('citizenLogin')}</h4>
                    <p className="auth-form-subtitle">Verify Identity using Aadhaar number and OTP simulation.</p>
                    
                    <div className="form-group">
                      <label className="form-label">{t('aadhaarNumber')}</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 1234 5678 9012"
                        value={aadhaarInput}
                        onChange={(e) => setAadhaarInput(e.target.value)}
                        disabled={otpSent}
                        maxLength={14}
                      />
                    </div>

                    {!otpSent ? (
                      <button type="button" className="submit-btn" onClick={handleSendOtp} style={{ background: 'var(--accent-blue)' }}>
                        {t('getOtp')}
                      </button>
                    ) : (
                      <div className="form-group" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                        <label className="form-label">{t('otp')}</label>
                        <input
                          type="password"
                          className="form-input"
                          placeholder="6 Digit OTP (Demo: 123456)"
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value)}
                          maxLength={6}
                        />
                        <button type="submit" className="submit-btn" style={{ marginTop: '1.25rem' }}>
                          {t('verifyLogin')}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <h4 className="auth-form-title">{t('officerLogin')}</h4>
                    <p className="auth-form-subtitle">Use Employee credentials to log in to Mandal, Division, or District desk.</p>

                    <div className="form-group">
                      <label className="form-label">{t('empId')}</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Employee Username"
                        value={empIdInput}
                        onChange={(e) => setEmpIdInput(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t('password')}</label>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="Password (Demo: password)"
                        value={empPasswordInput}
                        onChange={(e) => setEmpPasswordInput(e.target.value)}
                      />
                    </div>

                    <button type="submit" className="submit-btn">
                      {t('login')}
                    </button>
                  </div>
                )}

                {loginError && (
                  <div style={{ color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 600, marginTop: '1rem', padding: '0.5rem', background: '#FEF2F2', borderRadius: '4px', border: '1px solid #FCA5A5' }}>
                    {loginError}
                  </div>
                )}
              </form>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Active Complaints List
  const getFilteredComplaints = (): Complaint[] => {
    if (role === 'citizen') {
      return complaints.filter(c => c.complainantAadhaar === currentUser?.aadhaar);
    }
    if (role === 'vro') {
      // VRO sees complaints in their village jurisdiction
      return complaints.filter(c => c.village.toLowerCase() === 'vanapalli');
    }
    if (role === 'mro') {
      // MRO sees all Mandal complaints
      return complaints.filter(c => c.mandal.toLowerCase() === 'kottapeta');
    }
    if (role === 'rdo') {
      // RDO sees division complaints (e.g. Kottapeta / Ravulapalem)
      return complaints.filter(c => c.district.toLowerCase() === 'east godavari' && ['escalated to rdo', 'escalated to collector', 'resolved', 'closed'].includes(c.status.toLowerCase()));
    }
    if (role === 'collector') {
      // Collector sees ALL district data
      return complaints;
    }
    if (role === 'admin') {
      return complaints;
    }
    return [];
  };

  const activeComplaintsList = getFilteredComplaints();
  const selectedComplaint = complaints.find(c => c.id === selectedComplaintId) as Complaint;

  // Status mapping
  const getStatusBadge = (status: ComplaintStatus) => {
    switch (status) {
      case 'New': return <span className="badge badge-new">New Complaint</span>;
      case 'Under Verification': return <span className="badge badge-verification">Under VRO Review</span>;
      case 'Inspection Completed': return <span className="badge badge-completed">VRO Inspected</span>;
      case 'Forwarded to MRO': return <span className="badge badge-verification">Pending MRO Decision</span>;
      case 'Re-Survey Ordered': return <span className="badge badge-verification">Re-Survey Scheduled</span>;
      case 'Decision Pending': return <span className="badge badge-verification">Decision Pending</span>;
      case 'Escalated to RDO': return <span className="badge badge-escalated-rdo">Escalated to RDO</span>;
      case 'Escalated to Collector': return <span className="badge badge-escalated-collector">Collector Priority</span>;
      case 'Resolved': return <span className="badge badge-resolved">Resolved</span>;
      case 'Closed': return <span className="badge badge-closed">Closed</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="app-container">
      {/* HEADER BANNER */}
      <header className="ap-gov-banner">
        <div className="ap-logo-section">
          <div className="emblem-placeholder">AP</div>
          <div className="ap-title-text">
            <h1>{t('title')}</h1>
            <p>{t('apGovt')} • {t('deptName')}</p>
          </div>
        </div>

        <div className="ap-header-controls">
          {/* Audio voice toggle */}
          <button className={`audio-toggle-btn ${audioEnabled ? 'active' : ''}`} onClick={() => setAudioEnabled(!audioEnabled)}>
            {audioEnabled ? '🔊 Audio Alerts On' : '🔇 Audio Muted'}
          </button>

          {/* Multilingual button selector */}
          <div className="lang-selector">
            <button className={`lang-btn ${language === 'en' ? 'active' : ''}`} onClick={() => changeLanguage('en')}>EN</button>
            <button className={`lang-btn ${language === 'te' ? 'active' : ''}`} onClick={() => changeLanguage('te')}>తెలుగు</button>
            <button className={`lang-btn ${language === 'hi' ? 'active' : ''}`} onClick={() => changeLanguage('hi')}>हिन्दी</button>
          </div>

          {/* Notification drawer toggle */}
          <div style={{ position: 'relative' }}>
            <button className="notif-toast-bell" onClick={() => setNotifOpen(!notifOpen)}>
              🔔
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="notif-badge-count">
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="notif-dropdown">
                <div className="notif-dropdown-header">
                  <span>{t('notifications')}</span>
                  <button onClick={clearNotifications} style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}>Clear All</button>
                </div>
                <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '1rem', color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.85rem' }}>No new alerts.</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`notif-item ${!n.read ? 'unread' : ''}`} onClick={() => markNotificationRead(n.id)}>
                        {!n.read && <div className="notif-item-dot" />}
                        <div style={{ flex: 1 }}>
                          <p style={{ fontWeight: !n.read ? 600 : 400 }}>{n.message}</p>
                          <span style={{ fontSize: '0.7rem', color: '#64748B' }}>{new Date(n.date).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Logged in employee / citizen badge */}
          <div className="user-badge">
            <img src={roleAvatars[currentUser?.role || 'citizen']} alt="profile" className="user-avatar-img" style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
            <div className="user-badge-text">
              <p className="user-badge-name">{currentUser.name}</p>
              <p className="user-badge-role">{currentUser.employeeId ? `Employee ID: ${currentUser.employeeId}` : t('citizen')}</p>
            </div>
            <button className="logout-icon-btn" onClick={logout} title={t('logout')}>
              🚪
            </button>
          </div>
        </div>
      </header>

      {/* APP WORKFLOW SHELL */}
      <div className="app-main-layout">
        {/* SIDEBAR NAVIGATION */}
        <aside className="app-sidebar">
          <ul className="sidebar-menu">
            <li className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => switchTab('dashboard')}>
              📊 Dashboard Desk
            </li>
            
            {role === 'citizen' && (
              <li className={`sidebar-link ${activeTab === 'new-complaint' ? 'active' : ''}`} onClick={() => switchTab('new-complaint')}>
                ✍️ {t('newComplaint')}
              </li>
            )}

            <li className={`sidebar-link ${activeTab === 'search' ? 'active' : ''}`} onClick={() => switchTab('search')}>
              🔍 {t('search')} records
            </li>

            {role === 'admin' && (
              <li className={`sidebar-link ${activeTab === 'audits' ? 'active' : ''}`} onClick={() => switchTab('audits')}>
                📋 Administrative Audits
              </li>
            )}
          </ul>

          {timeOffsetDays > 0 && (
            <div className="badge badge-verification" style={{ margin: '1rem 0', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left', padding: '10px' }}>
              <strong>Simulated Calendar Offset</strong>
              <span>+{timeOffsetDays} Days Passed</span>
            </div>
          )}

          <div className="sidebar-footer">
            <p>AP Revenue ILSCPMS v1.5</p>
            <p style={{ color: '#475569', fontSize: '0.68rem', marginTop: '4px' }}>Immutable Workflow ledger</p>
          </div>
        </aside>

        {/* CONTENT PANELS */}
        <main className="app-content-body">
          {activeTab === 'dashboard' && (
            <div>
              {/* PAGE TOP WELCOME */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-deep)' }}>
                    {role === 'citizen' && 'Citizen Dashboard Panel'}
                    {role === 'vro' && 'Village Revenue Officer Desk (VRO)'}
                    {role === 'mro' && 'Mandal Tahsildar / MRO Dashboard'}
                    {role === 'rdo' && 'Revenue Divisional Officer (RDO) Dashboard'}
                    {role === 'collector' && 'District Collectorate Monitoring System'}
                    {role === 'admin' && 'Central System Admin Desk'}
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    {role === 'citizen' && 'Register claims, review proceedings, and inspect surveyor comments.'}
                    {role === 'vro' && 'Verify village records and inspect disputes under Vanapalli Panchayat.'}
                    {role === 'mro' && 'Order re-surveys, examine village reports, and issue mandal decisions.'}
                    {role === 'rdo' && 'Monitor divisional resolutions, delayed cases, and execute orders.'}
                    {role === 'collector' && 'Full district statistics, high-priority escalations, and revenue order logs.'}
                    {role === 'admin' && 'Monitor audit records, configure parameters, and simulate escalation rules.'}
                  </p>
                </div>

                {/* Switch tab for citizen */}
                {role === 'citizen' && (
                  <button className="submit-btn" onClick={() => switchTab('new-complaint')} style={{ width: 'auto', padding: '10px 20px', background: 'var(--accent-blue)' }}>
                    + {t('newComplaint')}
                  </button>
                )}
              </div>

              {/* COLLECTOR & ADMINISTRATIVE ANALYTICS WIDGETS */}
              {role === 'collector' && (
                <div className="stat-card-row">
                  <div className="stat-card">
                    <div className="stat-card-info">
                      <h3>Total District Cases</h3>
                      <p>{complaints.length}</p>
                    </div>
                    <div className="stat-card-icon">📁</div>
                  </div>
                  <div className="stat-card escalated">
                    <div className="stat-card-info">
                      <h3>Escalated to Collector</h3>
                      <p>{complaints.filter(c => c.status === 'Escalated to Collector').length}</p>
                    </div>
                    <div className="stat-card-icon" style={{ color: 'var(--danger)', backgroundColor: '#FEF2F2' }}>🚨</div>
                  </div>
                  <div className="stat-card critical">
                    <div className="stat-card-info">
                      <h3>Active Survey Backlogs</h3>
                      <p>{complaints.filter(c => c.status === 'Re-Survey Ordered' || c.status === 'Forwarded to MRO').length}</p>
                    </div>
                    <div className="stat-card-icon" style={{ color: 'var(--warning)', backgroundColor: '#FFFBEB' }}>⏳</div>
                  </div>
                  <div className="stat-card resolved">
                    <div className="stat-card-info">
                      <h3>Total Resolution Rate</h3>
                      <p>{Math.round((complaints.filter(c => c.status === 'Resolved' || c.status === 'Closed').length / (complaints.length || 1)) * 100)}%</p>
                    </div>
                    <div className="stat-card-icon" style={{ color: 'var(--success)', backgroundColor: '#ECFDF5' }}>✅</div>
                  </div>
                </div>
              )}

              {/* TIMELINE TIME TRAVEL SIMULATION PANEL (Admin / Developer) */}
              {(role === 'admin' || currentUser.role === 'admin') && (
                <div className="dev-time-widget">
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#B45309', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    ⌛ Developer Time-Travel Escalation Simulator
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: '#B45309', margin: '4px 0 10px 0' }}>
                    Since auto-escalation rules trigger at 7, 15, and 30 days, click a button to skip calendar days. The system will artificially age active complaints, apply RBAC escalation rules, route them upward, and write audit trails.
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="lang-btn" onClick={() => triggerTimeTravel(8)} style={{ backgroundColor: '#FDE68A', color: '#78350F', border: '1px solid #FCD34D' }}>
                      Fast-Forward +8 Days (Escalate to MRO)
                    </button>
                    <button className="lang-btn" onClick={() => triggerTimeTravel(16)} style={{ backgroundColor: '#FDE68A', color: '#78350F', border: '1px solid #FCD34D' }}>
                      Fast-Forward +16 Days (Escalate to RDO)
                    </button>
                    <button className="lang-btn" onClick={() => triggerTimeTravel(32)} style={{ backgroundColor: '#FDE68A', color: '#78350F', border: '1px solid #FCD34D' }}>
                      Fast-Forward +32 Days (Escalate to Collector)
                    </button>
                  </div>
                </div>
              )}

              {/* DASHBOARD DETAILS OR LIST */}
              <div className="dashboard-grid">
                {/* Left Column: Complaints queue or selected complaint details */}
                <div>
                  {!selectedComplaintId ? (
                    <div className="panel-card">
                      <div className="panel-header">
                        <span className="panel-title">📂 Grievance Queue ({activeComplaintsList.length} Entries)</span>
                        {role !== 'citizen' && (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                            Jurisdiction: {role === 'vro' ? 'Vanapalli Village' : role === 'mro' ? 'Kottapeta Mandal' : 'East Godavari District'}
                          </span>
                        )}
                      </div>

                      {activeComplaintsList.length === 0 ? (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>No Grievance Files Found</p>
                          <p style={{ fontSize: '0.88rem' }}>No complaints are currently pending in this role jurisdiction.</p>
                        </div>
                      ) : (
                        <div className="table-responsive">
                          <table className="custom-table">
                            <thead>
                              <tr>
                                <th>Complaint ID</th>
                                <th>Survey No</th>
                                <th>Village / Mandal</th>
                                <th>Complainant Name</th>
                                <th>Grievance Type</th>
                                <th>Status</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {activeComplaintsList.map(c => (
                                <tr key={c.id}>
                                  <td style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{c.id}</td>
                                  <td><strong>{c.surveyNumber}</strong></td>
                                  <td style={{ fontSize: '0.85rem' }}>{c.village}, {c.mandal}</td>
                                  <td>{c.complainantName}</td>
                                  <td><span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{c.type}</span></td>
                                  <td>{getStatusBadge(c.status)}</td>
                                  <td>
                                    <button className="lang-btn active" onClick={() => setSelectedComplaintId(c.id)} style={{ fontSize: '0.75rem', padding: '4px 10px' }}>
                                      Open File
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* COMPLAINT DETAILED FILE SHEET */
                    <div className="panel-card" style={{ animation: 'fadeIn 0.2s ease-out' }}>
                      <div className="panel-header">
                        <div>
                          <button onClick={() => setSelectedComplaintId(null)} style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>
                            ← Back to Queue
                          </button>
                          <span className="panel-title" style={{ fontSize: '1.35rem' }}>
                            📄 Case File: {selectedComplaint.id}
                          </span>
                        </div>
                        <div>
                          {getStatusBadge(selectedComplaint.status)}
                        </div>
                      </div>

                      {/* Complaint Core Info Card */}
                      <div style={{ background: '#F8FAFC', borderRadius: '8px', padding: '1rem', border: '1px solid var(--border-color)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Complainant</p>
                          <p style={{ fontWeight: 600 }}>{selectedComplaint.complainantName}</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Aadhaar Hash: {selectedComplaint.complainantAadhaar.replace(/.(?=.{4})/g, '*')}</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Contact: {selectedComplaint.complainantPhone}</p>
                        </div>
                        <div>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Land Location</p>
                          <p style={{ fontWeight: 600 }}>Survey No: {selectedComplaint.surveyNumber}</p>
                          <p style={{ fontSize: '0.82rem' }}>Village: {selectedComplaint.village}, {selectedComplaint.mandal} Mandal</p>
                          {selectedComplaint.latitude && (
                            <p style={{ fontSize: '0.75rem', color: '#1B4D3E', fontWeight: 600 }}>📍 GPS: {selectedComplaint.latitude}, {selectedComplaint.longitude}</p>
                          )}
                        </div>
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--primary-deep)' }}>Grievance Description</h4>
                        <p style={{ fontSize: '0.92rem', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: '#FFF' }}>
                          {selectedComplaint.description}
                        </p>
                      </div>

                      {/* OFFICERS WORKFLOW ACTION DESK */}
                      {role !== 'citizen' && selectedComplaint.status !== 'Closed' && selectedComplaint.status !== 'Resolved' && (
                        <div className="panel-card" style={{ background: '#F8FAFC', border: '1px solid var(--border-color)', padding: '1.25rem' }}>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--primary-blue)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                            🛠️ {t('actions')} - {role.toUpperCase()} Desk
                          </h4>

                          {/* VRO Desk actions */}
                          {role === 'vro' && (
                            <div>
                              <div className="form-group">
                                <label className="form-label">{t('addRemarks')}</label>
                                <textarea className="form-input" placeholder="Type field inspection findings, record match check details..." value={actionRemark} onChange={(e) => setActionRemark(e.target.value)} rows={3} />
                              </div>

                              <div className="form-group">
                                <label className="form-label">Upload Inspection Document / Geo-tagged Photo</label>
                                <input type="text" className="form-input" placeholder="Filename e.g. VRO_Inspection_Report.pdf" value={actionFileText} onChange={(e) => setActionFileText(e.target.value)} />
                              </div>

                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button className="submit-btn" style={{ background: 'var(--accent-blue)' }} onClick={() => {
                                  if (!actionRemark) { alert('Remarks are required.'); return; }
                                  // Update state
                                  addRemarks(selectedComplaint.id, actionRemark);
                                  updateStatus(selectedComplaint.id, 'Inspection Completed', 'VRO conducted field inspection and verified land records.', actionFileText ? { name: actionFileText, type: 'application/pdf', watermark: 'VRO VERIFIED - CONFIDENTIAL REPORT' } : undefined);
                                  setActionRemark('');
                                  setActionFileText('');
                                }}>
                                  Save Inspection Findings
                                </button>
                                
                                <button className="submit-btn" style={{ background: 'var(--success)' }} onClick={() => {
                                  if (!actionRemark) { alert('Please write a remarks note to forward.'); return; }
                                  addRemarks(selectedComplaint.id, actionRemark);
                                  updateStatus(selectedComplaint.id, 'Forwarded to MRO', 'VRO uploaded report and forwarded dispute file to Tahsildar / MRO.', actionFileText ? { name: actionFileText, type: 'application/pdf', watermark: 'VRO SIGNED REPORT' } : undefined);
                                  setActionRemark('');
                                  setActionFileText('');
                                }}>
                                  {t('recommendMro')}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* MRO Desk Actions */}
                          {role === 'mro' && (
                            <div>
                              <div className="form-group">
                                <label className="form-label">{t('addRemarks')}</label>
                                <textarea className="form-input" placeholder="Type review notes..." value={actionRemark} onChange={(e) => setActionRemark(e.target.value)} rows={3} />
                              </div>

                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                <button className="submit-btn" style={{ background: 'var(--accent-blue)', flex: 1, minWidth: '200px' }} onClick={() => {
                                  if (!actionRemark) { alert('Remarks are required.'); return; }
                                  addRemarks(selectedComplaint.id, actionRemark);
                                  updateStatus(selectedComplaint.id, 'Re-Survey Ordered', `MRO ordered official physical survey. Assign team: ${selectedSurveyor}`);
                                  setActionRemark('');
                                }}>
                                  {t('orderResurvey')}
                                </button>

                                <button className="submit-btn" style={{ background: 'var(--danger)', flex: 1, minWidth: '200px' }} onClick={() => {
                                  if (!actionRemark) { alert('Remarks are required.'); return; }
                                  addRemarks(selectedComplaint.id, actionRemark);
                                  updateStatus(selectedComplaint.id, 'Escalated to RDO', 'MRO escalated unresolved partition dispute details to RDO Division level.');
                                  setActionRemark('');
                                }}>
                                  {t('forwardRdo')}
                                </button>

                                <button className="submit-btn" style={{ background: 'var(--success)', flex: 1, minWidth: '200px' }} onClick={() => {
                                  if (!actionRemark) { alert('Remarks are required to close case.'); return; }
                                  addRemarks(selectedComplaint.id, actionRemark);
                                  updateStatus(selectedComplaint.id, 'Resolved', 'MRO finalized survey findings, updated land record discrepancies, and resolved dispute.', {
                                    name: 'Mandal_Resolution_Proceedings.pdf',
                                    type: 'application/pdf',
                                    watermark: 'MRO DECISION PROCEEDINGS'
                                  });
                                  setActionRemark('');
                                }}>
                                  {t('issueMroOrder')}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* RDO Desk Actions */}
                          {role === 'rdo' && (
                            <div>
                              <div className="form-group">
                                <label className="form-label">{t('addRemarks')}</label>
                                <textarea className="form-input" placeholder="Type RDO order notes..." value={actionRemark} onChange={(e) => setActionRemark(e.target.value)} rows={3} />
                              </div>

                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button className="submit-btn" style={{ background: 'var(--danger)' }} onClick={() => {
                                  if (!actionRemark) { alert('Remarks are required.'); return; }
                                  addRemarks(selectedComplaint.id, actionRemark);
                                  updateStatus(selectedComplaint.id, 'Escalated to Collector', 'RDO escalated critical survey boundary deadlock to District Collectorate.');
                                  setActionRemark('');
                                }}>
                                  {t('forwardCollector')}
                                </button>

                                <button className="submit-btn" style={{ background: 'var(--success)' }} onClick={() => {
                                  if (!actionRemark) { alert('Remarks are required.'); return; }
                                  addRemarks(selectedComplaint.id, actionRemark);
                                  updateStatus(selectedComplaint.id, 'Closed', 'RDO issued final Revenue division boundary decree, closing complaint.', {
                                    name: 'RDO_Revenue_Division_Decree.pdf',
                                    type: 'application/pdf',
                                    watermark: 'RDO FINAL REVENUE DECREE'
                                  });
                                  setActionRemark('');
                                }}>
                                  {t('issueRdoOrder')}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Collector Desk Actions */}
                          {role === 'collector' && (
                            <div>
                              <div className="form-group">
                                <label className="form-label">Collector Order Remarks (Collector comments appear at the top of the remarks hierarchy)</label>
                                <textarea className="form-input" placeholder="Write Collector Order remarks..." value={actionRemark} onChange={(e) => setActionRemark(e.target.value)} rows={3} />
                              </div>

                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button className="submit-btn" style={{ background: 'var(--success)' }} onClick={() => {
                                  if (!actionRemark) { alert('Order remarks are required.'); return; }
                                  addRemarks(selectedComplaint.id, actionRemark);
                                  updateStatus(selectedComplaint.id, 'Closed', 'Collector issued official District land decree, resolving record mismatch.', {
                                    name: 'Collector_Official_District_Decree.pdf',
                                    type: 'application/pdf',
                                    watermark: 'DISTRICT COLLECTOR - LEGISLATIVE ORDER'
                                  });
                                  setActionRemark('');
                                }}>
                                  {t('issueCollectorOrder')}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* PROCEEDINGS TIMELINE */}
                      <div style={{ marginTop: '2rem' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                          📜 {t('proceedingsTimeline')}
                        </h3>
                        <div className="timeline">
                          {selectedComplaint.proceedings.map((p, idx) => (
                            <div key={p.id} className={`timeline-item ${['resolved', 'closed'].includes(p.action.toLowerCase()) ? 'completed' : p.action.toLowerCase().includes('escalated') ? 'escalated' : ''}`}>
                              <div className="timeline-dot" />
                              <div className="timeline-content">
                                <div className="timeline-date">{new Date(p.date).toLocaleString()}</div>
                                <h4 className="timeline-title">{p.action}</h4>
                                <p className="timeline-desc">{p.description}</p>
                                <div className="timeline-signee">
                                  🛡️ Sealed by: {p.officerName} ({p.officerRole.toUpperCase()}) • <span style={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>{p.digitalSignature}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Remarks Hierarchy & Document Security */}
                <div>
                  {selectedComplaintId ? (
                    <div>
                      {/* REMARKS HIERARCHY */}
                      <div className="panel-card">
                        <div className="panel-header">
                          <span className="panel-title">💬 {t('remarksHierarchy')}</span>
                        </div>
                        {selectedComplaint.remarks.length === 0 ? (
                          <div style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.88rem', textAlign: 'center' }}>
                            No remarks have been posted on this file yet.
                          </div>
                        ) : (
                          <div className="remarks-stack">
                            {/* Sort remarks so higher officers (Collector -> RDO -> MRO -> VRO) appear above lower officers */}
                            {[...selectedComplaint.remarks]
                              .sort((a, b) => {
                                const roleOrder: Record<string, number> = { collector: 4, rdo: 3, mro: 2, vro: 1, admin: 0, citizen: 0 };
                                const orderA = roleOrder[a.authorRole] || 0;
                                const orderB = roleOrder[b.authorRole] || 0;
                                return orderB - orderA; // Descending order: highest role first
                              })
                              .map(rem => (
                                <div key={rem.id} className={`remark-bubble ${rem.authorRole}`}>
                                  <div className="remark-author-row">
                                    <span style={{ color: 'var(--primary-deep)' }}>{rem.authorName}</span>
                                    <span className="remark-author-role" style={{
                                      color: rem.authorRole === 'collector' ? 'var(--danger)' : rem.authorRole === 'rdo' ? 'var(--accent-blue)' : rem.authorRole === 'mro' ? 'var(--warning)' : 'var(--success)'
                                    }}>{rem.authorRole.toUpperCase()}</span>
                                  </div>
                                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                                    {new Date(rem.date).toLocaleString()}
                                  </div>
                                  <p className="remark-content">"{rem.content}"</p>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>

                      {/* DOCUMENT SECURITY PANEL */}
                      <div className="panel-card">
                        <div className="panel-header">
                          <span className="panel-title">🔒 Secure Documents Vault</span>
                        </div>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                          Documents are signed using SHA-256 integrity checkers, encrypted using AES-256, and watermarked at generation. Click "Simulate Tamper" to test visual alarms.
                        </p>
                        
                        {selectedComplaint.documents.map(doc => (
                          <div key={doc.id} className={`document-sec-card ${doc.isTampered ? 'tampered' : ''}`}>
                            <div className="document-watermark-overlay">{doc.watermark}</div>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <strong>📄 {doc.name}</strong>
                              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: doc.isTampered ? 'var(--danger)' : 'var(--success)' }}>
                                {doc.isTampered ? '🚨 INTEGRITY CORRUPTED' : '✅ SECURE'}
                              </span>
                            </div>

                            {doc.isTampered && (
                              <div style={{ margin: '8px 0', padding: '6px', background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', fontSize: '0.75rem', fontWeight: 600, border: '1px solid var(--danger)', borderRadius: '4px' }}>
                                ⚠️ {t('tamperAlert')} Checksum mismatch on file blocks.
                              </div>
                            )}

                            <div className="doc-meta-item">Watermark: <span style={{ color: 'var(--primary-blue)' }}>"{doc.watermark}"</span></div>
                            <div className="doc-meta-item">{t('checksumLabel')}: <span className="doc-meta-value">{doc.checksum.substring(0, 16)}...</span></div>
                            <div className="doc-meta-item">{t('signatureLabel')}: <span className="doc-meta-value">{doc.signature}</span></div>
                            <div className="doc-meta-item">{t('historyLabel')}: <span className="badge badge-closed" style={{ padding: '1px 6px', fontSize: '0.65rem' }}>v{doc.version}.0</span> Uploaded by: {doc.uploadedBy}</div>

                            {/* Demo Tamper buttons */}
                            <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                              <button className="lang-btn" onClick={() => toggleTamper(selectedComplaint.id, doc.id)} style={{ fontSize: '0.72rem', padding: '4px 8px', background: doc.isTampered ? '#ECFDF5' : '#FEF2F2', color: doc.isTampered ? 'var(--success)' : 'var(--danger)', border: doc.isTampered ? '1px solid #A7F3D0' : '1px solid #FCA5A5' }}>
                                {doc.isTampered ? t('restoreDocBtn') : t('simulateTamperBtn')}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* COLLECTOR / ADMIN JURISDICTION CHARTS & STATS */
                    <div>
                      {role === 'collector' && (
                        <div className="panel-card">
                          <div className="panel-header">
                            <span className="panel-title">📈 Resolution & Mandal Performance</span>
                          </div>
                          
                          <div className="chart-container-flex">
                            {/* SVG Bar Chart 1: complaints volume by village */}
                            <div className="custom-chart-wrapper">
                              <h5 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-muted)' }}>Mandal-wise Complaint Load</h5>
                              
                              <div className="bar-chart-row">
                                <span className="bar-chart-label">Kottapeta</span>
                                <div className="bar-chart-track">
                                  <div className="bar-chart-fill" style={{ width: '80%' }}></div>
                                </div>
                                <span className="bar-chart-value">4</span>
                              </div>

                              <div className="bar-chart-row">
                                <span className="bar-chart-label">Ravulapalem</span>
                                <div className="bar-chart-track">
                                  <div className="bar-chart-fill" style={{ width: '40%' }}></div>
                                </div>
                                <span className="bar-chart-value">2</span>
                              </div>

                              <div className="bar-chart-row">
                                <span className="bar-chart-label">Tadepalligudem</span>
                                <div className="bar-chart-track">
                                  <div className="bar-chart-fill" style={{ width: '20%' }}></div>
                                </div>
                                <span className="bar-chart-value">1</span>
                              </div>
                            </div>

                            {/* SVG Bar Chart 2: type distribution */}
                            <div className="custom-chart-wrapper">
                              <h5 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-muted)' }}>Grievance Categories</h5>
                              
                              <div className="bar-chart-row">
                                <span className="bar-chart-label">Boundary Dispute</span>
                                <div className="bar-chart-track">
                                  <div className="bar-chart-fill accent" style={{ width: '60%' }}></div>
                                </div>
                                <span className="bar-chart-value">3</span>
                              </div>

                              <div className="bar-chart-row">
                                <span className="bar-chart-label">Govt Occupation</span>
                                <div className="bar-chart-track">
                                  <div className="bar-chart-fill accent" style={{ width: '40%' }}></div>
                                </div>
                                <span className="bar-chart-value">2</span>
                              </div>

                              <div className="bar-chart-row">
                                <span className="bar-chart-label">Ownership Issue</span>
                                <div className="bar-chart-track">
                                  <div className="bar-chart-fill accent" style={{ width: '40%' }}></div>
                                </div>
                                <span className="bar-chart-value">2</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* QUICK JURISDICTION DIRECTORY */}
                      <div className="panel-card">
                        <div className="panel-header">
                          <span className="panel-title">🏛️ Active Village Directory</span>
                        </div>
                        <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.88rem' }}>
                          <li style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
                            <span><strong>Vanapalli Village</strong></span>
                            <span style={{ color: 'var(--success)' }}>VRO Active</span>
                          </li>
                          <li style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
                            <span><strong>Palivela Village</strong></span>
                            <span style={{ color: 'var(--success)' }}>VRO Active</span>
                          </li>
                          <li style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
                            <span><strong>Ravulapalem Village</strong></span>
                            <span style={{ color: 'var(--text-muted)' }}>Assigned to MRO Desk</span>
                          </li>
                          <li style={{ padding: '8px 0', display: 'flex', justifyContent: 'space-between' }}>
                            <span><strong>Kottapeta Village</strong></span>
                            <span style={{ color: 'var(--text-muted)' }}>Assigned to MRO Desk</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CITIZEN NEW COMPLAINT FORM PANEL */}
          {activeTab === 'new-complaint' && role === 'citizen' && (
            <div className="panel-card" style={{ maxWidth: '850px', margin: '0 auto' }}>
              <div className="panel-header">
                <span className="panel-title">✍️ Submit Land Survey Dispute Complaint (Form-4B)</span>
                <span className="badge badge-new">AP Revenue Dept</span>
              </div>

              <form onSubmit={handleComplaintSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">{t('district')} *</label>
                    <select className="form-select" value={formDistrict} onChange={(e) => { setFormDistrict(e.target.value); setFormMandal(''); setFormPanchayat(''); setFormVillage(''); setFormSurveyNo(''); }} required>
                      <option value="">Select District</option>
                      {ADMINISTRATIVE_HIERARCHY.map(d => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('mandal')} *</label>
                    <select className="form-select" value={formMandal} onChange={(e) => { setFormMandal(e.target.value); setFormPanchayat(''); setFormVillage(''); setFormSurveyNo(''); }} disabled={!formDistrict} required>
                      <option value="">Select Mandal</option>
                      {ADMINISTRATIVE_HIERARCHY.find(d => d.name === formDistrict)?.children?.map(m => (
                        <option key={m.id} value={m.name}>{m.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">{t('panchayat')} *</label>
                    <select className="form-select" value={formPanchayat} onChange={(e) => { setFormPanchayat(e.target.value); setFormVillage(''); setFormSurveyNo(''); }} disabled={!formMandal} required>
                      <option value="">Select Panchayat</option>
                      {ADMINISTRATIVE_HIERARCHY.find(d => d.name === formDistrict)?.children?.find(m => m.name === formMandal)?.children?.map(p => (
                        <option key={p.id} value={p.name}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('village')} *</label>
                    <select className="form-select" value={formVillage} onChange={(e) => { setFormVillage(e.target.value); setFormSurveyNo(''); }} disabled={!formPanchayat} required>
                      <option value="">Select Village</option>
                      {ADMINISTRATIVE_HIERARCHY.find(d => d.name === formDistrict)?.children?.find(m => m.name === formMandal)?.children?.find(p => p.name === formPanchayat)?.children?.map(v => (
                        <option key={v.id} value={v.name}>{v.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">{t('surveyNumber')} *</label>
                    <select className="form-select" value={formSurveyNo} onChange={(e) => setFormSurveyNo(e.target.value)} disabled={!formVillage} required>
                      <option value="">Select Survey No</option>
                      {surveyRecords
                        .filter(s => s.village === formVillage && s.mandal === formMandal)
                        .map(s => (
                          <option key={s.surveyNumber} value={s.surveyNumber}>{s.surveyNumber} ({s.ownerName})</option>
                        ))}
                      {/* Default fallback list for demo simplicity */}
                      {formVillage && <option value="125/2">125/2 (K. Satyanarayana)</option>}
                      {formVillage && <option value="125/3">125/3 (Government grazing land)</option>}
                      {formVillage && <option value="126/1">126/1 (V. Venkateswara Rao)</option>}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('complaintType')} *</label>
                    <select className="form-select" value={formType} onChange={(e) => setFormType(e.target.value as ComplaintType)}>
                      <option value="Boundary Dispute">Boundary Dispute (సరిహద్దు వివాదం)</option>
                      <option value="Encroachment">Encroachment (ఆక్రమణ)</option>
                      <option value="Ownership Issue">Ownership Issue (యాజమాన్య సమస్య)</option>
                      <option value="Illegal Occupation">Illegal Occupation (అక్రమ ఆక్యుపేషన్)</option>
                      <option value="Survey Mismatch">Survey Mismatch (సర్వే వ్యత్యాసం)</option>
                      <option value="Government Land Occupation">Government Land Occupation (ప్రభుత్వ భూమి ఆక్రమణ)</option>
                      <option value="Mutation Issue">Mutation Issue (మ్యుటేషన్ సమస్య)</option>
                      <option value="Registration Conflict">Registration Conflict (రిజిస్ట్రేషన్ వివాదం)</option>
                      <option value="Land Record Error">Land Record Error (భూమి రికార్డు లోపం)</option>
                      <option value="Other">Other (ఇతరాలు)</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Complainant Registered Name *</label>
                    <input type="text" className="form-input" placeholder="Owner Full Name" value={formComplainant} onChange={(e) => setFormComplainant(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile Contact Number *</label>
                    <input type="text" className="form-input" placeholder="10-digit Mobile" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('description')} *</label>
                  <textarea className="form-input" placeholder="Provide details of your boundary discrepancy, encroachment area, etc..." value={formDesc} onChange={(e) => setFormDesc(e.target.value)} rows={4} required />
                </div>

                <div className="form-group" style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <label className="form-label">{t('evidenceUpload')}</label>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input type="text" className="form-input" placeholder="Filename e.g. Land_Patta_Adangal.pdf" value={customFileText} onChange={(e) => setCustomFileText(e.target.value)} />
                    <button type="button" className="lang-btn active" onClick={handleAddMockFile}>Attach File</button>
                  </div>
                  {uploadedFiles.length > 0 && (
                    <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem' }}>
                      {uploadedFiles.map((uf, i) => (
                        <li key={i} style={{ color: 'var(--primary-blue)' }}>📂 {uf.name} ({uf.type})</li>
                      ))}
                    </ul>
                  )}
                </div>

                <button type="submit" className="submit-btn" style={{ marginTop: '1.5rem' }}>
                  {t('submit')}
                </button>
              </form>
            </div>
          )}

          {/* GLOBAL SURVEY RECORDS SEARCH ENGINE */}
          {activeTab === 'search' && (
            <div className="panel-card">
              <div className="panel-header">
                <span className="panel-title">🔍 {t('search')} Land Survey Database (ILSCPMS Search)</span>
              </div>

              <form onSubmit={handleSearch} className="search-bar-container">
                <input
                  type="text"
                  className="form-input"
                  placeholder={t('searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="submit-btn" style={{ width: '120px' }}>
                  {t('search')}
                </button>
              </form>

              {searchResults.length > 0 ? (
                <div className="search-results-box">
                  <h4 style={{ fontSize: '0.92rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Found {searchResults.length} Match Records</h4>
                  <div className="table-responsive">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Record Type</th>
                          <th>Survey Number</th>
                          <th>Village / Mandal</th>
                          <th>Owner / Complainant</th>
                          <th>Extent / Info</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {searchResults.map((res, i) => (
                          <tr key={i}>
                            <td>
                              <span className={`badge ${res.searchType === 'survey' ? 'badge-new' : 'badge-verification'}`}>
                                {res.searchType === 'survey' ? 'Land Record' : 'Complaint'}
                              </span>
                            </td>
                            <td><strong>{res.surveyNumber}</strong></td>
                            <td style={{ fontSize: '0.85rem' }}>{res.village}, {res.mandal}</td>
                            <td>{res.ownerName || res.complainantName}</td>
                            <td>
                              {res.searchType === 'survey' ? `${res.extentAcres} Acres (${res.landClassification})` : `Status: ${res.status}`}
                            </td>
                            <td>
                              {res.searchType === 'complaint' ? (
                                <button className="lang-btn active" onClick={() => { setSelectedComplaintId(res.id); switchTab('dashboard'); }} style={{ fontSize: '0.75rem', padding: '4px 10px' }}>
                                  View Case File
                                </button>
                              ) : (
                                <button className="lang-btn" onClick={() => {
                                  alert(`Owner Name: ${res.ownerName}\nLand Extent: ${res.extentAcres} Acres\nLand Classification: ${res.landClassification}\nLast Survey: ${res.lastSurveyDate}\nActive Dispute: ${res.activeDisputes > 0 ? 'Yes' : 'None'}`);
                                }} style={{ fontSize: '0.75rem', padding: '4px 10px', background: '#F1F5F9', border: '1px solid var(--border-color)', cursor: 'pointer' }}>
                                  Inspect Metadata
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : searchQuery ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  {t('noRecords')} matching "{searchQuery}"
                </div>
              ) : (
                <div style={{ background: '#F8FAFC', borderRadius: '8px', padding: '1.5rem', border: '1px solid var(--border-color)', marginTop: '1rem' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--primary-deep)' }}>Quick Demo Queries to Try:</h4>
                  <ul style={{ paddingLeft: '1.25rem', fontSize: '0.88rem', color: 'var(--text-muted)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <li>🔍 Search "125/2" (To check Satyanarayana's private patta)</li>
                    <li>🔍 Search "125/3" (To check AP Government grazing land)</li>
                    <li>🔍 Search "Palivela" (To inspect village records)</li>
                    <li>🔍 Search "Raju" (To search by citizen name)</li>
                    <li>🔍 Search "CMP" (To retrieve all complaint files)</li>
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* ADMIN AUDIT LOGS PANEL */}
          {activeTab === 'audits' && role === 'admin' && (
            <div className="panel-card">
              <div className="panel-header">
                <span className="panel-title">🛡️ Central System Audit Trail Ledger (AP revenue blockchain simulator)</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 'bold' }}>READ-ONLY IMMUTABLE LOGS</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Every action (Citizen login, VRO uploads, MRO orders, RDO escalations, time travel alterations, and file corruption tests) are signed and locked in-memory with client IP stamps.
              </p>

              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Actor Name</th>
                      <th>Role</th>
                      <th>Action Node</th>
                      <th>Transaction Details</th>
                      <th>Audit Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{new Date(log.date).toLocaleString()}</td>
                        <td><strong>{log.user}</strong></td>
                        <td><span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>{log.role}</span></td>
                        <td><code style={{ background: '#F1F5F9', padding: '2px 6px', borderRadius: '4px', fontSize: '0.78rem' }}>{log.action}</code></td>
                        <td style={{ fontSize: '0.85rem' }}>{log.details}</td>
                        <td>
                          <span style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            backgroundColor: log.status === 'SUCCESS' ? '#ECFDF5' : log.status === 'WARNING' ? '#FFFBEB' : '#FEF2F2',
                            color: log.status === 'SUCCESS' ? 'var(--success)' : log.status === 'WARNING' ? 'var(--warning)' : 'var(--danger)'
                          }}>{log.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>


    </div>
  );
}
