import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Send,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

const FAQS = [
  {
    id: 'faq-1',
    question: 'Who can receive donated food through Ahaar-Jeet?',
    answer:
      'Rescued surplus food is shared with community kitchens, shelters, community outreach groups, and individuals or families experiencing food insecurity. When smaller household portions or time-sensitive batches are available, nearby community members who need a meal can also claim them so wholesome food is never wasted.',
  },
  {
    id: 'faq-2',
    question: 'How are Pure Veg and Non-Veg meals kept separate?',
    answer:
      'Every donation requires a mandatory Pure Veg or Non-Veg classification before publishing, displayed with standard green-dot and brown-triangle dietary symbols across the feed. Donors pack Pure Veg and Non-Veg items in completely separate, clearly labeled containers, and receivers with vegetarian-only kitchens can filter the feed to Pure Veg.',
  },
  {
    id: 'faq-3',
    question: 'What are the food safety and packaging rules?',
    answer:
      'Only fresh, untouched or unserved surplus food stored hygienically in clean, sealed food-grade containers may be posted (never plate leftovers or spoiled items). Every donor completes a 3-point hygiene and freshness checklist confirming safe preparation, sealed packing, and an active consumption window.',
  },
  {
    id: 'faq-4',
    question: 'How can hostels, restaurants, and households post daily surplus?',
    answer:
      'Hostel messes, restaurants, bakeries, event kitchens, and households can log surplus food on the Share Surplus Food page in under a minute. Hostels and catering kitchens can also use the Smart Surplus Estimator to calculate remaining portions from expected versus actual diners, or contact us below for recurring evening schedules.',
  },
  {
    id: 'faq-5',
    question: 'How can volunteers coordinate pickups and deliveries?',
    answer:
      'Nearby volunteers can click "Volunteer to Deliver" on any available listing on the Available Food Feed. Confirming generates a 4-digit Pickup Code pass with donor details and one-click copy so volunteers can collect the batch and deliver it smoothly to a verified community kitchen.',
  },
];

const ROLES = [
  'Food Donor',
  'Shelter or NGO',
  'Volunteer',
  'Community Member',
];

export default function FaqEnquiryView({ onSubmitInquiry }) {
  const [openFaqId, setOpenFaqId] = useState('faq-1');

  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Food Donor');
  const [contactInfo, setContactInfo] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (contactInfo.trim().length < 4) {
      setErrorMsg('Please enter a valid email address or phone number.');
      return;
    }
    if (subject.trim().length < 3) {
      setErrorMsg('Please enter a brief subject for your enquiry.');
      return;
    }
    if (message.trim().length < 5) {
      setErrorMsg('Please enter a message (at least 5 characters).');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await onSubmitInquiry({
        fullName,
        role,
        contactInfo,
        subject,
        message,
      });

      setSubmittedRecord({
        fullName: fullName.trim(),
        role,
        subject: subject.trim(),
      });
      setFullName('');
      setContactInfo('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err?.message || 'Unable to save your enquiry right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '22px' }}>
        <span className="eyebrow">Safety Standards, Coordination &amp; Help</span>
        <h1 className="editorial-h2">Frequently Asked Questions &amp; Enquiry</h1>
        <p
          style={{
            fontSize: '0.92rem',
            color: 'var(--text-secondary)',
            marginTop: '4px',
            maxWidth: '68ch',
          }}
        >
          Read about food safety guidelines, Pure Veg and Non-Veg handling, and
          volunteer coordination, or send an enquiry to connect your kitchen,
          shelter, or volunteer route.
        </p>
      </div>

      <div className="faq-layout">
        {/* Accordion FAQs */}
        <section aria-label="Frequently Asked Questions">
          <div className="faq-list">
            {FAQS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <article
                  key={item.id}
                  className={`faq-item ${isOpen ? 'is-open' : ''}`}
                >
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`${item.id}-panel`}
                    onClick={() => toggleFaq(item.id)}
                  >
                    <span>{item.question}</span>
                    {isOpen ? (
                      <ChevronUp
                        size={18}
                        style={{ flexShrink: 0, color: 'var(--accent-forest-deep)' }}
                      />
                    ) : (
                      <ChevronDown
                        size={18}
                        style={{ flexShrink: 0, color: 'var(--text-muted)' }}
                      />
                    )}
                  </button>
                  {isOpen && (
                    <div id={`${item.id}-panel`} className="faq-answer">
                      {item.answer}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Enquiry / Contact Form */}
        <section aria-labelledby="enquiry-form-heading">
          <form className="form-panel" onSubmit={handleSubmit} noValidate>
            <span className="eyebrow">Direct Civic Desk</span>
            <h2
              id="enquiry-form-heading"
              className="editorial-h2"
              style={{ fontSize: '1.3rem', marginBottom: '14px' }}
            >
              Send an Enquiry
            </h2>

            <div className="form-row-2">
              <div>
                <label className="form-label" htmlFor="faq-name">
                  Full Name *
                </label>
                <input
                  id="faq-name"
                  type="text"
                  className="text-input"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="form-label" htmlFor="faq-role">
                  Role *
                </label>
                <select
                  id="faq-role"
                  className="select-input"
                  style={{ width: '100%', padding: '9px 12px', fontSize: '0.9rem' }}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <label className="form-label" htmlFor="faq-contact">
                Email or Phone *
              </label>
              <input
                id="faq-contact"
                type="text"
                className="text-input"
                placeholder="e.g., name@example.org or +91 98450 12345"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <label className="form-label" htmlFor="faq-subject">
                Subject *
              </label>
              <input
                id="faq-subject"
                type="text"
                className="text-input"
                placeholder="e.g., Coordinate regular hostel evening pickup"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <label className="form-label" htmlFor="faq-message">
                Message *
              </label>
              <textarea
                id="faq-message"
                rows={4}
                className="textarea-input"
                placeholder="Share your locality, kitchen or shelter details, preferred pickup times, or question…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                style={{
                  padding: '10px 12px',
                  backgroundColor: 'var(--alert-terracotta-bg)',
                  border: '1px solid var(--alert-terracotta-border)',
                  color: 'var(--alert-terracotta-deep)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                  marginBottom: '14px',
                }}
              >
                {errorMsg}
              </div>
            )}

            {submittedRecord && (
              <div
                role="status"
                style={{
                  padding: '14px',
                  backgroundColor: 'var(--accent-blue-soft)',
                  border: '1px solid var(--palette-blue)',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '14px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: 600,
                    color: 'var(--accent-blue-deep)',
                  }}
                >
                  <CheckCircle2 size={16} />
                  <span>Thank you, your enquiry has been received</span>
                </div>
                <p
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    marginTop: '4px',
                  }}
                >
                  Thank you, <strong>{submittedRecord.fullName}</strong> (
                  {submittedRecord.role}). Your message regarding &ldquo;
                  {submittedRecord.subject}&rdquo; has been saved cleanly, and
                  our local coordination desk will follow up soon.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={isSubmitting}
            >
              <Send size={15} />
              <span>{isSubmitting ? 'Sending Enquiry…' : 'Submit Enquiry'}</span>
            </button>

            <div
              style={{
                marginTop: '14px',
                paddingTop: '12px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
              }}
            >
              <ShieldCheck
                size={15}
                color="var(--accent-forest-deep)"
                style={{ flexShrink: 0, marginTop: '1px' }}
              />
              <span>
                Contact details are stored securely under Row Level Security and
                never displayed publicly.
              </span>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
