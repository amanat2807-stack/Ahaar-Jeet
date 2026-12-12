import React from 'react';
import { Users, Leaf, HeartHandshake, CheckCircle2 } from 'lucide-react';
import { VERIFIED_RECEIVERS } from '../data/initialListings';

export default function ImpactView({
  impact,
  listings,
  receivers,
  lastAppreciation,
  onOpenLastAppreciation,
}) {
  const completedListings = listings.filter((l) => l.status === 'Picked Up');
  const receiverTotal =
    receivers && receivers.length > 0
      ? receivers.length
      : VERIFIED_RECEIVERS.length;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '20px',
        }}
      >
        <div>
          <span className="eyebrow">Dual Impact Ledger · Live Totals</span>
          <h1 className="editorial-h2">
            Human Dignity &amp; Waste-Cycle Stewardship
          </h1>
          <p
            style={{
              fontSize: '0.92rem',
              color: 'var(--text-secondary)',
              marginTop: '4px',
            }}
          >
            Every completed pickup is tracked across two lenses: neighbors
            nourished with dignity, and organic waste kept out of landfills.
          </p>
        </div>

        {lastAppreciation && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onOpenLastAppreciation}
          >
            <HeartHandshake size={14} />
            <span>View Latest Appreciation Note</span>
          </button>
        )}
      </div>

      {/* Two Clear Impact Views */}
      <div className="impact-dual-grid">
        {/* View A: Human & Dignity Impact */}
        <section
          className="impact-card impact-card-human"
          aria-labelledby="human-impact-heading"
        >
          <div className="contrast-tag contrast-tag-hunger">
            <Users size={13} />
            <span>A · Community Nourishment</span>
          </div>
          <h2
            id="human-impact-heading"
            className="editorial-h2"
            style={{ fontSize: '1.35rem' }}
          >
            Reliable, dignified neighborhood nourishment
          </h2>

          <figure
            className="documentary-frame"
            style={{ marginTop: '14px', marginBottom: '0' }}
          >
            <img
              src="/images/food-rescue.jpg"
              alt="Volunteers packing food boxes for community distribution"
              loading="lazy"
            />
          </figure>

          <div className="impact-kpi-grid">
            <div className="kpi-tile">
              <div className="kpi-num tabular-nums">{impact.mealsProvided}</div>
              <div className="kpi-label">Estimated meals shared</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-num tabular-nums">{impact.peopleFedLocally}</div>
              <div className="kpi-label">People fed locally (est.)</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-num tabular-nums">
                {impact.activeReceiversCount} / {receiverTotal}
              </div>
              <div className="kpi-label">Verified kitchens receiving</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-num tabular-nums">{impact.pipelineServings}</div>
              <div className="kpi-label">Meals currently en route / open</div>
            </div>
          </div>

          <div
            style={{
              padding: '14px',
              backgroundColor: 'var(--accent-blue-soft)',
              borderLeft: '3px solid var(--palette-blue)',
              borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
              fontSize: '0.86rem',
              color: 'var(--text-secondary)',
            }}
          >
            <strong style={{ color: 'var(--accent-blue-deep)' }}>
              Dignity &amp; Reliability Standard:
            </strong>{' '}
            By routing untouched, hygienically stored batches to community
            kitchens, shelters, and local neighbors who need a meal, warm food
            is shared reliably and respectfully.
          </div>
        </section>

        {/* View B: Waste Cycle & Climate Impact */}
        <section
          className="impact-card impact-card-waste"
          aria-labelledby="waste-impact-heading"
        >
          <div className="contrast-tag contrast-tag-waste">
            <Leaf size={13} />
            <span>B · Impact on the Waste Cycle</span>
          </div>
          <h2
            id="waste-impact-heading"
            className="editorial-h2"
            style={{ fontSize: '1.35rem' }}
          >
            Landfill diversion &amp; avoided methane
          </h2>

          <figure
            className="documentary-frame"
            style={{ marginTop: '14px', marginBottom: '0' }}
          >
            <img
              src="/images/fresh-produce.jpg"
              alt="Fresh market vegetables preserved through timely kitchen coordination"
              loading="lazy"
            />
          </figure>

          <div className="impact-kpi-grid">
            <div className="kpi-tile">
              <div className="kpi-num tabular-nums">{impact.kgDiverted} kg</div>
              <div className="kpi-label">Edible food diverted from landfill</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-num tabular-nums">
                {impact.co2eAvoidedKg} kg
              </div>
              <div className="kpi-label">Est. CO2e / methane avoided</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-num tabular-nums">{impact.pickedUpCount}</div>
              <div className="kpi-label">Completed rescue pickups</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-num tabular-nums">{impact.pipelineKg} kg</div>
              <div className="kpi-label">Active surplus awaiting delivery</div>
            </div>
          </div>

          <div
            style={{
              padding: '14px',
              backgroundColor: 'var(--alert-terracotta-bg)',
              borderLeft: '2px solid var(--alert-terracotta)',
              borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
              fontSize: '0.86rem',
              color: 'var(--text-secondary)',
            }}
          >
            <strong style={{ color: 'var(--alert-terracotta-deep)' }}>
              Estimation Basis:
            </strong>{' '}
            CO2e savings use the UNEP/WRAP reference factor of{' '}
            <span className="tabular-nums">2.5 kg</span> CO2e avoided per kg of
            edible food kept out of anaerobic landfill decomposition.
          </div>
        </section>
      </div>

      {/* Thoughtful Reflection for Those Wasting Food */}
      <section
        className="reflection-panel"
        aria-labelledby="reflection-heading"
      >
        <span className="eyebrow">
          Mindful Stewardship · Beyond Redistribution
        </span>
        <h2
          id="reflection-heading"
          className="editorial-h2"
          style={{ fontSize: '1.35rem' }}
        >
          Shifting from careless disposal to mindful planning
        </h2>
        <p
          style={{
            fontSize: '0.9rem',
            color: 'var(--text-secondary)',
            marginTop: '6px',
            maxWidth: '72ch',
          }}
        >
          Redistribution rescues what is already cooked, while lasting change
          happens when hostels, restaurants, and homes pause before throwing
          food out and notice patterns in what goes uneaten.
        </p>

        <div className="reflection-grid">
          <article className="reflection-item">
            <h4>For Hostel Messes &amp; Wardens</h4>
            <p>
              Track which weekday dinners leave recurring trays behind. Even a
              10% adjustment in late-night rice or chapati batching saves dozens
              of kilograms weekly, and what remains can be logged by 8:30 PM
              while still warm.
            </p>
          </article>

          <article className="reflection-item">
            <h4>For Restaurants &amp; Bakeries</h4>
            <p>
              Keep end-of-service surplus separate from plate scrapings in clean
              trays. Treating unserved surplus as neighbor food rather than
              kitchen trash preserves both quality and kitchen pride.
            </p>
          </article>

          <article className="reflection-item">
            <h4>For Everyday Households</h4>
            <p>
              Notice the pause before scraping leftovers into a bin. Cooking
              smaller batches, freezing early, or sharing event surplus within
              two hours turns private abundance into neighborhood care.
            </p>
          </article>
        </div>
      </section>

      {/* Completed Redistributions Ledger */}
      <section style={{ marginTop: '28px' }} aria-label="Completed redistributions">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div>
            <span className="eyebrow">Verified Delivery Log</span>
            <h3 className="editorial-h2" style={{ fontSize: '1.25rem' }}>
              Completed Redistributions ({completedListings.length})
            </h3>
          </div>
          <div
            className="font-mono tabular-nums"
            style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}
          >
            Hostels: {impact.bySourceType.Hostel} · Restaurants:{' '}
            {impact.bySourceType.Restaurant} · Households:{' '}
            {impact.bySourceType.Household}
          </div>
        </div>

        <div className="ledger-list">
          {completedListings.map((item) => (
            <div key={item.id} className="ledger-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                  {item.foodItem}
                </div>
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    marginTop: '2px',
                  }}
                >
                  {item.sourceName} ({item.sourceType}, {item.locality}) to{' '}
                  <strong>{item.claimedBy}</strong>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
                className="tabular-nums"
              >
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  {item.servings} meals · {item.weightKg} kg
                </span>
                <span className="badge badge-priority">
                  <CheckCircle2 size={12} />
                  <span>Delivered</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
