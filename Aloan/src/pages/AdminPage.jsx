import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Chart from 'chart.js/auto';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { API_BASE, adminFetch, clearAdminToken, getAdminToken } from '../config/api';
import { addDays, createDemoState, createEmptyLiveState } from '../data/demoAdminData';

const NAV_TITLES = {
  dashboard: 'Dashboard',
  customers: 'All Customers',
  'add-customer': 'Add New Customer',
  applications: 'Loan Applications',
  verification: 'Document Verification',
  loans: 'Active Loans',
  payments: 'Payments',
  repayment: 'Overdue & Upcoming Repayments',
  reports: 'Reports',
  settings: 'Settings',
};

export default function AdminPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isDemoMode = searchParams.get('demo') === 'true';

  const [authorized, setAuthorized] = useState(() => isDemoMode || Boolean(getAdminToken()));
  const [section, setSection] = useState('dashboard');
  const [state, setState] = useState(() => (isDemoMode ? createDemoState() : createEmptyLiveState()));
  const [toasts, setToasts] = useState([]);

  // Filters & modals
  const [customerQuery, setCustomerQuery] = useState('');
  const [appQuery, setAppQuery] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('All');
  const [selectedApp, setSelectedApp] = useState(null);
  const [selectedDocsApp, setSelectedDocsApp] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentModal, setPaymentModal] = useState({ open: false, loanId: '', amount: '', method: 'EFT', saving: false });
  const [reportType, setReportType] = useState('applications');
  const [newCategory, setNewCategory] = useState('');

  // Add customer manual form
  const today = new Date().toISOString().split('T')[0];
  const [newCust, setNewCust] = useState({
    name: '',
    idNumber: '',
    phone: '',
    email: '',
    studentNo: '',
    loanType: 'Study Essentials',
    amount: '',
    appDate: today,
  });

  const barCanvasRef = useRef(null);
  const donutCanvasRef = useRef(null);
  const barChartRef = useRef(null);
  const donutChartRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const enforceAuth = useCallback(() => {
    if (isDemoMode) {
      setAuthorized(true);
      return true;
    }
    const token = getAdminToken();
    if (!token) {
      setAuthorized(false);
      navigate('/login', { replace: true });
      return false;
    }
    setAuthorized(true);
    return true;
  }, [isDemoMode, navigate]);

  useEffect(() => {
    if (isDemoMode) {
      setState(createDemoState());
      setAuthorized(true);
      return;
    }
    setState(createEmptyLiveState());
    enforceAuth();
  }, [isDemoMode, enforceAuth]);

  // Bfcache Back/Forward protection
  useEffect(() => {
    const onPageShow = (event) => {
      if (!enforceAuth()) return;
      if (event.persisted && !isDemoMode) {
        adminFetch('/admin/verify', { cache: 'no-store' }).catch(() => {
          navigate('/login', { replace: true });
        });
      }
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [enforceAuth, isDemoMode, navigate]);

  const loadLiveData = useCallback(async () => {
    if (isDemoMode || !getAdminToken()) return;
    try {
      const [loansRes, paymentsRes] = await Promise.all([
        adminFetch('/all', { cache: 'no-store' }),
        adminFetch('/payments', { cache: 'no-store' }),
      ]);
      const loansJson = await loansRes.json();
      const payJson = await paymentsRes.json();

      setState((prev) => ({
        ...prev,
        applications:
          loansJson.success && loansJson.loans
            ? loansJson.loans.map((loan) => ({
                id: loan.loan_id,
                name: loan.name,
                email: loan.email,
                student_number: loan.student_number,
                id_number: loan.id_number,
                category: loan.loan_type,
                amount: parseFloat(loan.amount) || 0,
                date: loan.created_at ? loan.created_at.split('T')[0] : today,
                status: loan.status || 'Pending',
                due_date: loan.due_date || null,
                doc_id: loan.doc_id,
                doc_student_card: loan.doc_student_card,
                doc_reg: loan.doc_reg,
                doc_bank: loan.doc_bank,
              }))
            : prev.applications,
        payments: payJson.success && payJson.payments ? payJson.payments : prev.payments,
      }));
    } catch (err) {
      if (err.message === 'UNAUTHORIZED') {
        navigate('/login', { replace: true });
      }
    }
  }, [isDemoMode, navigate, today]);

  useEffect(() => {
    if (isDemoMode || !authorized) return;
    loadLiveData();
    const timer = setInterval(loadLiveData, 5000);
    return () => clearInterval(timer);
  }, [isDemoMode, authorized, loadLiveData]);

  // Dashboard metrics
  const metrics = useMemo(() => {
    const apps = state.applications || [];
    const payments = state.payments || [];
    const interest = state.settings?.interest || 35;

    const totalApps = apps.length;
    const pending = apps.filter((a) => a.status === 'Pending').length;
    const active = apps.filter((a) => a.status === 'Approved').length;
    const overdue = apps.filter((a) => a.status === 'Overdue').length;
    const paidToday = payments
      .filter((p) => p.date === today)
      .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    const totalLent = apps
      .filter((a) => a.status === 'Approved')
      .reduce((sum, a) => sum + (parseFloat(a.amount) || 0), 0);
    const totalRecovered = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    const totalInvested = 1250;
    const availableBalance = totalInvested - totalLent + totalRecovered;
    const expectedProfit = totalLent * (interest / 100);

    return {
      totalApps,
      pending,
      active,
      overdue,
      paidToday,
      totalLent,
      totalRecovered,
      totalInvested,
      availableBalance,
      expectedProfit,
    };
  }, [state, today]);

  // Charts
  useEffect(() => {
    if (!authorized || section !== 'dashboard') return;
    if (!barCanvasRef.current || !donutCanvasRef.current) return;

    const apps = state.applications || [];
    const monthsCount = [0, 0, 0, 0, 0, 0];
    const currentMonth = new Date().getMonth();
    const monthLabels = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(currentMonth - i);
      monthLabels.push(d.toLocaleString('default', { month: 'short' }));
    }

    apps.forEach((a) => {
      const d = new Date(a.date);
      if (Number.isNaN(d.getTime())) return;
      let diff = currentMonth - d.getMonth();
      if (diff < 0) diff += 12;
      if (diff < 6) monthsCount[5 - diff] += 1;
    });

    if (barChartRef.current) barChartRef.current.destroy();
    barChartRef.current = new Chart(barCanvasRef.current, {
      type: 'bar',
      data: {
        labels: monthLabels,
        datasets: [
          {
            label: 'Applications',
            data: monthsCount,
            backgroundColor: '#1e2a78',
            borderRadius: 6,
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });

    const counts = {};
    apps.forEach((a) => {
      const cat = a.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    if (donutChartRef.current) donutChartRef.current.destroy();
    donutChartRef.current = new Chart(donutCanvasRef.current, {
      type: 'doughnut',
      data: {
        labels: Object.keys(counts),
        datasets: [
          {
            data: Object.values(counts),
            backgroundColor: ['#1e2a78', '#00c5d4', '#10b981', '#f59e0b', '#ef4444'],
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });

    return () => {
      if (barChartRef.current) barChartRef.current.destroy();
      if (donutChartRef.current) donutChartRef.current.destroy();
    };
  }, [authorized, section, state.applications]);

  const customersList = useMemo(() => {
    const map = {};
    (state.applications || []).forEach((app) => {
      const key = app.student_number || app.email || app.name || app.id;
      if (!map[key]) {
        map[key] = {
          uniqueKey: key,
          studentNo: app.student_number || 'N/A',
          name: app.name || 'Unknown',
          idNumber: app.id_number || 'N/A',
          email: app.email || 'N/A',
          activeLoans: 0,
          status: app.status || 'Pending',
          apps: [],
        };
      }
      map[key].apps.push(app);
      if (app.status === 'Approved') map[key].activeLoans += 1;
    });
    const q = customerQuery.trim().toLowerCase();
    return Object.values(map).filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.studentNo.toLowerCase().includes(q) ||
        c.idNumber.toLowerCase().includes(q)
    );
  }, [state.applications, customerQuery]);

  const filteredApplications = useMemo(() => {
    const q = appQuery.trim().toLowerCase();
    return (state.applications || []).filter((a) => {
      const matchesStatus = appStatusFilter === 'All' || a.status === appStatusFilter;
      const matchesQuery =
        !q ||
        (a.name || '').toLowerCase().includes(q) ||
        (a.id || '').toLowerCase().includes(q) ||
        (a.student_number || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [state.applications, appQuery, appStatusFilter]);

  const handleLogout = () => {
    clearAdminToken();
    navigate(isDemoMode ? '/' : '/login', { replace: true });
  };

  const handleStatusChange = async (id, status) => {
    const app = state.applications.find((a) => a.id === id);
    if (!app) return;

    if (isDemoMode) {
      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) => (a.id === id ? { ...a, status } : a)),
      }));
      setSelectedApp(null);
      showToast(`Demo mode: ${id} marked ${status} locally.`, status === 'Approved' ? 'success' : 'warning');
      return;
    }

    try {
      const endpoint = status === 'Approved' ? '/notify/approved' : '/notify/rejected';
      await adminFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loan_id: id,
          name: app.name,
          email: app.email || '',
          student_number: app.student_number,
          amount: app.amount,
        }),
      });
      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) => (a.id === id ? { ...a, status } : a)),
      }));
      setSelectedApp(null);
      showToast(`Application ${id} ${status}!`, status === 'Approved' ? 'success' : 'error');
    } catch (err) {
      if (err.message === 'UNAUTHORIZED') {
        navigate('/login', { replace: true });
      } else {
        showToast('Failed to update status on server', 'error');
      }
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    const amountNum = parseFloat(paymentModal.amount);
    if (!paymentModal.loanId || !amountNum) {
      showToast('Select a loan and enter a valid amount', 'error');
      return;
    }

    const app = state.applications.find((a) => a.id === paymentModal.loanId);
    const payload = {
      id: 'PAY-' + Math.floor(1000 + Math.random() * 9000),
      loanId: paymentModal.loanId,
      borrower: app ? app.name : 'Unknown',
      amount: amountNum,
      date: today,
      method: paymentModal.method,
    };

    if (isDemoMode) {
      setState((prev) => ({ ...prev, payments: [payload, ...prev.payments] }));
      setPaymentModal({ open: false, loanId: '', amount: '', method: 'EFT', saving: false });
      showToast('Demo mode: Sample payment recorded locally.');
      setSection('payments');
      return;
    }

    setPaymentModal((p) => ({ ...p, saving: true }));
    try {
      const res = await adminFetch('/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.success) {
        setState((prev) => ({ ...prev, payments: [payload, ...prev.payments] }));
        setPaymentModal({ open: false, loanId: '', amount: '', method: 'EFT', saving: false });
        showToast('Payment recorded successfully');
        setSection('payments');
      } else {
        showToast('Failed to record payment on server', 'error');
        setPaymentModal((p) => ({ ...p, saving: false }));
      }
    } catch (err) {
      if (err.message === 'UNAUTHORIZED') {
        navigate('/login', { replace: true });
      } else {
        showToast('Network error saving payment', 'error');
        setPaymentModal((p) => ({ ...p, saving: false }));
      }
    }
  };

  const handleAddCustomerSubmit = async (e) => {
    e.preventDefault();
    const newId = `ALN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newEntry = {
      id: newId,
      name: newCust.name,
      email: newCust.email,
      student_number: newCust.studentNo,
      id_number: newCust.idNumber,
      category: newCust.loanType,
      amount: parseFloat(newCust.amount) || 0,
      date: newCust.appDate,
      status: 'Pending',
    };

    if (!isDemoMode) {
      try {
        await fetch(`${API_BASE}/apply`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newCust.name,
            email: newCust.email,
            phone: newCust.phone,
            loan_type: newCust.loanType,
            amount: newCust.amount,
            student_number: newCust.studentNo,
            id_number: newCust.idNumber,
            loan_id: newId,
          }),
        });
      } catch {
        showToast('Saved locally. Backend email unavailable.', 'warning');
      }
    }

    setState((prev) => ({ ...prev, applications: [newEntry, ...prev.applications] }));
    setNewCust({
      name: '',
      idNumber: '',
      phone: '',
      email: '',
      studentNo: '',
      loanType: 'Study Essentials',
      amount: '',
      appDate: today,
    });
    showToast(
      isDemoMode ? `Demo mode: Sample application ${newId} added locally.` : `Application ${newId} created!`,
      'success'
    );
    setSection('applications');
  };

  const handleSendReminder = async (app, dueDate, amountDue) => {
    if (isDemoMode) {
      showToast(`Demo mode: Reminder simulated for ${app.name}`);
      return;
    }
    try {
      await adminFetch('/notify/reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loan_id: app.id,
          name: app.name,
          email: app.email,
          amount: amountDue.toFixed(2),
          due_date: dueDate,
        }),
      });
      showToast(`Reminder email sent to ${app.name}`);
    } catch {
      showToast('Failed to send reminder email', 'error');
    }
  };

  const handleDownloadReport = (format) => {
    const interest = state.settings?.interest || 35;
    const apps = state.applications || [];
    const payments = state.payments || [];

    let title = '';
    let headers = [];
    let rows = [];

    if (reportType === 'applications') {
      title = 'Loan Applications Report';
      headers = ['Loan ID', 'Applicant', 'Student No', 'Category', 'Amount (R)', 'Expected (R)', 'Date', 'Status'];
      rows = apps.map((a) => [
        a.id,
        a.name,
        a.student_number || 'N/A',
        a.category,
        a.amount,
        (parseFloat(a.amount || 0) * (1 + interest / 100)).toFixed(2),
        a.date,
        a.status,
      ]);
    } else if (reportType === 'loans') {
      title = 'Active Loans Report';
      headers = ['Loan ID', 'Applicant', 'Category', 'Amount (R)', 'Expected (R)', 'Date', 'Status'];
      rows = apps
        .filter((a) => a.status === 'Approved')
        .map((a) => [
          a.id,
          a.name,
          a.category,
          a.amount,
          (parseFloat(a.amount || 0) * (1 + interest / 100)).toFixed(2),
          a.date,
          a.status,
        ]);
    } else {
      title = 'Payments Report';
      headers = ['Payment ID', 'Loan ID', 'Borrower', 'Amount (R)', 'Date', 'Method'];
      rows = payments.map((p) => [p.id, p.loanId, p.borrower, p.amount, p.date, p.method]);
    }

    if (rows.length === 0) {
      showToast('No data available to export', 'error');
      return;
    }

    if (format === 'csv') {
      const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.replace(/ /g, '_')}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Aloan - ${title}`, 14, 18);
    autoTable(doc, { head: [headers], body: rows, startY: 26 });
    doc.save(`${title.replace(/ /g, '_')}.pdf`);
  };

  const authDocSrc = (rawSrc) => {
    const token = getAdminToken();
    if (!rawSrc || rawSrc.startsWith('data:') || !token) return rawSrc;
    const sep = rawSrc.includes('?') ? '&' : '?';
    return `${rawSrc}${sep}token=${encodeURIComponent(token)}`;
  };

  if (!authorized) return null;

  const approvedLoans = state.applications.filter((a) => a.status === 'Approved');
  const pendingApps = state.applications.filter((a) => a.status === 'Pending');

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src="/images/logo-light.png" alt="Aloan Logo" />
          <div className="admin-profile-sm">
            <h3>{isDemoMode ? 'Demo Viewer' : 'A. Ratshibvumo'}</h3>
            <p>{isDemoMode ? 'Safe Demo Mode' : 'Finance & Legal Manager'}</p>
          </div>
        </div>
        <div className="nav-menu">
          <div className={`nav-item${section === 'dashboard' ? ' active' : ''}`} onClick={() => setSection('dashboard')}>Dashboard</div>
          <div className="nav-group-label">Customers</div>
          <div className={`nav-item${section === 'customers' ? ' active' : ''}`} onClick={() => setSection('customers')}>All Customers</div>
          <div className={`nav-item${section === 'add-customer' ? ' active' : ''}`} onClick={() => setSection('add-customer')}>Add Customer</div>
          <div className="nav-group-label">Operations</div>
          <div className={`nav-item${section === 'applications' ? ' active' : ''}`} onClick={() => setSection('applications')}>Loan Applications</div>
          <div className={`nav-item${section === 'verification' ? ' active' : ''}`} onClick={() => setSection('verification')}>Document Verification</div>
          <div className={`nav-item${section === 'loans' ? ' active' : ''}`} onClick={() => setSection('loans')}>Active Loans</div>
          <div className={`nav-item${section === 'payments' ? ' active' : ''}`} onClick={() => setSection('payments')}>Payments</div>
          <div className={`nav-item${section === 'repayment' ? ' active' : ''}`} onClick={() => setSection('repayment')}>Overdue Loans</div>
          <div className="nav-group-label">Management</div>
          <div className={`nav-item${section === 'reports' ? ' active' : ''}`} onClick={() => setSection('reports')}>Reports</div>
          <div className={`nav-item${section === 'settings' ? ' active' : ''}`} onClick={() => setSection('settings')}>Settings</div>
        </div>
      </aside>

      <div className="main-content">
        {isDemoMode && (
          <div className="demo-banner">
            <span>
              <strong>Safe Demo Mode:</strong> Viewing synthetic sample data only. No real student details are shown and no live changes are saved.
            </span>
            <Link to="/login" className="btn btn-sm btn-primary" style={{ textDecoration: 'none' }}>
              Staff Sign In
            </Link>
          </div>
        )}

        <div className="admin-topbar">
          <div className="page-title">{NAV_TITLES[section] || 'Dashboard'}</div>
          <div className="topbar-actions">
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              {isDemoMode ? 'Exit Demo' : 'Logout'}
            </button>
          </div>
        </div>

        <div className="content-area">
          {section === 'dashboard' && (
            <div>
              <h2 style={{ marginBottom: '20px', fontWeight: 600, color: 'var(--primary)' }}>Financial Overview</h2>
              <div className="stats-grid">
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #1e2a78, #3a49a5)', color: 'white', borderTop: 'none' }}>
                  <div className="stat-title" style={{ color: '#cbd5e1' }}>Initial Investment</div>
                  <div className="stat-value" style={{ color: 'white' }}>R{metrics.totalInvested.toFixed(2)}</div>
                </div>
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: 'white', borderTop: 'none' }}>
                  <div className="stat-title" style={{ color: '#cbd5e1' }}>Available Balance</div>
                  <div className="stat-value" style={{ color: 'white' }}>R{metrics.availableBalance.toFixed(2)}</div>
                </div>
                <div className="stat-card success">
                  <div className="stat-title">Total Lent Out</div>
                  <div className="stat-value">R{metrics.totalLent.toFixed(2)}</div>
                </div>
                <div className="stat-card accent">
                  <div className="stat-title">Total Recovered</div>
                  <div className="stat-value">R{metrics.totalRecovered.toFixed(2)}</div>
                </div>
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', borderTop: 'none' }}>
                  <div className="stat-title" style={{ color: '#d1fae5' }}>Expected Profit</div>
                  <div className="stat-value" style={{ color: 'white' }}>R{metrics.expectedProfit.toFixed(2)}</div>
                </div>
              </div>

              <h3 style={{ marginBottom: '15px', fontWeight: 500 }}>Application Metrics</h3>
              <div className="stats-grid">
                <div className="stat-card"><div className="stat-title">Total Applications</div><div className="stat-value">{metrics.totalApps}</div></div>
                <div className="stat-card warning"><div className="stat-title">Pending Review</div><div className="stat-value">{metrics.pending}</div></div>
                <div className="stat-card accent"><div className="stat-title">Active Loans</div><div className="stat-value">{metrics.active}</div></div>
                <div className="stat-card danger"><div className="stat-title">Overdue Loans</div><div className="stat-value">{metrics.overdue}</div></div>
                <div className="stat-card success"><div className="stat-title">Paid Today</div><div className="stat-value">R{metrics.paidToday.toFixed(2)}</div></div>
              </div>

              <div className="charts-grid">
                <div className="chart-card">
                  <h3>Monthly Applications</h3>
                  <div className="chart-canvas-wrap"><canvas ref={barCanvasRef} /></div>
                </div>
                <div className="chart-card">
                  <h3>Loan Categories</h3>
                  <div className="chart-canvas-wrap"><canvas ref={donutCanvasRef} /></div>
                </div>
              </div>
            </div>
          )}

          {section === 'customers' && (
            <div>
              <div className="section-header">
                <h2>All Customers</h2>
                <button type="button" className="btn btn-primary" onClick={() => setSection('add-customer')}>Add New Customer</button>
              </div>
              <div className="card">
                <div className="table-controls">
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search by Name, ID, or Student No..."
                    value={customerQuery}
                    onChange={(e) => setCustomerQuery(e.target.value)}
                  />
                </div>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Student No.</th>
                        <th>Full Name</th>
                        <th>ID Number</th>
                        <th>Active Loans</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customersList.map((cust) => (
                        <tr key={cust.uniqueKey}>
                          <td>{cust.studentNo}</td>
                          <td><strong>{cust.name}</strong></td>
                          <td>{cust.idNumber}</td>
                          <td><span className="badge badge-info">{cust.activeLoans} Loans</span></td>
                          <td><span className="badge badge-success">{cust.status}</span></td>
                          <td>
                            <button type="button" className="btn btn-sm btn-outline" onClick={() => setSelectedCustomer(cust)}>View</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {section === 'add-customer' && (
            <div>
              <div className="section-header"><h2>Add New Customer</h2></div>
              <form className="card" onSubmit={handleAddCustomerSubmit}>
                <div className="detail-grid">
                  <div className="form-group">
                    <label>Full Name*</label>
                    <input className="form-control" required value={newCust.name} onChange={(e) => setNewCust((p) => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>SA ID Number*</label>
                    <input className="form-control" required value={newCust.idNumber} onChange={(e) => setNewCust((p) => ({ ...p, idNumber: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Phone Number*</label>
                    <input className="form-control" required value={newCust.phone} onChange={(e) => setNewCust((p) => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Email Address*</label>
                    <input type="email" className="form-control" required value={newCust.email} onChange={(e) => setNewCust((p) => ({ ...p, email: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Student Number*</label>
                    <input className="form-control" required value={newCust.studentNo} onChange={(e) => setNewCust((p) => ({ ...p, studentNo: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Loan Type</label>
                    <select className="form-control" value={newCust.loanType} onChange={(e) => setNewCust((p) => ({ ...p, loanType: e.target.value }))}>
                      {(state.settings?.categories || []).map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Loan Amount (ZAR)*</label>
                    <input type="number" className="form-control" required value={newCust.amount} onChange={(e) => setNewCust((p) => ({ ...p, amount: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Application Date</label>
                    <input type="date" className="form-control" required value={newCust.appDate} onChange={(e) => setNewCust((p) => ({ ...p, appDate: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                  <button type="submit" className="btn btn-primary">Submit Application</button>
                </div>
              </form>
            </div>
          )}

          {section === 'applications' && (
            <div className="card">
              <div className="table-controls">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search by name, ID..."
                  value={appQuery}
                  onChange={(e) => setAppQuery(e.target.value)}
                />
                <select className="form-control" style={{ width: 'auto' }} value={appStatusFilter} onChange={(e) => setAppStatusFilter(e.target.value)}>
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>App ID</th>
                      <th>Applicant Name</th>
                      <th>Category</th>
                      <th>Amount</th>
                      <th>Date Applied</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.map((app) => (
                      <tr key={app.id}>
                        <td>{app.id}</td>
                        <td><strong>{app.name}</strong></td>
                        <td>{app.category}</td>
                        <td>R{app.amount}</td>
                        <td>{app.date}</td>
                        <td><span className={`badge ${(app.status || 'pending').toLowerCase()}`}>{app.status}</span></td>
                        <td>
                          <button type="button" className="btn btn-sm btn-outline" onClick={() => setSelectedApp(app)}>View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'verification' && (
            <div className="card">
              <p style={{ marginBottom: '16px' }}>Select an application to view uploaded documents (ID, Student Card, Proof of Registration, Bank Confirmation).</p>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>App ID</th>
                      <th>Applicant Name</th>
                      <th>Documents Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingApps.map((app) => (
                      <tr key={app.id}>
                        <td>{app.id}</td>
                        <td>{app.name}</td>
                        <td><span className="badge pending">Pending Review</span></td>
                        <td>
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => setSelectedDocsApp(app)}>Review Docs</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'loans' && (
            <div className="card">
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Loan ID</th>
                      <th>Borrower</th>
                      <th>Principal</th>
                      <th>Amount Due</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedLoans.map((app) => {
                      const dueDate = app.due_date || addDays(app.date, state.settings.term);
                      const amountDue = (app.amount * (1 + state.settings.interest / 100)).toFixed(2);
                      return (
                        <tr key={app.id}>
                          <td>{app.id}</td>
                          <td>{app.name}</td>
                          <td>R{app.amount}</td>
                          <td>R{amountDue}</td>
                          <td>{dueDate}</td>
                          <td><span className="badge active">Active</span></td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              style={{ marginRight: '6px', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                              onClick={() => setPaymentModal({ open: true, loanId: app.id, amount: amountDue, method: 'EFT', saving: false })}
                            >
                              Paid
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              onClick={() => {
                                setState((prev) => ({
                                  ...prev,
                                  applications: prev.applications.map((a) =>
                                    a.id === app.id ? { ...a, due_date: addDays(dueDate, 14) } : a
                                  ),
                                }));
                                showToast(`Due date for ${app.id} extended by 14 days.`);
                              }}
                            >
                              Extend
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'payments' && (
            <div className="card">
              <div className="table-controls">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setPaymentModal({
                      open: true,
                      loanId: approvedLoans[0]?.id || '',
                      amount: '',
                      method: 'EFT',
                      saving: false,
                    })
                  }
                >
                  Record Offline Payment
                </button>
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Payment ID</th>
                      <th>Loan ID</th>
                      <th>Borrower</th>
                      <th>Amount Paid</th>
                      <th>Date</th>
                      <th>Method</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.payments.map((p) => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td>{p.loanId}</td>
                        <td>{p.borrower}</td>
                        <td>R{p.amount}</td>
                        <td>{p.date}</td>
                        <td>{p.method}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'repayment' && (
            <div className="card">
              <h3 style={{ marginBottom: '16px' }}>Overdue &amp; Upcoming Repayments</h3>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Borrower</th>
                      <th>Amount Due</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedLoans
                      .map((app) => {
                        const dueDate = app.due_date || addDays(app.date, state.settings.term);
                        const diffDays = Math.ceil((new Date(today) - new Date(dueDate)) / (1000 * 60 * 60 * 24));
                        const amountDue = app.amount * (1 + state.settings.interest / 100);
                        return { app, dueDate, diffDays, amountDue };
                      })
                      .filter((item) => item.diffDays > -5)
                      .map(({ app, dueDate, diffDays, amountDue }) => (
                        <tr key={app.id}>
                          <td>{app.name}</td>
                          <td>R{amountDue.toFixed(2)}</td>
                          <td>{dueDate}</td>
                          <td>
                            {diffDays > 0 ? (
                              <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{diffDays} Days Late</span>
                            ) : (
                              'Upcoming'
                            )}
                          </td>
                          <td>
                            <button type="button" className="btn btn-sm btn-accent" onClick={() => handleSendReminder(app, dueDate, amountDue)}>
                              Send Reminder
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'reports' && (
            <div className="card">
              <h3>Generate Reports</h3>
              <div className="form-group" style={{ maxWidth: '300px', marginTop: '20px' }}>
                <label>Report Type</label>
                <select className="form-control" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                  <option value="applications">Applications Report</option>
                  <option value="loans">Active Loans Report</option>
                  <option value="payments">Payments Report</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn btn-primary" onClick={() => handleDownloadReport('csv')}>Download CSV</button>
                <button type="button" className="btn btn-danger" onClick={() => handleDownloadReport('pdf')}>Download PDF</button>
              </div>
            </div>
          )}

          {section === 'settings' && (
            <div className="card" style={{ maxWidth: '600px' }}>
              <h3>System Settings</h3>
              <div className="form-group" style={{ marginTop: '20px' }}>
                <label>Default Interest Rate (%)</label>
                <input type="number" className="form-control" value={state.settings.interest} readOnly />
              </div>
              <div className="form-group">
                <label>Standard Loan Term (Days)</label>
                <input
                  type="number"
                  className="form-control"
                  value={state.settings.term}
                  onChange={(e) =>
                    setState((prev) => ({ ...prev, settings: { ...prev.settings, term: Number(e.target.value) || 30 } }))
                  }
                />
              </div>
              <div className="form-group">
                <label>Loan Categories</label>
                <ul style={{ marginBottom: '10px', marginLeft: '20px' }}>
                  {state.settings.categories.map((c) => (
                    <li key={c} style={{ marginBottom: '5px' }}>
                      {c}
                      <span
                        style={{ color: 'var(--danger)', cursor: 'pointer', fontSize: '0.8rem', marginLeft: '10px' }}
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, categories: prev.settings.categories.filter((x) => x !== c) },
                          }))
                        }
                      >
                        Remove
                      </span>
                    </li>
                  ))}
                </ul>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input className="form-control" placeholder="New Category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      const trimmed = newCategory.trim();
                      if (trimmed && !state.settings.categories.includes(trimmed)) {
                        setState((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, categories: [...prev.settings.categories, trimmed] },
                        }));
                        setNewCategory('');
                        showToast('Category added');
                      }
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => showToast('Settings saved')}>
                Save Settings
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Application Detail Modal */}
      {selectedApp && (
        <div className="modal-overlay" onClick={() => setSelectedApp(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Application Details</h2>
              <button type="button" className="modal-close" onClick={() => setSelectedApp(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <div><div className="detail-label">App ID</div><div className="detail-value">{selectedApp.id}</div></div>
                <div><div className="detail-label">Status</div><div className="detail-value"><span className={`badge ${(selectedApp.status || 'pending').toLowerCase()}`}>{selectedApp.status}</span></div></div>
                <div><div className="detail-label">Applicant</div><div className="detail-value">{selectedApp.name}</div></div>
                <div><div className="detail-label">Amount</div><div className="detail-value">R{selectedApp.amount}</div></div>
                <div><div className="detail-label">Category</div><div className="detail-value">{selectedApp.category}</div></div>
                <div><div className="detail-label">Date</div><div className="detail-value">{selectedApp.date}</div></div>
              </div>
            </div>
            <div className="modal-footer">
              {selectedApp.status === 'Pending' ? (
                <>
                  <button type="button" className="btn btn-danger" onClick={() => handleStatusChange(selectedApp.id, 'Rejected')}>Reject</button>
                  <button type="button" className="btn btn-success" onClick={() => handleStatusChange(selectedApp.id, 'Approved')}>Approve Loan</button>
                </>
              ) : (
                <button type="button" className="btn btn-outline" onClick={() => setSelectedApp(null)}>Close</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {selectedDocsApp && (
        <div className="modal-overlay" onClick={() => setSelectedDocsApp(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Document Verification — {selectedDocsApp.id}</h2>
              <button type="button" className="modal-close" onClick={() => setSelectedDocsApp(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '8px' }}>
                {[
                  { name: 'ID Document', src: authDocSrc(selectedDocsApp.doc_id) },
                  { name: 'Student Card', src: authDocSrc(selectedDocsApp.doc_student_card) },
                  { name: 'Proof of Registration', src: authDocSrc(selectedDocsApp.doc_reg) },
                  { name: 'Bank Confirmation', src: authDocSrc(selectedDocsApp.doc_bank) },
                ].map((doc) =>
                  !doc.src ? (
                    <div key={doc.name} style={{ marginBottom: '16px', padding: '16px', background: '#ffebee', color: '#c62828', borderRadius: '6px' }}>
                      <strong>{doc.name}:</strong> Not Provided
                    </div>
                  ) : (
                    <div key={doc.name} style={{ marginBottom: '24px' }}>
                      <h4 style={{ marginBottom: '8px' }}>{doc.name}</h4>
                      <embed src={doc.src} style={{ width: '100%', height: '240px', border: '1px solid #ccc', borderRadius: '6px' }} />
                    </div>
                  )
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setSelectedDocsApp(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="modal-overlay" onClick={() => setSelectedCustomer(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Customer Profile</h2>
              <button type="button" className="modal-close" onClick={() => setSelectedCustomer(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <p><strong>Full Name:</strong> {selectedCustomer.name}</p>
              <p><strong>Email:</strong> {selectedCustomer.email}</p>
              <p><strong>ID Number:</strong> {selectedCustomer.idNumber}</p>
              <p><strong>Student No:</strong> {selectedCustomer.studentNo}</p>
              <h4 style={{ marginTop: '14px', marginBottom: '8px' }}>Loan History</h4>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {selectedCustomer.apps.map((a) => (
                  <li key={a.id} style={{ marginBottom: '6px' }}>
                    <strong>{a.id}</strong> - {a.category} - R{a.amount}{' '}
                    <span className={`badge ${a.status === 'Approved' ? 'badge-success' : 'badge-warning'}`}>{a.status}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setSelectedCustomer(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {paymentModal.open && (
        <div className="modal-overlay" onClick={() => setPaymentModal((p) => ({ ...p, open: false }))}>
          <div className="admin-modal" style={{ maxWidth: '450px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Record Payment</h2>
              <button type="button" className="modal-close" onClick={() => setPaymentModal((p) => ({ ...p, open: false }))}>&times;</button>
            </div>
            <form onSubmit={handleRecordPayment}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Select Loan</label>
                  <select className="form-control" value={paymentModal.loanId} onChange={(e) => setPaymentModal((p) => ({ ...p, loanId: e.target.value }))} required>
                    <option value="">Select approved loan</option>
                    {approvedLoans.map((a) => (
                      <option key={a.id} value={a.id}>{a.id} - {a.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount Paid (R)</label>
                  <input type="number" className="form-control" required value={paymentModal.amount} onChange={(e) => setPaymentModal((p) => ({ ...p, amount: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Payment Method</label>
                  <select className="form-control" value={paymentModal.method} onChange={(e) => setPaymentModal((p) => ({ ...p, method: e.target.value }))}>
                    <option value="EFT">EFT</option>
                    <option value="Card">Card</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setPaymentModal((p) => ({ ...p, open: false }))}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={paymentModal.saving}>
                  {paymentModal.saving ? 'Saving...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-item ${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
