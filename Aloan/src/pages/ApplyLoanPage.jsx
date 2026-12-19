import React, { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import { API_BASE } from '../config/api';
import { LOAN_CATEGORIES } from '../data/siteData';

const DOC_FIELDS = [
  { key: 'doc_id', label: 'South African ID*', prompt: 'Drag & Drop ID here' },
  { key: 'doc_student_card', label: 'Student Card*', prompt: 'Drag & Drop Student Card here' },
  { key: 'doc_reg', label: 'Proof of Registration*', prompt: 'Drag & Drop Proof of Reg here' },
  { key: 'doc_bank', label: 'Bank Confirmation*', prompt: 'Drag & Drop Bank Confirmation' },
];

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (err) => reject(err);
  });
}

export default function ApplyLoanPage() {
  const [searchParams] = useSearchParams();
  const initialAmount = useMemo(() => {
    const val = Number(searchParams.get('amount'));
    return !Number.isNaN(val) && val >= 50 && val <= 5000 ? val : 1000;
  }, [searchParams]);

  const initialCategory = useMemo(() => {
    const raw = (searchParams.get('category') || '').toLowerCase();
    const match = LOAN_CATEGORIES.find((c) => c.value.toLowerCase() === raw);
    return match ? match.value : '';
  }, [searchParams]);

  const initialTerm = useMemo(() => {
    const raw = searchParams.get('term');
    if (!raw) return '15 Days';
    return raw.toLowerCase().includes('day') ? raw : `${raw} Days`;
  }, [searchParams]);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    full_name: '',
    id_number: '',
    phone: '',
    email: '',
    location: '',
    accommodation_type: '',
    home_address: '',
    city: '',
    res_name: '',
    room_number: '',
    emergency_name: '',
    emergency_relation: '',
    emergency_phone: '',
    loan_category: initialCategory,
    loan_amount: initialAmount,
    term_of_use: initialTerm,
    bank_name: '',
    account_number: '',
    decl_true: false,
    decl_terms: false,
  });

  const [files, setFiles] = useState({
    doc_id: null,
    doc_student_card: null,
    doc_reg: null,
    doc_bank: null,
  });

  const [gpsStatus, setGpsStatus] = useState('idle'); // idle | loading | captured
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedLoanId, setSubmittedLoanId] = useState('');
  const formRef = useRef(null);
  const fileInputsRef = useRef({});

  const repaymentAmount = Math.round(Number(form.loan_amount || 0) * 1.35);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const scrollToForm = () => {
    if (formRef.current) {
      window.scrollTo({ top: formRef.current.offsetTop - 100, behavior: 'smooth' });
    }
  };

  const validateCurrentStep = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!form.full_name.trim() || !/^[a-zA-Z\s]+$/.test(form.full_name.trim())) {
        setErrorMsg('Please enter a valid full name (letters and spaces only).');
        return false;
      }
      if (!/^[0-9]{13}$/.test(form.id_number)) {
        setErrorMsg('SA ID Number must be exactly 13 digits.');
        return false;
      }
      if (!/^[0-9]{10}$/.test(form.phone)) {
        setErrorMsg('Phone Number must be exactly 10 digits.');
        return false;
      }
      if (!form.email.trim() || !form.email.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        return false;
      }
      if (!form.location.trim()) {
        setErrorMsg('Please capture your current location.');
        return false;
      }
      if (!form.accommodation_type) {
        setErrorMsg('Please select your accommodation type.');
        return false;
      }
      if (form.accommodation_type === 'Home' && (!form.home_address.trim() || !form.city.trim())) {
        setErrorMsg('Please provide your home address and city/town.');
        return false;
      }
      if (form.accommodation_type === 'Res' && (!form.res_name.trim() || !form.room_number.trim())) {
        setErrorMsg('Please provide your residence name and room number.');
        return false;
      }
      if (!form.emergency_name.trim() || !form.emergency_relation.trim() || !/^[0-9]{10}$/.test(form.emergency_phone)) {
        setErrorMsg('Please provide valid emergency contact details (10-digit phone number).');
        return false;
      }
    } else if (step === 2) {
      if (!form.loan_category) {
        setErrorMsg('Please select a loan category.');
        return false;
      }
      if (!form.bank_name.trim() || !/^[0-9]+$/.test(form.account_number)) {
        setErrorMsg('Please provide a valid bank name and numeric account number.');
        return false;
      }
    } else if (step === 3) {
      for (const doc of DOC_FIELDS) {
        if (!files[doc.key]) {
          setErrorMsg(`Please attach: ${doc.label.replace('*', '')}.`);
          return false;
        }
      }
      if (!form.decl_true || !form.decl_terms) {
        setErrorMsg('Please accept both declaration checkboxes to submit.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep() && step < 3) {
      setStep((s) => s + 1);
      scrollToForm();
    }
  };

  const handlePrev = () => {
    setErrorMsg('');
    if (step > 1) {
      setStep((s) => s - 1);
      scrollToForm();
    }
  };

  const handleCaptureLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by this browser.');
      return;
    }
    setGpsStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateField('location', `${pos.coords.latitude}, ${pos.coords.longitude}`);
        setGpsStatus('captured');
      },
      (err) => {
        setGpsStatus('idle');
        setErrorMsg(`Error getting location: ${err.message}`);
      }
    );
  };

  const handleFileAttach = (key, fileList) => {
    if (fileList && fileList.length > 0) {
      setFiles((prev) => ({ ...prev, [key]: fileList[0] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone,
        loan_type: form.loan_category || 'Study Essentials',
        amount: String(form.loan_amount),
        term: form.term_of_use,
        student_number: form.id_number,
        id_number: form.id_number,
        accommodation_type: form.accommodation_type,
        home_address: form.home_address,
        city: form.city,
        res_name: form.res_name,
        room_number: form.room_number,
        emergency_name: form.emergency_name,
        emergency_relation: form.emergency_relation,
        emergency_phone: form.emergency_phone,
        bank_name: form.bank_name,
        account_number: form.account_number,
        location: form.location,
        doc_id: await fileToBase64(files.doc_id),
        doc_student_card: await fileToBase64(files.doc_student_card),
        doc_reg: await fileToBase64(files.doc_reg),
        doc_bank: await fileToBase64(files.doc_bank),
      };

      const res = await fetch(`${API_BASE}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setSubmittedLoanId(result.loan_id || 'Pending');
        scrollToForm();
      } else {
        setErrorMsg(result.error || 'Failed to submit application.');
      }
    } catch {
      setErrorMsg('A network error occurred. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <PageHeader title="Apply For Loan" />
      <section className="apply-loan section-space">
        <div className="container">
          <div ref={formRef} className="multistep-container">
            {submittedLoanId ? (
              <div className="text-center" style={{ padding: '40px 20px' }}>
                <div style={{ fontSize: '54px', color: '#4CAF50', marginBottom: '16px' }}>✓</div>
                <h2>Application Submitted Successfully!</h2>
                <p style={{ margin: '12px 0' }}>
                  Your Loan ID is <strong>{submittedLoanId}</strong>. Your application is under review—please check your email for confirmation.
                </p>
                <Link to="/track-loan" className="easilon-btn mt-3">
                  <span>Track Loan Status</span>
                </Link>
              </div>
            ) : (
              <form className="apply-loan__form" onSubmit={handleSubmit}>
                <div className="step-indicator">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className={`step-dot${step === n ? ' active' : step > n ? ' completed' : ''}`}
                    >
                      {n}
                    </div>
                  ))}
                </div>

                {errorMsg && (
                  <div
                    style={{
                      background: '#fef2f2',
                      color: '#b91c1c',
                      border: '1px solid #fecaca',
                      padding: '12px 16px',
                      borderRadius: '6px',
                      marginBottom: '20px',
                    }}
                  >
                    {errorMsg}
                  </div>
                )}

                {step === 1 && (
                  <div className="form-step active">
                    <h2 className="apply-loan__details__title">1. Personal Information</h2>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="apply-loan__form__control">
                          <label>Full Name*</label>
                          <input
                            type="text"
                            value={form.full_name}
                            onChange={(e) => updateField('full_name', e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="apply-loan__form__control">
                          <label>SA ID Number*</label>
                          <input
                            type="text"
                            maxLength={13}
                            value={form.id_number}
                            onChange={(e) => updateField('id_number', e.target.value.replace(/[^0-9]/g, '').slice(0, 13))}
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="apply-loan__form__control">
                          <label>Phone Number*</label>
                          <input
                            type="tel"
                            maxLength={10}
                            value={form.phone}
                            onChange={(e) => updateField('phone', e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="apply-loan__form__control">
                          <label>Email Address*</label>
                          <input
                            type="email"
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-12">
                        <div className="apply-loan__form__control">
                          <label>Current Location*</label>
                          <input
                            type="text"
                            value={form.location}
                            readOnly
                            placeholder="Click below to capture GPS coordinates"
                            style={{ background: '#f1f1f1' }}
                          />
                          <button
                            type="button"
                            onClick={handleCaptureLocation}
                            className="gps-btn"
                            style={gpsStatus === 'captured' ? { background: '#4CAF50' } : undefined}
                          >
                            {gpsStatus === 'loading'
                              ? 'Getting Location...'
                              : gpsStatus === 'captured'
                              ? '✓ Location Captured'
                              : 'Get Current Location'}
                          </button>
                        </div>
                      </div>

                      <div className="col-md-12 mt-4">
                        <h3 style={{ fontSize: '20px', marginBottom: '15px' }}>Residential Details</h3>
                      </div>
                      <div className="col-md-12">
                        <div className="apply-loan__form__control">
                          <label>Accommodation Type*</label>
                          <select
                            className="form-select-clean"
                            value={form.accommodation_type}
                            onChange={(e) => updateField('accommodation_type', e.target.value)}
                            required
                          >
                            <option value="">Select Accommodation Type</option>
                            <option value="Home">Home Address</option>
                            <option value="Res">University Residence</option>
                          </select>
                        </div>
                      </div>

                      {form.accommodation_type === 'Home' && (
                        <>
                          <div className="col-md-6">
                            <div className="apply-loan__form__control">
                              <label>Home Address*</label>
                              <input
                                type="text"
                                value={form.home_address}
                                onChange={(e) => updateField('home_address', e.target.value)}
                                required
                              />
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="apply-loan__form__control">
                              <label>City / Town*</label>
                              <input
                                type="text"
                                value={form.city}
                                onChange={(e) => updateField('city', e.target.value)}
                                required
                              />
                            </div>
                          </div>
                        </>
                      )}

                      {form.accommodation_type === 'Res' && (
                        <>
                          <div className="col-md-6">
                            <div className="apply-loan__form__control">
                              <label>Residence Name*</label>
                              <input
                                type="text"
                                value={form.res_name}
                                onChange={(e) => updateField('res_name', e.target.value)}
                                required
                              />
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="apply-loan__form__control">
                              <label>Room Number*</label>
                              <input
                                type="text"
                                value={form.room_number}
                                onChange={(e) => updateField('room_number', e.target.value)}
                                required
                              />
                            </div>
                          </div>
                        </>
                      )}

                      <div className="col-md-12 mt-4">
                        <h3 style={{ fontSize: '20px', marginBottom: '15px' }}>Emergency Contact</h3>
                      </div>
                      <div className="col-md-4">
                        <div className="apply-loan__form__control">
                          <label>Contact Name*</label>
                          <input
                            type="text"
                            value={form.emergency_name}
                            onChange={(e) => updateField('emergency_name', e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="apply-loan__form__control">
                          <label>Relationship*</label>
                          <input
                            type="text"
                            placeholder="e.g. Parent / Guardian"
                            value={form.emergency_relation}
                            onChange={(e) => updateField('emergency_relation', e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="apply-loan__form__control">
                          <label>Phone Number*</label>
                          <input
                            type="tel"
                            maxLength={10}
                            value={form.emergency_phone}
                            onChange={(e) => updateField('emergency_phone', e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                            required
                          />
                        </div>
                      </div>
                    </div>
                    <div className="form-actions" style={{ justifyContent: 'flex-end' }}>
                      <button type="button" className="easilon-btn" onClick={handleNext}>
                        <span>Next Step</span>
                      </button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="form-step active">
                    <h2 className="apply-loan__details__title">2. Loan &amp; Banking Details</h2>
                    <div className="row">
                      <div className="col-md-12">
                        <div className="apply-loan__form__control">
                          <label>Loan Category*</label>
                          <select
                            className="form-select-clean"
                            value={form.loan_category}
                            onChange={(e) => updateField('loan_category', e.target.value)}
                            required
                          >
                            <option value="">Select Category</option>
                            {LOAN_CATEGORIES.map((c) => (
                              <option key={c.id} value={c.value}>{c.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="col-md-12">
                        <div className="apply-loan__form__control">
                          <label>
                            Loan Amount (R): <span className="range-value">R{form.loan_amount}</span>
                          </label>
                          <input
                            type="range"
                            min={50}
                            max={5000}
                            step={10}
                            value={form.loan_amount}
                            onChange={(e) => updateField('loan_amount', Number(e.target.value))}
                          />
                          <p style={{ marginTop: '10px', fontWeight: 600, color: '#141414' }}>
                            Total Repayment (35% Interest):{' '}
                            <span style={{ color: '#00CDE5', fontSize: '18px' }}>R{repaymentAmount}</span>
                          </p>
                        </div>
                      </div>
                      <div className="col-md-12 mt-4">
                        <h3 style={{ fontSize: '20px', marginBottom: '15px' }}>Banking Details</h3>
                      </div>
                      <div className="col-md-6">
                        <div className="apply-loan__form__control">
                          <label>Bank Name*</label>
                          <input
                            type="text"
                            value={form.bank_name}
                            onChange={(e) => updateField('bank_name', e.target.value.replace(/[^a-zA-Z\s-]/g, ''))}
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="apply-loan__form__control">
                          <label>Account Number*</label>
                          <input
                            type="text"
                            value={form.account_number}
                            onChange={(e) => updateField('account_number', e.target.value.replace(/[^0-9]/g, ''))}
                            required
                          />
                        </div>
                      </div>
                    </div>
                    <div className="form-actions">
                      <button type="button" className="easilon-btn btn-prev" onClick={handlePrev}>
                        <span>Previous</span>
                      </button>
                      <button type="button" className="easilon-btn" onClick={handleNext}>
                        <span>Next Step</span>
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="form-step active">
                    <h2 className="apply-loan__details__title">3. Documents &amp; Declaration</h2>
                    <div className="row">
                      {DOC_FIELDS.map((doc) => (
                        <div className="col-md-6 mb-4" key={doc.key}>
                          <label>{doc.label}</label>
                          <div
                            className="drag-drop-zone"
                            onClick={() => fileInputsRef.current[doc.key]?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              handleFileAttach(doc.key, e.dataTransfer.files);
                            }}
                          >
                            <p>
                              <i className="fa fa-cloud-upload-alt fa-2x" />
                              <br />
                              {files[doc.key] ? `${files[doc.key].name} attached.` : doc.prompt}
                            </p>
                          </div>
                          <input
                            ref={(el) => {
                              fileInputsRef.current[doc.key] = el;
                            }}
                            type="file"
                            accept="image/*,.pdf"
                            style={{ display: 'none' }}
                            onChange={(e) => handleFileAttach(doc.key, e.target.files)}
                          />
                        </div>
                      ))}

                      <div className="col-md-12 mt-4">
                        <h3 style={{ fontSize: '20px', marginBottom: '15px' }}>Declaration</h3>
                        <div style={{ marginBottom: '10px' }}>
                          <input
                            type="checkbox"
                            id="decl_true"
                            checked={form.decl_true}
                            onChange={(e) => updateField('decl_true', e.target.checked)}
                            style={{ width: 'auto', display: 'inline-block', marginRight: '10px' }}
                          />
                          <label htmlFor="decl_true" style={{ display: 'inline-block' }}>
                            I confirm that the information provided is true and accurate.
                          </label>
                        </div>
                        <div>
                          <input
                            type="checkbox"
                            id="decl_terms"
                            checked={form.decl_terms}
                            onChange={(e) => updateField('decl_terms', e.target.checked)}
                            style={{ width: 'auto', display: 'inline-block', marginRight: '10px' }}
                          />
                          <label htmlFor="decl_terms" style={{ display: 'inline-block' }}>
                            I agree to Aloan's Terms &amp; Conditions and Privacy Policy.
                          </label>
                        </div>
                      </div>
                    </div>
                    <div className="form-actions">
                      <button type="button" className="easilon-btn btn-prev" onClick={handlePrev}>
                        <span>Previous</span>
                      </button>
                      <button type="submit" className="easilon-btn" disabled={submitting}>
                        <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
