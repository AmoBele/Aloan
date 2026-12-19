import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import { LOAN_CATEGORIES } from '../data/siteData';

export default function ServicesPage() {
  return (
    <Layout>
      <PageHeader title="Our Services" />
      <section className="services-page section-space">
        <div className="container">
          <div className="row gutter-y-30">
            {LOAN_CATEGORIES.map((cat) => (
              <div className="col-md-6" key={cat.id}>
                <div style={{ background: '#fff', padding: '30px', borderRadius: '10px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', height: '100%' }}>
                  <h3>{cat.label}</h3>
                  <p style={{ margin: '15px 0 25px' }}>{cat.description}</p>
                  <Link to={`/apply-loan?category=${encodeURIComponent(cat.value)}`} className="easilon-btn">
                    <span>Apply Now</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
