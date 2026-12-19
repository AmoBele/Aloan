import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import {
  COMPANY_INFO,
  HERO_SLIDES,
  HOME_FAQS,
  LOAN_CATEGORIES,
  PROCESS_STEPS,
  TEAM_MEMBERS,
  TESTIMONIALS,
} from '../data/siteData';

export default function HomePage() {
  const navigate = useNavigate();
  const [slideIdx, setSlideIdx] = useState(0);
  const [loanAmount, setLoanAmount] = useState(2500);
  const [loanDays, setLoanDays] = useState(15);
  const [activeServiceId, setActiveServiceId] = useState(LOAN_CATEGORIES[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  useEffect(() => {
    const heroTimer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    const testimonialTimer = setInterval(() => {
      setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => {
      clearInterval(heroTimer);
      clearInterval(testimonialTimer);
    };
  }, []);

  const totalRepayment = Math.round(loanAmount * 1.35);
  const activeSlide = HERO_SLIDES[slideIdx];
  const activeService = LOAN_CATEGORIES.find((c) => c.id === activeServiceId) || LOAN_CATEGORIES[0];
  const amountPct = ((loanAmount - 50) / (5000 - 50)) * 100;
  const daysPct = ((loanDays - 1) / (30 - 1)) * 100;

  const prevSlide = () => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);

  const handleCalculatorSubmit = (e) => {
    e.preventDefault();
    navigate(`/apply-loan?amount=${loanAmount}&term=${loanDays}`);
  };

  return (
    <Layout>
      {/* Hero Slider + Rands Loan Calculator */}
      <section className="main-slider-one">
        <div className="main-slider-one__carousel">
          <div className="item active" key={slideIdx}>
            <div className="main-slider-one__item">
              <div
                className="main-slider-one__bg"
                style={{ backgroundImage: `url(${activeSlide.bg})` }}
              />
              <div className="main-slider-one__container container">
                <div className="row gutter-y-60 align-items-center">
                  <div className="col-lg-7">
                    <div className="main-slider-one__content">
                      <div className="main-slider-one__top">
                        <div className="main-slider-one__top__inner">
                          <div className="main-slider-one__sub-title-shape">
                            <div className="main-slider-one__sub-title-shape__one" />
                            <div className="main-slider-one__sub-title-shape__two" />
                          </div>
                          <h5 className="main-slider-one__sub-title">
                            Smart Loans for <span>Bright Futures</span>
                          </h5>
                        </div>
                      </div>
                      <h2 className="main-slider-one__title">
                        <span className="main-slider-one__title__inner">
                          <span className="main-slider-one__title__text main-slider-one__title__text--1">
                            {activeSlide.title1}
                          </span>
                        </span>
                        <span className="main-slider-one__title__inner">
                          <span className="main-slider-one__title__text main-slider-one__title__text--2">
                            {activeSlide.title2}
                          </span>
                        </span>
                      </h2>
                      <p
                        style={{
                          color: 'white',
                          fontSize: '20px',
                          fontWeight: 500,
                          marginTop: '15px',
                          marginBottom: '40px',
                          lineHeight: 1.5,
                        }}
                      >
                        {activeSlide.subtitle}
                      </p>
                      <div className="main-slider-one__button-group">
                        <div className="main-slider-one__button-group__inner">
                          <div className="main-slider-one__button main-slider-one__button--1">
                            <Link to={activeSlide.primaryTo} className="main-slider-one__btn-1 easilon-btn">
                              <span>{activeSlide.primaryLabel}</span>
                            </Link>
                          </div>
                        </div>
                        <div className="main-slider-one__button__inner">
                          <div className="main-slider-one__button main-slider-one__button--2">
                            <Link to={activeSlide.secondaryTo} className="easilon-btn easilon-btn--border">
                              <span>{activeSlide.secondaryLabel}</span>
                            </Link>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', marginTop: '24px' }}>
                        {HERO_SLIDES.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            aria-label={`Slide ${idx + 1}`}
                            onClick={() => setSlideIdx(idx)}
                            style={{
                              width: idx === slideIdx ? '28px' : '10px',
                              height: '10px',
                              borderRadius: '999px',
                              border: 'none',
                              cursor: 'pointer',
                              backgroundColor: idx === slideIdx ? '#00c5d4' : 'rgba(255,255,255,0.45)',
                              transition: 'all 0.25s ease',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <img src="/images/main-slider-shape-1-1.png" alt="shape" className="main-slider-one__shape-one" />
              <img src="/images/main-slider-shape-1-2.png" alt="shape" className="main-slider-one__shape-two" />
            </div>
          </div>
          <div className="aloan-hero-nav" aria-label="Slider controls">
            <button type="button" onClick={nextSlide} aria-label="Next slide">&rsaquo;</button>
            <button type="button" onClick={prevSlide} aria-label="Previous slide">&lsaquo;</button>
          </div>
        </div>

        <div className="main-slider-one__form-wrapper">
          <div className="main-slider-one__form-wrapper__inner">
            <div className="container">
              <div className="main-slider-one__form">
                <form className="loan-calculator-form" onSubmit={handleCalculatorSubmit}>
                  <h3 className="loan-calculator-form__title">How Much Do You Need?</h3>
                  <div className="loan-calculator-form__content">
                    <div className="input-box__top">
                      <span>R50</span>
                      <span style={{ fontWeight: 700, color: '#1e2a78' }}>R{loanAmount}</span>
                      <span>R5000</span>
                    </div>
                    <div className="input-box">
                      <input
                        type="range"
                        min={50}
                        max={5000}
                        step={50}
                        value={loanAmount}
                        onChange={(e) => setLoanAmount(Number(e.target.value))}
                        className="aloan-range-slider"
                        style={{
                          background: `linear-gradient(to right, #00CDE5 0%, #00CDE5 ${amountPct}%, #eef2f6 ${amountPct}%, #eef2f6 100%)`,
                        }}
                        aria-label="Loan Amount in Rands"
                      />
                    </div>

                    <div className="input-box__top input-box__top-border">
                      <span>1 Day</span>
                      <span style={{ fontWeight: 700, color: '#1e2a78' }}>{loanDays} Days</span>
                      <span>30 Days</span>
                    </div>
                    <div className="input-box">
                      <input
                        type="range"
                        min={1}
                        max={30}
                        step={1}
                        value={loanDays}
                        onChange={(e) => setLoanDays(Number(e.target.value))}
                        className="aloan-range-slider"
                        style={{
                          background: `linear-gradient(to right, #00CDE5 0%, #00CDE5 ${daysPct}%, #eef2f6 ${daysPct}%, #eef2f6 100%)`,
                        }}
                        aria-label="Loan Term in Days"
                      />
                    </div>

                    <p>
                      <span>Term of Use</span>
                      <b>{loanDays} Days</b>
                    </p>
                    <p>
                      <span>Total Pay Back amount</span>
                      <b>R{totalRepayment}</b>
                    </p>
                    <button type="submit" className="easilon-btn loan-calculator-form__btn">
                      <span>Apply for loan</span>
                      <span className="easilon-btn__icon">
                        <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>»</span>
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about-one section-space">
        <div className="about-one__bg" style={{ backgroundImage: 'url(/images/about-bg-1-1.png)' }} />
        <div className="container">
          <div className="row gutter-y-50">
            <div className="col-lg-12">
              <div className="about-one__content text-center">
                <div className="sec-title sec-title--center">
                  <div className="sec-title__top">
                    <div className="sec-title__shape">
                      <div className="sec-title__shape__one" />
                      <div className="sec-title__shape__two" />
                    </div>
                    <h6 className="sec-title__tagline">Welcome to Aloan</h6>
                  </div>
                  <h3 className="sec-title__title">
                    Small Loans for <br /> Big Opportunities
                  </h3>
                </div>
                <div className="about-one__text-box">
                  <p className="about-one__text">
                    At Aloan, we provide fast, secure, and affordable financial support for students. Whether you need funds for study essentials, transport, accommodation, or unexpected emergencies, our simple application process and flexible repayment options help you stay focused on your education.
                  </p>
                </div>
                <div className="about-one__list justify-content-center">
                  <div className="about-one__list__left">
                    {LOAN_CATEGORIES.slice(0, 2).map((cat) => (
                      <div className="about-one__list__item" key={cat.id}>
                        <span className="about-one__list__icon">
                          <svg viewBox="0 0 24 24" style={{ width: '20px', height: '20px', verticalAlign: 'middle' }}>
                            <circle cx="12" cy="12" r="10" style={{ fill: 'transparent', stroke: '#00d2ff', strokeWidth: 2 }} />
                            <polyline points="16 10 11 15 8 12" style={{ fill: 'transparent', stroke: '#00d2ff', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
                          </svg>
                        </span>
                        {cat.label}
                      </div>
                    ))}
                  </div>
                  <div className="about-one__list__right">
                    {LOAN_CATEGORIES.slice(2, 4).map((cat) => (
                      <div className="about-one__list__item" key={cat.id}>
                        <span className="about-one__list__icon">
                          <svg viewBox="0 0 24 24" style={{ width: '20px', height: '20px', verticalAlign: 'middle' }}>
                            <circle cx="12" cy="12" r="10" style={{ fill: 'transparent', stroke: '#00d2ff', strokeWidth: 2 }} />
                            <polyline points="16 10 11 15 8 12" style={{ fill: 'transparent', stroke: '#00d2ff', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
                          </svg>
                        </span>
                        {cat.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <img src="/images/about-shape-1-2.png" alt="shape" className="about-one__shape" />
        <img src="/images/about-money-1-1.png" alt="shape" className="about-one__money" loading="lazy" />
      </section>

      {/* Working Process */}
      <section id="process" className="work-process-one section-space">
        <div className="container">
          <div className="sec-title sec-title--center">
            <div className="sec-title__top">
              <div className="sec-title__shape">
                <div className="sec-title__shape__one" />
                <div className="sec-title__shape__two" />
              </div>
              <h6 className="sec-title__tagline">how it works</h6>
              <div className="sec-title__shape">
                <div className="sec-title__shape__one" />
                <div className="sec-title__shape__two" />
              </div>
            </div>
            <h3 className="sec-title__title">our working process</h3>
          </div>
          <div className="row gutter-y-30">
            {PROCESS_STEPS.map((step, i) => (
              <div className="col-xl-3 col-lg-4 col-md-6" key={step.title}>
                <div className={`work-process-one__item${step.down ? ' work-process-one__item--down' : ''}`}>
                  <div className="work-process-one__item__image">
                    <img src={step.image} alt={step.title} loading="lazy" />
                    <div className="work-process-one__item__number">step 0{i + 1}</div>
                    <svg className="work-process-one__item__shape" viewBox="0 0 242 67" fill="none">
                      <path d="M239.497 33.8939L207.961 65.4318H4L35.5698 33.8939L4 2.35596H207.961L239.497 33.8939Z" />
                    </svg>
                    <svg className="work-process-one__item__circle" width="136" height="32" viewBox="0 0 136 32" fill="none">
                      <path d="M67.9555 0.758301C105.486 0.758301 135.894 7.52133 135.894 15.8938C135.894 24.2491 105.469 31.0292 67.9555 31.0292C30.425 31.0292 7.21871e-06 24.2491 7.21871e-06 15.8938C-0.0171143 7.53845 30.425 0.758301 67.9555 0.758301Z" />
                    </svg>
                  </div>
                  <div className="work-process-one__item__content">
                    <h3 className="work-process-one__item__title">{step.title}</h3>
                    <p className="work-process-one__item__text">{step.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-one section-space-top" id="services">
        <div className="services-one__bg" style={{ backgroundImage: 'url(/images/services-bg-1-1.png)' }} />
        <div className="container">
          <div className="sec-title sec-title--center">
            <div className="sec-title__top">
              <div className="sec-title__shape">
                <div className="sec-title__shape__one" />
                <div className="sec-title__shape__two" />
              </div>
              <h6 className="sec-title__tagline">What We’re Offering</h6>
              <div className="sec-title__shape">
                <div className="sec-title__shape__one" />
                <div className="sec-title__shape__two" />
              </div>
            </div>
          </div>
        </div>
        <div className="services-one__slide">
          {LOAN_CATEGORIES.map((cat, idx) => (
            <React.Fragment key={cat.id}>
              <h2 className={`services-one__slide__text ${idx % 2 === 0 ? 'services-one__slide__text--one' : 'services-one__slide__text--two'}`}>
                {cat.label}
              </h2>
              <span className="services-one__slide__icon"><i className="fas fa-graduation-cap" /></span>
            </React.Fragment>
          ))}
        </div>
        <div className="container">
          <div className="services-one__main-tab-box tabs-box">
            <div className="tab-box-buttons">
              <ul className="tab-buttons">
                {LOAN_CATEGORIES.map((cat) => (
                  <li
                    key={cat.id}
                    className={`tab-btn${activeServiceId === cat.id ? ' active-btn' : ''}`}
                    onClick={() => setActiveServiceId(cat.id)}
                  >
                    <div className="tab-btn__inner">
                      {cat.label}
                      <Link
                        to={`/apply-loan?category=${encodeURIComponent(cat.value)}`}
                        className="tab-btn__icon"
                        aria-label={`Apply for ${cat.label}`}
                      >
                        <span style={{ fontWeight: 700 }}>→</span>
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="tabs-content">
              <div className="tab active-tab" style={{ display: 'block' }}>
                <div className="services-one__service">
                  <Link
                    to={`/apply-loan?category=${encodeURIComponent(activeService.value)}`}
                    className="services-one__service__image"
                  >
                    <img src={activeService.image} alt={activeService.label} loading="lazy" />
                    <img src={activeService.image} alt={activeService.label} loading="lazy" />
                    <span className="services-one__service__overlay" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section (Aloan staff only) */}
      <section className="team-one section-space" id="team">
        <div className="container">
          <div className="sec-title sec-title--center">
            <div className="sec-title__top">
              <div className="sec-title__shape">
                <div className="sec-title__shape__one" />
                <div className="sec-title__shape__two" />
              </div>
              <h6 className="sec-title__tagline">our team</h6>
              <div className="sec-title__shape">
                <div className="sec-title__shape__one" />
                <div className="sec-title__shape__two" />
              </div>
            </div>
            <h3 className="sec-title__title">our awesome team</h3>
          </div>
          <div className="row gutter-y-30 justify-content-center">
            {TEAM_MEMBERS.map((member) => (
              <div className="col-lg-4 col-md-6" key={member.name}>
                <div className="team-card">
                  <div className="team-card__image">
                    <img src={member.image} alt={member.name} loading="lazy" />
                  </div>
                  <div className="team-card__hover">
                    <div className="team-card__identity">
                      <h3 className="team-card__name">{member.name}</h3>
                      <p className="team-card__designation">{member.role}</p>
                    </div>
                    <div className="team-card__overlay" />
                  </div>
                  <div className="team-card__shape">
                    <svg className="team-card__shape__one" viewBox="0 0 91 103" fill="none">
                      <path d="M89 5.96046e-06L89 22.6564C89 41.0383 74.0985 55.9399 55.7166 55.9399L44.9632 55.9399C32.5202 55.9399 22.4331 66.0755 22.4331 78.5185V78.5185C22.4331 90.908 12.3895 101 -4.88758e-06 101V101" />
                    </svg>
                    <svg className="team-card__shape__two" viewBox="0 0 91 103" fill="none">
                      <path d="M2 103L2 80.3436C2 61.9617 16.9015 47.0601 35.2834 47.0601H46.0368C58.4798 47.0601 68.5669 36.9245 68.5669 24.4815V24.4815C68.5669 12.092 78.6105 2 91 2V2" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-one section-space">
        <div className="container">
          <div className="row gutter-y-50 align-items-center">
            <div className="col-lg-6">
              <div className="faq-one__image">
                <div className="faq-one__image__inner">
                  <img src="/images/faq-1-1.jpg" alt="FAQ" loading="lazy" />
                </div>
                <img src="/images/faq-border-1-1.png" alt="border" className="faq-one__image__border" />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="faq-one__content">
                <div className="sec-title">
                  <div className="sec-title__top">
                    <div className="sec-title__shape">
                      <div className="sec-title__shape__one" />
                      <div className="sec-title__shape__two" />
                    </div>
                    <h6 className="sec-title__tagline">FAQ</h6>
                  </div>
                  <h3 className="sec-title__title">
                    frequently Asked <br /> Questions ?
                  </h3>
                </div>
                <div className="faq-one__accordion">
                  <div className="faq-accordion easilon-accordion">
                    {HOME_FAQS.map((item, idx) => {
                      const isOpen = openFaqIdx === idx;
                      return (
                        <div className={`accordion${isOpen ? ' active' : ''}`} key={item.q}>
                          <div
                            className="accordion-title"
                            onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                            style={{ cursor: 'pointer' }}
                          >
                            <h4>
                              {item.q}
                              <span className="accordion-title__icon" />
                            </h4>
                          </div>
                          {isOpen && (
                            <div className="accordion-content" style={{ display: 'block' }}>
                              <div className="inner">
                                <p>{item.a}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <img src="/images/faq-shape-1-1.png" alt="shape" className="faq-one__shape" />
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-one section-space" id="testimonials">
        <div className="container">
          <div className="row align-items-center justify-content-center">
            <div className="col-xl-8 col-lg-10">
              <div className="testimonials-one__slider">
                <div
                  className="testimonials-one__slider__bg"
                  style={{ backgroundImage: 'url(/images/testimonial-card-bg-1-1.png)' }}
                />
                <div className="testimonials-one__item">
                  <div className="testimonial-card">
                    <svg className="testimonial-card__icon" viewBox="0 0 56 41" fill="none">
                      <path d="M0 25.4448H11.1378L3.71259 41H14.8504L22.2756 25.4448V0H0V25.4448Z" fill="var(--easilon-base)" />
                      <path d="M33.4134 25.4448H44.5512L37.126 41H48.2638L55.689 25.4448V0H33.4134V25.4448Z" fill="var(--easilon-base)" />
                    </svg>
                    <div className="testimonial-card__rating" style={{ color: '#FFC107', fontSize: '18px', marginBottom: '20px' }}>
                      ⭐⭐⭐⭐⭐
                    </div>
                    <p className="testimonial-card__text" style={{ color: '#fff' }}>
                      {TESTIMONIALS[testimonialIdx].text}
                    </p>
                    <div className="testimonial-card__meta">
                      <div className="testimonial-card__meta__info">
                        <h4 className="testimonial-card__meta__name" style={{ color: '#fff' }}>
                          {TESTIMONIALS[testimonialIdx].name}
                        </h4>
                        <p className="testimonial-card__meta__designation" style={{ color: '#00d2ff' }}>
                          {TESTIMONIALS[testimonialIdx].role}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '16px', position: 'relative', zIndex: 2 }}>
                  {TESTIMONIALS.map((t, idx) => (
                    <button
                      key={t.name}
                      type="button"
                      aria-label={`Testimonial ${idx + 1}`}
                      onClick={() => setTestimonialIdx(idx)}
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        border: 'none',
                        cursor: 'pointer',
                        backgroundColor: idx === testimonialIdx ? '#00d2ff' : 'rgba(255,255,255,0.4)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="company-transparency-one section-space" id="contact" style={{ padding: '80px 0' }}>
        <div
          className="company-transparency-one__bg"
          style={{ backgroundImage: 'url(/images/company-transparency-bg-1-1.jpg)' }}
        />
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <div className="sec-title sec-title--center">
                <div className="sec-title__top">
                  <div className="sec-title__shape">
                    <div className="sec-title__shape__one" />
                    <div className="sec-title__shape__two" />
                  </div>
                  <h6 className="sec-title__tagline" style={{ color: '#00d2ff', textTransform: 'uppercase' }}>
                    Get in Touch
                  </h6>
                </div>
                <h3 className="sec-title__title" style={{ color: '#fff' }}>We're Here to Help</h3>
              </div>
              <p style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 40px', fontSize: '16px', color: '#fff' }}>
                Have questions about our student loans, application process, or repayments? Our friendly team is ready to assist you. Contact us today and let us help you find the financial support you need to continue your studies.
              </p>
            </div>
          </div>
          <div className="row text-center" style={{ marginBottom: '40px' }}>
            <div className="col-md-4 mb-4">
              <h4 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '10px', color: '#fff' }}>Phone</h4>
              <p style={{ color: '#fff' }}>{COMPANY_INFO.phone1} / {COMPANY_INFO.phone2}</p>
            </div>
            <div className="col-md-4 mb-4">
              <h4 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '10px', color: '#fff' }}>Email</h4>
              <p style={{ color: '#00d2ff' }}>
                <a href={`mailto:${COMPANY_INFO.email}`} style={{ color: '#00d2ff' }}>{COMPANY_INFO.email}</a>
              </p>
            </div>
            <div className="col-md-4 mb-4">
              <h4 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '10px', color: '#fff' }}>Location</h4>
              <p style={{ color: '#fff' }}>
                Thohoyandou, Limpopo,<br />South Africa
              </p>
            </div>
          </div>
          <div className="row">
            <div className="col-md-12 text-center" style={{ marginBottom: '40px' }}>
              <h4 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '10px', color: '#fff' }}>Business Hours</h4>
              <p style={{ color: '#fff' }}>{COMPANY_INFO.hours}</p>
            </div>
          </div>
          <div className="row">
            <div className="col-md-12 d-flex justify-content-center mt-5">
              <div className="company-transparency-one__call">
                <span className="company-transparency-one__call__icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '24px', height: '24px' }}>
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </span>
                <div className="company-transparency-one__call__content">
                  <p className="company-transparency-one__call__title">Contact Us Anytime</p>
                  <a href={COMPANY_INFO.phone1Href} className="company-transparency-one__call__number" style={{ fontSize: '24px' }}>
                    {COMPANY_INFO.phone1} / {COMPANY_INFO.phone2}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Loan CTA */}
      <section className="quick-loan-one">
        <div className="container">
          <div className="quick-loan-one__inner">
            <div className="quick-loan-one__bg">
              <div
                className="quick-loan-one__bg__inner"
                style={{ backgroundImage: 'url(/images/quick-loan-1-1-.jpg)' }}
              />
            </div>
            <div className="quick-loan-one__content">
              <div className="sec-title">
                <div className="sec-title__top">
                  <div className="sec-title__shape">
                    <div className="sec-title__shape__one" />
                    <div className="sec-title__shape__two" />
                  </div>
                  <h6 className="sec-title__tagline">get a quick loan</h6>
                </div>
                <h3 className="sec-title__title">Get a Student Loan Quickly</h3>
              </div>
              <Link to={`/apply-loan?amount=${loanAmount}&term=${loanDays}`} className="easilon-btn easilon-btn--white">
                <span>Apply for loan</span>
                <span className="easilon-btn__icon">
                  <span style={{ fontSize: '18px', fontWeight: 'bold', marginLeft: '5px' }}>»</span>
                </span>
              </Link>
              <img src="/images/quick-loan-money-1-1.png" alt="money" className="quick-loan-one__money" loading="lazy" />
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
