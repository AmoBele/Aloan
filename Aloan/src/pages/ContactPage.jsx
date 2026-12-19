import React, { useState } from 'react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import { COMPANY_INFO } from '../data/siteData';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    e.target.reset();
  };

  return (
    <Layout>
      <PageHeader title="Contact Us" />
      <section className="contact-section section-space">
        <div className="container">
          <div className="row gutter-y-30">
            <div className="col-lg-6">
              <h2>Get in Touch</h2>
              <p>📍 {COMPANY_INFO.location}</p>
              <p>📧 <a href={`mailto:${COMPANY_INFO.email}`}>{COMPANY_INFO.email}</a></p>
              <p>📞 <a href={COMPANY_INFO.phone1Href}>{COMPANY_INFO.phone1}</a></p>
              <p>📞 <a href={COMPANY_INFO.phone2Href}>{COMPANY_INFO.phone2}</a></p>
            </div>
            <div className="col-lg-6">
              <form
                className="contact-form"
                onSubmit={handleSubmit}
                style={{ background: '#fff', padding: '30px', borderRadius: '10px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}
              >
                <input type="text" required placeholder="Your Name" style={{ width: '100%', padding: '15px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '5px' }} />
                <input type="email" required placeholder="Your Email" style={{ width: '100%', padding: '15px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '5px' }} />
                <textarea required placeholder="Your Message" style={{ width: '100%', padding: '15px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '5px', height: '150px' }} />
                <button type="submit" className="easilon-btn"><span>Send Message</span></button>
                {sent && <p style={{ color: '#10b981', marginTop: '12px', fontWeight: 600 }}>Thank you! Our team will contact you shortly.</p>}
              </form>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
