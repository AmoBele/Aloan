export function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function makeSampleDocSvg(label, loanId) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="220"><rect width="100%" height="100%" fill="#f1f5f9"/><rect x="16" y="16" width="568" height="188" rx="10" fill="#ffffff" stroke="#cbd5e1"/><text x="36" y="64" font-family="Arial,sans-serif" font-size="22" font-weight="bold" fill="#1e2a78">SAMPLE ${label.toUpperCase()}</text><text x="36" y="102" font-family="Arial,sans-serif" font-size="16" fill="#475569">Demo Loan ID: ${loanId}</text><text x="36" y="136" font-family="Arial,sans-serif" font-size="14" fill="#64748b">Placeholder preview for Safe Demo Mode (no real student PII).</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export const DEFAULT_CATEGORIES = ['Study Essentials', 'Transport', 'Accommodation', 'Emergency Relief'];

export function createDemoState() {
  const today = new Date().toISOString().split('T')[0];
  return {
    applications: [
      {
        id: 'DEMO-1001',
        name: 'Demo Student A',
        email: 'demo-a@example.com',
        student_number: 'U20260001',
        id_number: '000101••••081',
        category: 'Study Essentials',
        amount: 1500,
        date: addDays(today, -12),
        status: 'Approved',
      },
      {
        id: 'DEMO-1002',
        name: 'Demo Student B',
        email: 'demo-b@example.com',
        student_number: 'U20260002',
        id_number: '010315••••082',
        category: 'Transport',
        amount: 650,
        date: addDays(today, -3),
        status: 'Pending',
        doc_id: makeSampleDocSvg('South African ID', 'DEMO-1002'),
        doc_student_card: makeSampleDocSvg('Student Card', 'DEMO-1002'),
        doc_reg: makeSampleDocSvg('Proof of Registration', 'DEMO-1002'),
        doc_bank: makeSampleDocSvg('Bank Confirmation', 'DEMO-1002'),
      },
      {
        id: 'DEMO-1003',
        name: 'Demo Student C',
        email: 'demo-c@example.com',
        student_number: 'U20260003',
        id_number: '020520••••083',
        category: 'Accommodation',
        amount: 2200,
        date: addDays(today, -27),
        status: 'Approved',
      },
      {
        id: 'DEMO-1004',
        name: 'Demo Student D',
        email: 'demo-d@example.com',
        student_number: 'U20260004',
        id_number: '991108••••084',
        category: 'Emergency Relief',
        amount: 900,
        date: addDays(today, -8),
        status: 'Rejected',
      },
      {
        id: 'DEMO-1005',
        name: 'Demo Student E',
        email: 'demo-e@example.com',
        student_number: 'U20260005',
        id_number: '030214••••085',
        category: 'Study Essentials',
        amount: 1200,
        date: today,
        status: 'Pending',
        doc_id: makeSampleDocSvg('South African ID', 'DEMO-1005'),
        doc_student_card: makeSampleDocSvg('Student Card', 'DEMO-1005'),
        doc_reg: makeSampleDocSvg('Proof of Registration', 'DEMO-1005'),
        doc_bank: makeSampleDocSvg('Bank Confirmation', 'DEMO-1005'),
      },
    ],
    payments: [
      { id: 'PAY-DEMO-1', loanId: 'DEMO-1001', borrower: 'Demo Student A', amount: 1000, date: addDays(today, -4), method: 'EFT' },
      { id: 'PAY-DEMO-2', loanId: 'DEMO-1003', borrower: 'Demo Student C', amount: 1500, date: addDays(today, -10), method: 'Card' },
    ],
    settings: {
      interest: 35,
      term: 30,
      categories: [...DEFAULT_CATEGORIES],
    },
  };
}

export function createEmptyLiveState() {
  return {
    applications: [],
    payments: [],
    settings: {
      interest: 35,
      term: 30,
      categories: [...DEFAULT_CATEGORIES],
    },
  };
}
