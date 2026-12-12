import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  PlusCircle,
  Clock,
  MapPin,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  SOURCE_TYPES,
  formatCountdownLabel,
  getDefaultImageForCategory,
} from '../data/initialListings';
import { evaluateListingPriority } from '../utils/matchingEngine';
import DietaryBadge from './DietaryBadge';
import RealityCheckSection from './RealityCheckSection';

export default function OverviewView({
  impact,
  listings,
  receivers,
  onOpenClaimModal,
}) {
  const navigate = useNavigate();
  const [showcaseFilter, setShowcaseFilter] = useState('All');

  const showcaseItems = useMemo(() => {
    return listings
      .filter((item) => item.status !== 'Picked Up')
      .filter((item) =>
        showcaseFilter === 'All' ? true : item.sourceType === showcaseFilter
      )
      .map((item) => ({
        ...item,
        priority: evaluateListingPriority(item, receivers),
      }))
      .sort((a, b) => b.priority.score - a.priority.score)
      .slice(0, 4);
  }, [listings, receivers, showcaseFilter]);

  return (
    <div>
      {/* Photographic Hero */}
      <section className="photo-hero-shell" aria-label="Platform mission">
        <div className="photo-hero-stage">
          <img
            src="/images/hero-kitchen.jpg"
            alt="Volunteers preparing fresh community meals in large kitchen kettles"
            className="photo-hero-img"
          />
          <div className="photo-hero-scrim" aria-hidden="true" />

          <div className="hero-floating-card">
            <div className="hero-kicker-italic">Evening Surplus Dispatch</div>
            <h1
              className="editorial-h1"
              style={{ fontSize: 'clamp(1.7rem, 2.9vw, 2.3rem)' }}
            >
              Route Good Food Before the Window Closes
            </h1>
            <p
              style={{
                fontSize: '0.95rem',
                color: 'var(--text-secondary)',
                marginTop: '10px',
                lineHeight: 1.55,
              }}
            >
              Hostels, restaurants, and households log safe Veg and Non-Veg
              surplus in under a minute. Rescued surplus food is shared with
              community kitchens, shelters, and individuals or families
              experiencing food insecurity, and when smaller portions or urgent
              batches are available, nearby community members who need a meal
              can also claim them so good food is never wasted.
            </p>

            <div className="hero-actions" style={{ marginTop: '18px' }}>
              <Link to="/donate" className="btn btn-primary">
                <PlusCircle size={16} />
                <span>Share Surplus Food</span>
              </Link>
              <Link to="/feed" className="btn btn-secondary">
                <span>Browse Available Feed ({impact.availableCount})</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>

        <div className="hero-commitment-band">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={16} />
            <span>
              Verified Community Kitchens &amp; Shelters · Timely Pickup for
              Perishable Meals
            </span>
          </div>

          <div className="hero-band-metrics tabular-nums">
            <span>
              <strong>{impact.pipelineServings}</strong> servings queued (
              {impact.pipelineKg} kg)
            </span>
            <span>·</span>
            <span>
              <strong>{impact.mealsProvided}</strong> meals shared (
              {impact.kgDiverted} kg)
            </span>
            <span>·</span>
            <span>
              <strong>{impact.co2eAvoidedKg} kg</strong> CO2e avoided
            </span>
          </div>
        </div>
      </section>

      {/* Photographic Surplus Showcase Strip */}
      <section className="showcase-section" aria-label="Featured surplus batches">
        <div className="showcase-header">
          <div>
            <span className="eyebrow">Live Neighborhood Kitchens</span>
            <h2 className="editorial-h2">Active Surplus Batches Tonight</h2>
          </div>

          <div className="pill-tabs" role="tablist" aria-label="Showcase filter">
            {['All', ...SOURCE_TYPES].map((src) => (
              <button
                key={src}
                type="button"
                role="tab"
                aria-selected={showcaseFilter === src}
                className={`pill-tab ${showcaseFilter === src ? 'is-active' : ''}`}
                onClick={() => setShowcaseFilter(src)}
              >
                {src === 'All' ? 'All Sources' : `${src}s`}
              </button>
            ))}
            <Link
              to="/feed"
              className="pill-tab"
              style={{
                color: 'var(--accent-blue-deep)',
                fontWeight: 600,
              }}
            >
              View All →
            </Link>
          </div>
        </div>

        <div className="showcase-grid">
          {showcaseItems.map((item) => {
            const imgSrc =
              item.imageUrl ||
              getDefaultImageForCategory(item.category, item.foodItem);

            return (
              <article key={item.id} className="showcase-card">
                <div className="showcase-media">
                  <img src={imgSrc} alt={item.foodItem} loading="lazy" />
                  <span
                    className={`showcase-overlay-badge ${
                      item.priority.isUrgent ? 'is-urgent' : ''
                    }`}
                  >
                    {item.status === 'Claimed'
                      ? 'Claimed'
                      : item.priority.isUrgent
                      ? 'Urgent'
                      : 'Available'}
                  </span>
                  <span className="showcase-source-pill">{item.sourceType}</span>
                </div>

                <div className="showcase-body">
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                        marginBottom: '6px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <DietaryBadge dietaryType={item.dietaryType} compact />
                      <span
                        className={`countdown-badge ${
                          item.priority.isUrgent ? 'is-urgent' : ''
                        }`}
                        style={{ padding: '2px 6px', fontSize: '0.68rem' }}
                      >
                        <Clock size={11} />
                        <span>
                          {formatCountdownLabel(item.minutesRemaining, item.status)}
                        </span>
                      </span>
                    </div>

                    <h3 className="showcase-title">{item.foodItem}</h3>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        marginTop: '4px',
                      }}
                    >
                      {item.sourceName}
                    </div>
                  </div>

                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: '0.82rem',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '8px',
                      paddingTop: '8px',
                      borderTop: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span>
                      <strong>{item.servings}</strong> servings ({item.weightKg}{' '}
                      kg)
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      <MapPin
                        size={12}
                        style={{ display: 'inline', verticalAlign: '-1px' }}
                      />{' '}
                      {item.locality}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '8px',
                    }}
                  >
                    {item.status === 'Available' ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%' }}
                        onClick={() => onOpenClaimModal(item, 'Claim Meal')}
                      >
                        <CheckCircle2 size={13} />
                        <span>Claim Meal</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ width: '100%' }}
                        onClick={() => navigate('/feed')}
                      >
                        <span>In Progress</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <RealityCheckSection />

      <section aria-label="How Ahaar-Jeet works">
        <div className="workflow-grid">
          <article className="workflow-card">
            <div className="workflow-step-num">01 / SHARE IN 45 SECONDS</div>
            <h3>Post Veg &amp; Non-Veg surplus</h3>
            <p>
              Hostel wardens, restaurant staff, or households upload a quick
              photo, select Pure Veg or Non-Veg, verify freshness checks, and
              note safe pickup windows.
            </p>
          </article>

          <article className="workflow-card">
            <div className="workflow-step-num">02 / TIMELY COORDINATION</div>
            <h3>Connect kitchens, volunteers &amp; neighbors</h3>
            <p>
              Community kitchens, shelters, and local individuals in need of a
              meal can claim available batches or volunteer to deliver warm food
              before spoilage.
            </p>
          </article>

          <article className="workflow-card">
            <div className="workflow-step-num">03 / VERIFIED HANDOFF</div>
            <h3>Track real human &amp; waste impact</h3>
            <p>
              Every completed pickup updates meals shared, landfill kg
              diverted, and methane avoided while encouraging thoughtful kitchen
              planning.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
