import React from 'react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';

export default function AboutPage() {
  return (
    <Layout>
      <PageHeader title="About Us" />
      <section className="about-section section-space">
        <div className="container">
          <div className="row align-items-center gutter-y-30">
            <div className="col-lg-6">
              <img src="/images/abt.jpg" alt="About Aloan" style={{ width: '100%', borderRadius: '10px' }} />
            </div>
            <div className="col-lg-6">
              <h2>About Aloan</h2>
              <p>
                Aloan provides fast, secure, and affordable student loans to help cover study essentials, transport, accommodation, and emergency expenses. We're committed to supporting students throughout their academic journey.
              </p>
              <ul className="list-unstyled" style={{ marginTop: '20px' }}>
                <li style={{ marginBottom: '10px' }}>✅ Fast Approval</li>
                <li style={{ marginBottom: '10px' }}>✅ Transparent 35% Flat Rate</li>
                <li style={{ marginBottom: '10px' }}>✅ Secure POPIA-Aligned Platform</li>
                <li style={{ marginBottom: '10px' }}>✅ Dedicated Student Support</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
