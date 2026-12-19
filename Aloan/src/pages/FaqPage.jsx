import React, { useState } from 'react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import { HOME_FAQS } from '../data/siteData';

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <Layout>
      <PageHeader title="FAQs" />
      <section className="faq-page section-space">
        <div className="container">
          <div className="faq-accordion easilon-accordion" style={{ maxWidth: '800px', margin: '0 auto' }}>
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div className={`accordion${isOpen ? ' active' : ''}`} key={item.q}>
                  <div className="accordion-title" onClick={() => setOpenIdx(isOpen ? -1 : idx)} style={{ cursor: 'pointer' }}>
                    <h4>
                      {item.q}
                      <span className="accordion-title__icon" />
                    </h4>
                  </div>
                  {isOpen && (
                    <div className="accordion-content" style={{ display: 'block' }}>
                      <div className="inner"><p>{item.a}</p></div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </Layout>
  );
}
