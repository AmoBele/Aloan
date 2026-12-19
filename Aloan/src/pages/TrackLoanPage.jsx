import React, { useState } from 'react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import { API_BASE } from '../config/api';

const STATUS_META = {
  Approved: {
    color: '#4CAF50',
    desc: 'Your loan application has been reviewed and approved by the admin. Funds will be disbursed shortly.',
  },
  Pending: {
    color: '#FFA500',
    desc: 'Your application is currently under review by our team. You will be notified once there is an update.',
  },
  'Pending Review': {
    color: '#FFA500',
    desc: 'Your application is currently under review by our team. You will be notified once there is an update.',
  },
  Rejected: {
    color: '#E53935',
    desc: 'Unfortunately, your loan application was not approved at this time.',
  },
};

export default function TrackLoanPage() {
  const [loanId, setLoanId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleTrack = async (e) => {
    e.preventDefault();
    const id = loanId.trim();
    if (!id) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/track/${encodeURIComponent(id)}`);
      const data = await res.json();
      if (data.success && data.loan) {
        const status = data.loan.status || 'Pending';
        const meta = STATUS_META[status] || {
          color: '#E53935',
          desc: 'Please check your email. We need a few more documents before we can process your application.',
        };
        setResult({ status, ...meta });
      } else {
        setResult({
          status: 'Not Found',
          color: '#E53935',
          desc: 'We could not find an application with that ID. Please check and try again.',
        });
      }
    } catch {
      setResult({
        status: 'Error',
        color: '#E53935',
        desc: 'An error occurred while tracking your application. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <PageHeader title="Track Your Loan" />
      <section className="track-section section-space">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div
                style={{
                  background: '#fff',
                  padding: '40px',
                  borderRadius: '10px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                }}
              >
                <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Check Application Status</h3>
                <form onSubmit={handleTrack}>
                  <div className="form-group mb-4">
                    <label style={{ fontWeight: 'bold', marginBottom: '10px', display: 'block' }}>
                      Enter Your Application ID / Reference Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ALN-2026-1234"
                      required
                      value={loanId}
                      onChange={(e) => setLoanId(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '15px',
                        border: '1px solid #ddd',
                        borderRadius: '5px',
                      }}
                    />
                  </div>
                  <div className="text-center">
                    <button type="submit" className="easilon-btn" disabled={loading}>
                      <span>{loading ? 'Tracking...' : 'Track Loan'}</span>
                    </button>
                  </div>
                </form>

                {result && (
                  <div
                    style={{
                      marginTop: '30px',
                      textAlign: 'center',
                      padding: '20px',
                      background: '#f8f9fa',
                      borderRadius: '10px',
                    }}
                  >
                    <h3 style={{ marginBottom: '15px' }}>
                      Application Status:{' '}
                      <span style={{ fontWeight: 'bold', color: result.color }}>{result.status}</span>
                    </h3>
                    <p style={{ margin: 0, fontSize: '16px' }}>{result.desc}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
