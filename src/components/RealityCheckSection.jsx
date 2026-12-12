import React from 'react';
import { AlertTriangle, Users, Database } from 'lucide-react';
import {
  BENCHMARK_METADATA,
  WASTE_BENCHMARKS,
  HUNGER_BENCHMARKS,
} from '../data/benchmarkStats';

export default function RealityCheckSection() {
  return (
    <section className="reality-section" aria-labelledby="reality-heading">
      <div className="reality-header">
        <div>
          <span className="eyebrow">Reality Check · Waste vs. Access</span>
          <h2 id="reality-heading" className="editorial-h2">
            The food discarded unseen could be on a neighbor’s plate tonight.
          </h2>
        </div>
        <div className="benchmark-note">
          {BENCHMARK_METADATA.label} · {BENCHMARK_METADATA.lastUpdated}
        </div>
      </div>

      <div className="contrast-ledger">
        <div className="contrast-col contrast-col-waste">
          <div className="contrast-tag contrast-tag-waste">
            <AlertTriangle size={13} />
            <span>What Is Discarded</span>
          </div>

          <figure className="documentary-frame">
            <img
              src="/images/reality-waste.jpg"
              alt="Discarded cooked rice and leftover food waste"
              loading="lazy"
            />
            <figcaption className="documentary-caption">
              Edible food discarded into waste streams before redistribution can
              reach nearby tables.
            </figcaption>
          </figure>

          <div className="stat-row-list">
            {WASTE_BENCHMARKS.map((item) => (
              <div key={item.id} className="stat-row">
                <div className="stat-big stat-big-alert tabular-nums">
                  {item.figure}
                </div>
                <p className="stat-desc">
                  <strong>{item.scope}:</strong> {item.headline}
                </p>
                <p
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    marginTop: '4px',
                  }}
                >
                  {item.detail}
                </p>
                <div className="stat-source">Source: {item.source}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="contrast-col contrast-col-hunger">
          <div className="contrast-tag contrast-tag-hunger">
            <Users size={13} />
            <span>Who Goes Without</span>
          </div>

          <figure className="documentary-frame">
            <img
              src="/images/food-rescue.jpg"
              alt="Community volunteers sorting and packing food supply boxes for redistribution"
              loading="lazy"
            />
            <figcaption className="documentary-caption">
              Local community kitchens and volunteer packers turning surplus
              into dignified daily meals.
            </figcaption>
          </figure>

          <div className="stat-row-list">
            {HUNGER_BENCHMARKS.map((item) => (
              <div key={item.id} className="stat-row">
                <div className="stat-big tabular-nums">{item.figure}</div>
                <p className="stat-desc">
                  <strong>{item.scope}:</strong> {item.headline}
                </p>
                <p
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    marginTop: '4px',
                  }}
                >
                  {item.detail}
                </p>
                <div className="stat-source">Source: {item.source}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="reality-footnote">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <Database
            size={15}
            style={{ marginTop: '2px', flexShrink: 0, color: 'var(--text-muted)' }}
          />
          <span>{BENCHMARK_METADATA.apiNote}</span>
        </div>
      </div>
    </section>
  );
}
