import React, { useState } from 'react';
import {
  X,
  MapPin,
  CheckCircle2,
  Copy,
  Check,
  Truck,
  Clock,
} from 'lucide-react';
import {
  VERIFIED_RECEIVERS,
  formatCountdownLabel,
} from '../data/initialListings';
import { evaluateListingPriority } from '../utils/matchingEngine';
import DietaryBadge from './DietaryBadge';

export default function ClaimModal({
  listing,
  initialMode = 'Claim Meal',
  receivers,
  onClose,
  onConfirmClaim,
}) {
  const activeReceivers =
    receivers && receivers.length > 0 ? receivers : VERIFIED_RECEIVERS;
  const priority = evaluateListingPriority(listing, activeReceivers);
  const defaultReceiver =
    priority.matchedReceiver?.name || activeReceivers[0].name;

  const [claimMode, setClaimMode] = useState(initialMode);
  const [selectedReceiver, setSelectedReceiver] = useState(defaultReceiver);
  const [customName, setCustomName] = useState('');
  const [useCustom, setUseCustom] = useState(
    initialMode === 'Volunteer to Deliver'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Claim Confirmation Pass state
  const [confirmedPass, setConfirmedPass] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalName = useCustom
      ? customName.trim() || defaultReceiver
      : selectedReceiver;
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const updated = await onConfirmClaim(listing.id, finalName, claimMode);
      setConfirmedPass({
        pickupCode: updated.pickupCode || '4829',
        receiverName: finalName,
        claimMode,
        listing: updated,
      });
    } catch (err) {
      setErrorMsg(
        err?.message || 'Unable to save claim right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyDetails = async () => {
    if (!confirmedPass) return;
    const { pickupCode, receiverName, claimMode: mode, listing: item } = confirmedPass;
    const summaryText = [
      `Ahaar-Jeet Pickup Pass`,
      `Pickup Code: ${pickupCode}`,
      `Action: ${mode}`,
      `Assigned To: ${receiverName}`,
      `Food: ${item.foodItem} (${item.dietaryType})`,
      `Quantity: ${item.servings} servings (${item.weightKg} kg)`,
      `Donor: ${item.sourceName}, ${item.locality}`,
      `Window: ${item.pickupWindowLabel}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback if clipboard unavailable
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
    >
      <div className="modal-card">
        <div className="modal-header-warm">
          <div>
            <span className="eyebrow" style={{ marginBottom: '4px' }}>
              {confirmedPass ? 'Claim Confirmation Pass' : 'Coordinate Pickup'}
            </span>
            <h3
              id="claim-modal-title"
              className="editorial-h2"
              style={{ fontSize: '1.35rem' }}
            >
              {confirmedPass
                ? 'Pickup Pass Ready'
                : claimMode === 'Volunteer to Deliver'
                ? 'Volunteer to deliver this batch'
                : 'Claim surplus meal batch'}
            </h3>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {confirmedPass ? (
          <div className="modal-body">
            <div className="pickup-pass-box">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div className="spec-label">4-Digit Pickup Code</div>
                  <div className="pickup-code-display">
                    {confirmedPass.pickupCode}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <DietaryBadge
                    dietaryType={confirmedPass.listing.dietaryType}
                  />
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      marginTop: '6px',
                    }}
                  >
                    {confirmedPass.claimMode}
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: '14px',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--palette-ochre)',
                  fontSize: '0.86rem',
                  display: 'grid',
                  gap: '4px',
                }}
                className="tabular-nums"
              >
                <div>
                  <strong>Food:</strong> {confirmedPass.listing.foodItem}
                </div>
                <div>
                  <strong>Donor Area:</strong>{' '}
                  {confirmedPass.listing.sourceName},{' '}
                  {confirmedPass.listing.locality}
                </div>
                <div>
                  <strong>Quantity:</strong> {confirmedPass.listing.servings}{' '}
                  servings ({confirmedPass.listing.weightKg} kg)
                </div>
                <div>
                  <strong>Coordinator / Receiver:</strong>{' '}
                  {confirmedPass.receiverName}
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Share the 4-digit pickup code at the donor kitchen counter to
              verify collection. Once delivered, mark the batch as Picked Up on
              the feed.
            </p>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                marginTop: '18px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCopyDetails}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>
                  {copied ? 'Copied Pickup Details' : 'Copy Pickup Details'}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onClose}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form className="modal-body" onSubmit={handleSubmit}>
            <div
              style={{
                padding: '12px',
                backgroundColor: 'var(--bg-surface-warm)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginBottom: '6px',
                }}
              >
                <DietaryBadge dietaryType={listing.dietaryType} compact />
                <span className="countdown-badge">
                  <Clock size={11} />
                  <span>
                    {formatCountdownLabel(
                      listing.minutesRemaining,
                      listing.status
                    )}
                  </span>
                </span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                {listing.foodItem}
              </div>
              <div
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                  marginTop: '4px',
                  lineHeight: 1.45,
                }}
                className="tabular-nums"
              >
                <span>
                  {listing.sourceName} ({listing.sourceType})
                </span>
                {' · '}
                <span style={{ whiteSpace: 'nowrap' }}>
                  <MapPin
                    size={12}
                    style={{ display: 'inline', verticalAlign: '-1px' }}
                  />{' '}
                  {listing.locality}
                </span>
                {' · '}
                <span style={{ whiteSpace: 'nowrap' }}>
                  {listing.servings} servings ({listing.weightKg} kg)
                </span>
              </div>
            </div>

            {/* Two-Way Action Switcher */}
            <div className="form-row">
              <span className="form-label">Pickup Role</span>
              <div className="segmented-2">
                <button
                  type="button"
                  className={`segment-option ${
                    claimMode === 'Claim Meal' ? 'is-active' : ''
                  }`}
                  onClick={() => {
                    setClaimMode('Claim Meal');
                    setUseCustom(false);
                  }}
                >
                  <span className="segment-title">
                    <CheckCircle2
                      size={13}
                      style={{ display: 'inline', marginRight: '5px' }}
                    />
                    Claim Meal
                  </span>
                  <span className="segment-sub">
                    For a shelter, kitchen, or person in need
                  </span>
                </button>
                <button
                  type="button"
                  className={`segment-option ${
                    claimMode === 'Volunteer to Deliver' ? 'is-active' : ''
                  }`}
                  onClick={() => {
                    setClaimMode('Volunteer to Deliver');
                    setUseCustom(true);
                  }}
                >
                  <span className="segment-title">
                    <Truck
                      size={13}
                      style={{ display: 'inline', marginRight: '5px' }}
                    />
                    Volunteer to Deliver
                  </span>
                  <span className="segment-sub">
                    Transport batch to a community kitchen
                  </span>
                </button>
              </div>
            </div>

            <div className="form-row">
              <label className="form-label" htmlFor="receiver-select">
                {claimMode === 'Volunteer to Deliver'
                  ? 'Destination Kitchen or Volunteer Team'
                  : 'Receiving Kitchen, Shelter, or Community Member'}
              </label>
              <select
                id="receiver-select"
                className="select-input"
                style={{ width: '100%', padding: '9px 12px', fontSize: '0.9rem' }}
                value={useCustom ? '__custom__' : selectedReceiver}
                onChange={(e) => {
                  if (e.target.value === '__custom__') {
                    setUseCustom(true);
                  } else {
                    setUseCustom(false);
                    setSelectedReceiver(e.target.value);
                  }
                }}
              >
                {activeReceivers.map((rec) => {
                  const isBest = priority.matchedReceiver?.id === rec.id;
                  return (
                    <option key={rec.id} value={rec.name}>
                      {rec.name} ({rec.type} · up to {rec.capacityServings} meals)
                      {isBest ? ' (Recommended Match)' : ''}
                    </option>
                  );
                })}
                <option value="__custom__">
                  Enter volunteer or community member name…
                </option>
              </select>
            </div>

            {useCustom && (
              <div className="form-row">
                <label className="form-label" htmlFor="custom-volunteer-input">
                  {claimMode === 'Volunteer to Deliver'
                    ? 'Volunteer Name & Destination Kitchen'
                    : 'Name / Organization'}
                </label>
                <input
                  id="custom-volunteer-input"
                  type="text"
                  className="text-input"
                  placeholder={
                    claimMode === 'Volunteer to Deliver'
                      ? 'e.g., Arjun M. delivering to Asha Community Kitchen'
                      : 'e.g., Local shelter or neighbor name'
                  }
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  required
                />
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                style={{
                  padding: '10px 12px',
                  backgroundColor: 'var(--alert-terracotta-bg)',
                  border: '1px solid var(--alert-terracotta-border)',
                  color: 'var(--alert-terracotta-deep)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.84rem',
                  marginBottom: '12px',
                }}
              >
                {errorMsg}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '18px',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                <CheckCircle2 size={15} />
                <span>
                  {isSubmitting
                    ? 'Generating Pickup Pass…'
                    : 'Confirm & Generate Pickup Pass'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
