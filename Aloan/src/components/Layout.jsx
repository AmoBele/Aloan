import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { COMPANY_INFO, LOAN_CATEGORIES } from '../data/siteData';

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 60);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNewsletter = (e) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setNewsletterMsg('Please enter a valid email address.');
      return;
    }
    setNewsletterMsg('Thank you for subscribing to Aloan updates.');
    setNewsletterEmail('');
  };

  return (
    <div className="page-wrapper">
      <header
        className="main-header main-header--one sticky-header sticky-header--normal"
        style={{ background: '#ffffff', width: '100%' }}
      >
        <div className="container-fluid">
          <div className="main-header__inner">
            <div className="main-header__logo">
              <Link to="/">
                <img
                  src="/images/logo-dark.png"
                  alt="Aloan Logo"
                  style={{ height: '55px', width: 'auto', display: 'block' }}
                />
              </Link>
            </div>
            <nav className="main-header__nav main-menu">
              <ul className="main-menu__list">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/#about">About</Link></li>
                <li><Link to="/#team">Team</Link></li>
                <li><Link to="/track-loan">Track Loan</Link></li>
                <li><Link to="/policy">Policy</Link></li>
                <li><Link to="/#contact">Contact</Link></li>
                <li>
                  <Link
                    to="/login"
                    style={{ color: 'var(--easilon-base, #00c5d4)', fontWeight: 'bold' }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      style={{ width: '14px', height: '14px', marginRight: '4px', position: 'relative', top: '-2px' }}
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    Admin
                  </Link>
                </li>
              </ul>
            </nav>
            <div className="main-header__right">
              <button
                type="button"
                aria-label="Toggle navigation"
                className={`mobile-nav__btn mobile-nav__toggler${mobileOpen ? ' expanded' : ''}`}
                onClick={() => setMobileOpen((prev) => !prev)}
              >
                <span />
                <span />
                <span />
              </button>
              <Link to="/apply-loan" className="easilon-btn main-header__btn">
                <span>Apply for loan</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="main-footer main-footer--home">
        <div className="main-footer__bg" style={{ backgroundImage: 'url(/images/footer-bg-1-1.png)' }} />
        <div className="main-footer__top">
          <div className="container">
            <div className="row gutter-y-40">
              <div className="col-xl-4 col-lg-6">
                <div className="footer-widget footer-widget--about">
                  <Link to="/" className="footer-widget__logo">
                    <h2 style={{ color: '#fff', fontWeight: 'bold', margin: 0 }}>{COMPANY_INFO.shortName}</h2>
                  </Link>
                  <p className="footer-widget__about-text">
                    Aloan provides fast, secure, and affordable student loans to help cover study essentials, transport, accommodation, and emergency expenses. We're committed to supporting students throughout their academic journey.
                  </p>
                  <h4 style={{ color: '#fff', marginBottom: '15px', fontSize: '16px' }}>Stay Updated</h4>
                  <form className="footer-widget__newsletter mc-form" onSubmit={handleNewsletter}>
                    <input
                      type="text"
                      name="EMAIL"
                      placeholder="Enter Your Email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                    />
                    <button type="submit">
                      <span>Subscribe</span>
                    </button>
                  </form>
                  {newsletterMsg && (
                    <div className="mc-form__response">
                      <p className="mc-message" style={{ color: '#00c5d4', marginTop: '8px' }}>{newsletterMsg}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-xl-2 col-lg-3 col-md-3 col-sm-6">
                <div className="footer-widget footer-widget--links footer-widget--links-one">
                  <h2 className="footer-widget__title">Explore</h2>
                  <ul className="list-unstyled footer-widget__links">
                    <li><Link to="/">Home</Link></li>
                    <li><Link to="/#about">About Us</Link></li>
                    <li><Link to="/#services">Our Services</Link></li>
                    <li><Link to="/#team">Meet the Team</Link></li>
                    <li><Link to="/#contact">Contact Us</Link></li>
                    <li><Link to="/policy">Policy</Link></li>
                  </ul>
                </div>
              </div>

              <div className="col-xl-3 col-lg-3 col-md-4 col-sm-6">
                <div className="footer-widget footer-widget--links footer-widget--links-two">
                  <h2 className="footer-widget__title">Our Services</h2>
                  <ul className="list-unstyled footer-widget__links">
                    {LOAN_CATEGORIES.map((cat) => (
                      <li key={cat.id}>
                        <Link to={`/apply-loan?category=${encodeURIComponent(cat.value)}`}>{cat.label}</Link>
                      </li>
                    ))}
                    <li><Link to="/track-loan">Track Loan Status</Link></li>
                  </ul>
                </div>
              </div>

              <div className="col-xl-3 col-lg-6 col-md-5">
                <div className="footer-widget footer-widget--contact">
                  <h2 className="footer-widget__title">Get in Touch</h2>
                  <ul className="list-unstyled footer-widget__info">
                    <li>
                      <span className="footer-widget__info__icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" style={{ width: '20px', height: '20px' }}>
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </span>
                      <span>{COMPANY_INFO.location}</span>
                    </li>
                    <li>
                      <span className="footer-widget__info__icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" style={{ width: '20px', height: '20px' }}>
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                          <polyline points="22,6 12,13 2,6" />
                        </svg>
                      </span>
                      <a href={`mailto:${COMPANY_INFO.email}`}>{COMPANY_INFO.email}</a>
                    </li>
                    <li>
                      <span className="footer-widget__info__icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" style={{ width: '20px', height: '20px' }}>
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                      </span>
                      <a href={COMPANY_INFO.phone1Href}>{COMPANY_INFO.phone1}</a> /{' '}
                      <a href={COMPANY_INFO.phone2Href}>{COMPANY_INFO.phone2}</a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="main-footer__bottom">
          <div className="container">
            <div className="main-footer__bottom__inner">
              <div className="row gutter-y-40 align-items-center">
                <div className="col-md-5" />
                <div className="col-md-7">
                  <div className="main-footer__bottom__copyright">
                    <p className="main-footer__copyright">
                      © Copyright {new Date().getFullYear()} by Aloan.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <div className={`mobile-nav__wrapper${mobileOpen ? ' expanded' : ''}`}>
        <div className="mobile-nav__overlay mobile-nav__toggler" onClick={() => setMobileOpen(false)} />
        <div className="mobile-nav__content">
          <span className="mobile-nav__close mobile-nav__toggler" onClick={() => setMobileOpen(false)}>
            <i className="fa fa-times" />
          </span>
          <div className="logo-box logo-retina">
            <Link to="/" aria-label="logo image">
              <img src="/images/logo-light.png" width="155" alt="Aloan" />
            </Link>
          </div>
          <div className="mobile-nav__container">
            <ul className="main-menu__list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/#about">About</Link></li>
              <li><Link to="/#team">Team</Link></li>
              <li><Link to="/track-loan">Track Loan</Link></li>
              <li><Link to="/policy">Policy</Link></li>
              <li><Link to="/#contact">Contact</Link></li>
              <li><Link to="/login">Admin</Link></li>
              <li><Link to="/apply-loan">Apply for loan</Link></li>
            </ul>
          </div>
          <ul className="mobile-nav__contact list-unstyled">
            <li>
              <span className="mobile-nav__contact__icon"><i className="fa fa-envelope" /></span>
              <a href={`mailto:${COMPANY_INFO.email}`}>{COMPANY_INFO.email}</a>
            </li>
            <li>
              <span className="mobile-nav__contact__icon"><i className="fa fa-phone-alt" /></span>
              <a href={COMPANY_INFO.phone1Href}>{COMPANY_INFO.phone1}</a>
            </li>
          </ul>
        </div>
      </div>

      {showTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="scroll-to-target scroll-to-top show"
          style={{ border: 'none', cursor: 'pointer' }}
        >
          <span className="scroll-to-top__text">back top</span>
          <span className="scroll-to-top__wrapper"><span className="scroll-to-top__inner" /></span>
        </button>
      )}
    </div>
  );
}
