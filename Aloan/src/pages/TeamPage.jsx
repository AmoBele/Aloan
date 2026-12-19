import React from 'react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import { TEAM_MEMBERS } from '../data/siteData';

export default function TeamPage() {
  return (
    <Layout>
      <PageHeader title="Meet the Team" />
      <section className="team-page section-space">
        <div className="container">
          <div className="row gutter-y-30">
            {TEAM_MEMBERS.map((m) => (
              <div className="col-xl-4 col-md-6" key={m.name}>
                <div className="team-card text-center" style={{ background: '#f8f9fa', padding: '30px', borderRadius: '10px' }}>
                  <div
                    className="team-card__image"
                    style={{ width: '150px', height: '150px', margin: '0 auto 20px', borderRadius: '50%', overflow: 'hidden', background: '#ddd' }}
                  >
                    <img src={m.image} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <h3 className="team-card__title">{m.name}</h3>
                  <p className="team-card__designation">{m.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
