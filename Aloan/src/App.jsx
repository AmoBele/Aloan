import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ApplyLoanPage from './pages/ApplyLoanPage';
import TrackLoanPage from './pages/TrackLoanPage';
import PolicyPage from './pages/PolicyPage';
import AboutPage from './pages/AboutPage';
import TeamPage from './pages/TeamPage';
import ServicesPage from './pages/ServicesPage';
import FaqPage from './pages/FaqPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';

const AdminPage = lazy(() => import('./pages/AdminPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>}>
        <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/index.html" element={<Navigate to="/" replace />} />

        <Route path="/apply-loan" element={<ApplyLoanPage />} />
        <Route path="/apply-loan.html" element={<ApplyLoanPage />} />

        <Route path="/track-loan" element={<TrackLoanPage />} />
        <Route path="/track-loan.html" element={<TrackLoanPage />} />

        <Route path="/policy" element={<PolicyPage />} />
        <Route path="/policy.html" element={<PolicyPage />} />

        <Route path="/about" element={<AboutPage />} />
        <Route path="/about.html" element={<AboutPage />} />

        <Route path="/team" element={<TeamPage />} />
        <Route path="/team.html" element={<TeamPage />} />

        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services.html" element={<ServicesPage />} />

        <Route path="/faq" element={<FaqPage />} />
        <Route path="/faq.html" element={<FaqPage />} />

        <Route path="/contact" element={<ContactPage />} />
        <Route path="/contact.html" element={<ContactPage />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/login.html" element={<LoginPage />} />

        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin.html" element={<AdminPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
