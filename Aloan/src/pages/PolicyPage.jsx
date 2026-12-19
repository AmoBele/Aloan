import React from 'react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import { COMPANY_INFO, LOAN_CATEGORIES } from '../data/siteData';

export default function PolicyPage() {
  return (
    <Layout>
      <PageHeader title="Aloan Policy" />
      <section className="policy-section section-space">
        <div
          className="container"
          style={{
            background: '#fff',
            padding: '40px',
            borderRadius: '10px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
          }}
        >
          <h2 style={{ marginBottom: '20px' }}>ALOAN STUDENT LOAN POLICY</h2>
          <p>
            <strong>Document Version:</strong> 1.0<br />
            <strong>Effective Date:</strong> 04 August 2026
          </p>

          <h3 style={{ marginTop: '30px' }}>1. Purpose</h3>
          <p>
            This policy outlines the terms and conditions governing the provision of student loans by Aloan. Our goal is to provide responsible, transparent, and affordable financial assistance to students while promoting responsible borrowing and repayment.
          </p>

          <h3 style={{ marginTop: '30px' }}>2. Eligibility</h3>
          <ul>
            <li>Be a registered University or TVET student.</li>
            <li>Provide a valid South African ID or Passport.</li>
            <li>Submit proof of student registration.</li>
            <li>Provide accurate banking and contact information.</li>
            <li>Meet Aloan's verification requirements.</li>
          </ul>

          <h3 style={{ marginTop: '30px' }}>3. Loan Categories</h3>
          <ul>
            {LOAN_CATEGORIES.map((c) => (
              <li key={c.id}>{c.label}</li>
            ))}
          </ul>

          <h3 style={{ marginTop: '30px' }}>4. Loan Application</h3>
          <p>
            Students must complete the online application form and upload all required supporting documents. Applications containing false or incomplete information may be rejected.
          </p>

          <h3 style={{ marginTop: '30px' }}>5. Approval Process</h3>
          <p>
            Each application will undergo verification before approval. Approval depends on the applicant meeting Aloan's eligibility requirements and responsible lending criteria.
          </p>

          <h3 style={{ marginTop: '30px' }}>6. Loan Disbursement</h3>
          <p>
            Once approved, the loan amount will be transferred to the student's registered bank account. Students will receive confirmation via WhatsApp, email, or SMS.
          </p>

          <h3 style={{ marginTop: '30px' }}>7. Repayment</h3>
          <p>
            Borrowers must repay their loans according to the agreed repayment schedule. Late payments may result in reminders or additional administrative actions as permitted by applicable laws.
          </p>

          <h3 style={{ marginTop: '30px' }}>8. Privacy and Data Protection</h3>
          <p>
            Aloan is committed to protecting customer information. Personal information is collected, stored, and processed in accordance with the Protection of Personal Information Act (POPIA) and is used only for legitimate business purposes.
          </p>

          <h3 style={{ marginTop: '30px' }}>9. Responsible Lending</h3>
          <p>
            Aloan promotes responsible borrowing by ensuring that loans are affordable and intended to support genuine student financial needs.
          </p>

          <h3 style={{ marginTop: '30px' }}>10. Contact Information</h3>
          <p>For assistance regarding this policy or your loan application:</p>
          <p>
            Email: <a href={`mailto:${COMPANY_INFO.email}`}>{COMPANY_INFO.email}</a><br />
            Phone: <a href={COMPANY_INFO.phone1Href}>{COMPANY_INFO.phone1}</a> /{' '}
            <a href={COMPANY_INFO.phone2Href}>{COMPANY_INFO.phone2}</a>
          </p>

          <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
            <h3 style={{ marginBottom: '15px' }}>Approval</h3>
            <p>This policy has been reviewed and approved by the Finance &amp; Legal Department of Aloan.</p>
            <p style={{ marginTop: '20px' }}>
              <strong>Approved by:</strong><br />
              A. Ratshibvumo<br />
              Finance &amp; Legal Manager<br />
              Aloan Student Financial Services
            </p>
            <p style={{ marginTop: '20px' }}>
              <strong>Signature:</strong>{' '}
              <span style={{ fontFamily: "'Brush Script MT', cursive", fontSize: '24px', color: '#1a4f8b' }}>
                A. Ratshibvumo
              </span>
            </p>
            <p><strong>Date:</strong> 1 August 2026</p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
