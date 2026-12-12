import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  PackageCheck,
  Plus,
  X,
  Truck,
} from 'lucide-react';
import {
  SOURCE_TYPES,
  VERIFIED_RECEIVERS,
  formatCountdownLabel,
  getDefaultImageForCategory,
} from '../data/initialListings';
import { evaluateListingPriority, getCategoryMeta } from '../utils/matchingEngine';
import DietaryBadge from './DietaryBadge';

export default function FeedView({
  listings,
  receivers,
  pendingActionId,
  searchQuery,
  onSearchChange,
  onClearSearch,
  onOpenClaimModal,
  onMarkPickedUp,
  onSimulateBatch,
}) {
  const [sourceFilter, setSourceFilter] = useState('All');
  const [dietaryFilter, setDietaryFilter] = useState('All');
  const [localityFilter, setLocalityFilter] = useState('All');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState('Active');
  const [sortBy, setSortBy] = useState('priority');

  const activeReceivers =
    receivers && receivers.length > 0 ? receivers : VERIFIED_RECEIVERS;

  const localities = useMemo(() => {
    const unique = Array.from(new Set(listings.map((l) => l.locality))).sort();
    return ['All', ...unique];
  }, [listings]);

  const enrichedListings = useMemo(() => {
    return listings.map((listing) => ({
      ...listing,
      priority: evaluateListingPriority(listing, activeReceivers),
      categoryMeta: getCategoryMeta(listing.category),
    }));
  }, [listings, activeReceivers]);

  const filteredListings = useMemo(() => {
    const q = (searchQuery || '').trim().toLowerCase();

    return enrichedListings
      .filter((item) => {
        if (q) {
          const tagsText = Array.isArray(item.mealTags)
            ? item.mealTags.join(' ')
            : '';
          const hay = `${item.foodItem} ${item.sourceName} ${item.locality} ${item.sourceType} ${item.dietaryType} ${tagsText}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (sourceFilter !== 'All' && item.sourceType !== sourceFilter) return false;
        if (dietaryFilter !== 'All' && item.dietaryType !== dietaryFilter) return false;
        if (urgentOnly && !item.priority.isUrgent) return false;
        if (localityFilter !== 'All' && item.locality !== localityFilter) return false;
        if (statusFilter === 'Active') {
          return item.status === 'Available' || item.status === 'Claimed';
        }
        if (statusFilter === 'Available') {
          return item.status === 'Available';
        }
        if (statusFilter === 'Picked Up') {
          return item.status === 'Picked Up';
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') {
          const statusRank = { Available: 0, Claimed: 1, 'Picked Up': 2 };
          if (statusRank[a.status] !== statusRank[b.status]) {
            return statusRank[a.status] - statusRank[b.status];
          }
          return b.priority.score - a.priority.score;
        }
        if (sortBy === 'quantity') {
          return b.servings - a.servings;
        }
        return (b.createdAtTs || 0) - (a.createdAtTs || 0);
      });
  }, [
    enrichedListings,
    searchQuery,
    sourceFilter,
    dietaryFilter,
    urgentOnly,
    localityFilter,
    statusFilter,
    sortBy,
  ]);

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '18px',
        }}
      >
        <div>
          <span className="eyebrow">Live Community Surplus Queue</span>
          <h1 className="editorial-h2">Available Food Feed</h1>
          <p
            style={{
              fontSize: '0.92rem',
              color: 'var(--text-secondary)',
              marginTop: '4px',
            }}
          >
            Filter simultaneously by dietary preference, source type, locality,
            or expiring pickup windows. Claim a meal directly or volunteer to
            deliver a batch to a community kitchen.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onSimulateBatch}
          >
            <Sparkles size={14} />
            <span>Simulate Incoming Batch</span>
          </button>
          <Link to="/donate" className="btn btn-primary btn-sm">
            <Plus size={14} />
            <span>Share Surplus</span>
          </Link>
        </div>
      </div>

      {/* Multi-Filter Bar */}
      <div
        className="feed-toolbar"
        role="region"
        aria-label="Feed filters"
        style={{ flexDirection: 'column', alignItems: 'stretch', gap: '12px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          {/* Dietary Preference */}
          <div className="filter-group" aria-label="Dietary preference filter">
            <span
              className="font-mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                marginRight: '4px',
              }}
            >
              DIET:
            </span>
            <button
              type="button"
              className={`chip-btn ${dietaryFilter === 'All' ? 'is-selected' : ''}`}
              onClick={() => setDietaryFilter('All')}
            >
              All
            </button>
            <button
              type="button"
              className={`chip-btn ${dietaryFilter === 'Veg' ? 'is-selected' : ''}`}
              onClick={() => setDietaryFilter('Veg')}
            >
              Pure Veg
            </button>
            <button
              type="button"
              className={`chip-btn ${
                dietaryFilter === 'Non-Veg' ? 'is-selected' : ''
              }`}
              onClick={() => setDietaryFilter('Non-Veg')}
            >
              Non-Veg
            </button>
          </div>

          {/* Source Type */}
          <div className="filter-group" aria-label="Source type filter">
            <span
              className="font-mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                marginRight: '4px',
              }}
            >
              SOURCE:
            </span>
            {['All', ...SOURCE_TYPES].map((src) => (
              <button
                key={src}
                type="button"
                className={`chip-btn ${sourceFilter === src ? 'is-selected' : ''}`}
                onClick={() => setSourceFilter(src)}
              >
                {src === 'All' ? 'All' : src}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
            paddingTop: '10px',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <div className="filter-group">
            <input
              type="search"
              className="text-input"
              style={{ width: '210px', padding: '6px 10px', fontSize: '0.82rem' }}
              placeholder="Search area, dish, or kitchen…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search area or dish"
            />

            <label htmlFor="locality-filter" className="sr-only">
              Filter by locality
            </label>
            <select
              id="locality-filter"
              className="select-input"
              value={localityFilter}
              onChange={(e) => setLocalityFilter(e.target.value)}
              aria-label="Filter by locality"
            >
              {localities.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'All' ? 'All Localities' : loc}
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-pressed={urgentOnly}
              className={`chip-btn ${urgentOnly ? 'is-selected' : ''}`}
              onClick={() => setUrgentOnly((v) => !v)}
            >
              <Clock
                size={12}
                style={{
                  display: 'inline',
                  verticalAlign: '-1px',
                  marginRight: '4px',
                }}
              />
              Urgent Pickup (Expiring Soon)
            </button>
          </div>

          <div className="filter-group">
            <select
              id="status-filter"
              className="select-input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="Active">Open &amp; Claimed</option>
              <option value="Available">Available Only</option>
              <option value="Picked Up">Picked Up</option>
              <option value="All">All Statuses</option>
            </select>

            <select
              id="sort-select"
              className="select-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort listings"
            >
              <option value="priority">Sort: Perishability &amp; Time</option>
              <option value="quantity">Sort: Largest Quantity</option>
              <option value="recent">Sort: Most Recent</option>
            </select>

            {searchQuery && searchQuery.trim() && (
              <button
                type="button"
                className="chip-btn is-selected"
                onClick={onClearSearch}
                title="Clear search filter"
              >
                Clear search{' '}
                <X
                  size={12}
                  style={{ display: 'inline', verticalAlign: '-1px' }}
                />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Feed Cards */}
      {filteredListings.length === 0 ? (
        <div
          className="panel"
          style={{ padding: '36px 24px', textAlign: 'center' }}
        >
          <h3 className="editorial-h2" style={{ fontSize: '1.25rem' }}>
            No listings match the current filters
          </h3>
          <p
            style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              marginTop: '6px',
            }}
          >
            Try widening your dietary, source, urgent toggle, locality, or
            status filter.
          </p>
          <div
            style={{
              marginTop: '16px',
              display: 'flex',
              justifyContent: 'center',
              gap: '10px',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSourceFilter('All');
                setDietaryFilter('All');
                setUrgentOnly(false);
                setLocalityFilter('All');
                setStatusFilter('All');
                onClearSearch();
              }}
            >
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="listings-grid">
          {filteredListings.map((item) => {
            const { priority, categoryMeta } = item;
            const statusClass =
              item.status === 'Available'
                ? 'badge-status-available'
                : item.status === 'Claimed'
                ? 'badge-status-claimed'
                : 'badge-status-picked';
            const imgSrc =
              item.imageUrl ||
              getDefaultImageForCategory(item.category, item.foodItem);
            const mealTags = Array.isArray(item.mealTags) ? item.mealTags : [];

            return (
              <article
                key={item.id}
                className={`listing-card listing-card-with-photo ${
                  priority.isUrgent && item.status === 'Available'
                    ? 'is-urgent'
                    : ''
                } ${item.status === 'Picked Up' ? 'is-picked-up' : ''}`}
              >
                <div className="listing-photo-banner">
                  <img src={imgSrc} alt={item.foodItem} loading="lazy" />
                  <div className="listing-photo-badges">
                    <div className="badge-row">
                      <span
                        className="badge badge-source"
                        style={{ backgroundColor: 'rgba(255,255,255,0.95)' }}
                      >
                        {item.sourceType}
                      </span>
                      <DietaryBadge dietaryType={item.dietaryType} />
                    </div>

                    <span className={`badge ${statusClass}`}>{item.status}</span>
                  </div>
                </div>

                <div className="listing-card-inner">
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        flexWrap: 'wrap',
                        marginBottom: '8px',
                      }}
                    >
                      <span
                        className={`countdown-badge ${
                          priority.isUrgent && item.status !== 'Picked Up'
                            ? 'is-urgent'
                            : ''
                        }`}
                      >
                        <Clock size={12} />
                        <span>
                          {formatCountdownLabel(item.minutesRemaining, item.status)}
                        </span>
                      </span>

                      {item.status !== 'Picked Up' && priority.isUrgent && (
                        <span className="badge badge-urgent">
                          Expiring Soon
                        </span>
                      )}
                    </div>

                    <h3 className="listing-title">{item.foodItem}</h3>
                    <div className="listing-donor">
                      {item.sourceName} · Posted {item.createdAtLabel}
                    </div>

                    {mealTags.length > 0 && (
                      <div
                        className="meal-tag-group"
                        style={{ marginTop: '8px' }}
                      >
                        {mealTags.map((tag) => (
                          <span key={tag} className="meal-tag-pill">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="listing-specs tabular-nums">
                    <div>
                      <div className="spec-label">Quantity</div>
                      <div className="spec-val">
                        {item.servings} servings · {item.weightKg} kg
                      </div>
                    </div>
                    <div>
                      <div className="spec-label">Locality</div>
                      <div className="spec-val">
                        <MapPin
                          size={12}
                          style={{ display: 'inline', verticalAlign: '-1px' }}
                        />{' '}
                        {item.locality}
                      </div>
                    </div>
                    <div>
                      <div className="spec-label">Category</div>
                      <div className="spec-val">{categoryMeta.shortLabel}</div>
                    </div>
                  </div>

                  <div className="match-box">
                    <strong>Routing Note:</strong> {priority.reason}
                  </div>

                  <div className="listing-footer">
                    <div className="safety-pill">
                      <ShieldCheck size={14} color="var(--accent-forest-deep)" />
                      <span>{item.shelfLifeStatus}</span>
                    </div>

                    <div
                      style={{
                        marginLeft: 'auto',
                        display: 'flex',
                        gap: '8px',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                      }}
                    >
                      {item.status === 'Available' && (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onOpenClaimModal(item, 'Claim Meal')}
                          >
                            <CheckCircle2 size={14} />
                            <span>Claim Meal</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              onOpenClaimModal(item, 'Volunteer to Deliver')
                            }
                          >
                            <Truck size={14} />
                            <span>Volunteer to Deliver</span>
                          </button>
                        </>
                      )}

                      {item.status === 'Claimed' && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {item.claimMode === 'Volunteer to Deliver'
                              ? 'Delivery by '
                              : 'Claimed by '}
                            <strong>{item.claimedBy}</strong>
                            {item.pickupCode && (
                              <>
                                {' '}
                                · Code{' '}
                                <strong className="font-mono">
                                  {item.pickupCode}
                                </strong>
                              </>
                            )}
                          </span>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={pendingActionId === item.id}
                            onClick={() => onMarkPickedUp(item.id)}
                          >
                            <PackageCheck size={14} />
                            <span>
                              {pendingActionId === item.id
                                ? 'Saving…'
                                : 'Mark Picked Up'}
                            </span>
                          </button>
                        </div>
                      )}

                      {item.status === 'Picked Up' && (
                        <span
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--accent-forest-deep)',
                            fontWeight: 600,
                          }}
                        >
                          Delivered to {item.claimedBy}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Verified Local Receivers Strip */}
      <section style={{ marginTop: '36px' }} aria-label="Verified local receivers">
        <span className="eyebrow">Verified Community Partners</span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '12px',
            marginTop: '8px',
          }}
        >
          {activeReceivers.map((rec) => (
            <div
              key={rec.id}
              className="panel-warm"
              style={{ padding: '14px 16px' }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{rec.name}</div>
              <div
                style={{
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  marginTop: '2px',
                }}
                className="font-mono"
              >
                {rec.type} · Cap. {rec.capacityServings} plates
              </div>
              <p
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                  marginTop: '6px',
                }}
              >
                {rec.focus}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
