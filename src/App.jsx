import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import Header from './components/Header';
import OverviewView from './components/OverviewView';
import FeedView from './components/FeedView';
import LogSurplusView from './components/LogSurplusView';
import ImpactView from './components/ImpactView';
import FaqEnquiryView from './components/FaqEnquiryView';
import ClaimModal from './components/ClaimModal';
import AppreciationModal from './components/AppreciationModal';
import {
  INITIAL_LISTINGS,
  SIMULATED_BATCH_PRESETS,
  VERIFIED_RECEIVERS,
} from './data/initialListings';
import {
  buildAppreciationMoment,
  calculatePlatformImpact,
} from './utils/matchingEngine';
import { isSupabaseConfigured } from './lib/supabaseClient';
import {
  claimSurplusListingInDb,
  createSurplusListingInDb,
  fetchSurplusListings,
  fetchVerifiedReceivers,
  markSurplusPickedUpInDb,
  submitCommunityInquiryInDb,
} from './services/redistributionApi';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [listings, setListings] = useState(INITIAL_LISTINGS);
  const [receivers, setReceivers] = useState(VERIFIED_RECEIVERS);
  const [isLoadingData, setIsLoadingData] = useState(isSupabaseConfigured);
  const [syncError, setSyncError] = useState('');
  const [pendingActionId, setPendingActionId] = useState(null);

  const [claimModalState, setClaimModalState] = useState(null);
  const [appreciationMoment, setAppreciationMoment] = useState(null);
  const [lastAppreciation, setLastAppreciation] = useState(null);
  const [simIndex, setSimIndex] = useState(0);

  const loadFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoadingData(false);
      return;
    }

    setIsLoadingData(true);
    setSyncError('');
    try {
      const [dbListings, dbReceivers] = await Promise.all([
        fetchSurplusListings(),
        fetchVerifiedReceivers(),
      ]);
      setListings(dbListings);
      if (dbReceivers.length > 0) {
        setReceivers(dbReceivers);
      }
    } catch (err) {
      setSyncError(
        err?.message ||
          'Could not connect to Supabase backend. Showing local sample ledger.'
      );
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadFromSupabase();
  }, [loadFromSupabase]);

  const impact = useMemo(() => calculatePlatformImpact(listings), [listings]);

  const triggerAppreciation = (moment) => {
    setLastAppreciation(moment);
    setAppreciationMoment(moment);
  };

  const openClaimModal = (listing, mode = 'Claim Meal') => {
    setClaimModalState({ listing, mode });
  };

  const handleCreateListing = async (newEntry) => {
    const savedListing = await createSurplusListingInDb(newEntry);
    setListings((prev) => [savedListing, ...prev]);
    navigate('/feed');

    triggerAppreciation(
      buildAppreciationMoment({
        actionType: 'logged',
        listing: savedListing,
      })
    );
  };

  const handleConfirmClaim = async (listingId, receiverName, claimMode) => {
    const updated = await claimSurplusListingInDb(
      listingId,
      receiverName,
      claimMode
    );
    setListings((prev) =>
      prev.map((item) => (item.id === listingId ? updated : item))
    );

    setLastAppreciation(
      buildAppreciationMoment({
        actionType: 'claimed',
        listing: updated,
        receiverName,
      })
    );

    return updated;
  };

  const handleMarkPickedUp = async (listingId) => {
    const target = listings.find((l) => l.id === listingId);
    if (!target) return;

    setPendingActionId(listingId);
    setSyncError('');
    try {
      const updated = await markSurplusPickedUpInDb(listingId, target.claimedBy);
      setListings((prev) =>
        prev.map((item) => (item.id === listingId ? updated : item))
      );

      triggerAppreciation(
        buildAppreciationMoment({
          actionType: 'picked_up',
          listing: updated,
          receiverName: updated.claimedBy,
        })
      );
    } catch (err) {
      setSyncError(err?.message || 'Unable to update pickup status.');
    } finally {
      setPendingActionId(null);
    }
  };

  const handleSimulateBatch = async () => {
    const preset =
      SIMULATED_BATCH_PRESETS[simIndex % SIMULATED_BATCH_PRESETS.length];
    setSimIndex((i) => i + 1);
    setSyncError('');

    try {
      const savedListing = await createSurplusListingInDb({
        ...preset,
        safetyVerified: true,
      });
      setListings((prev) => [savedListing, ...prev]);
      triggerAppreciation(
        buildAppreciationMoment({
          actionType: 'logged',
          listing: savedListing,
        })
      );
    } catch (err) {
      setSyncError(err?.message || 'Unable to save simulated batch.');
    }
  };

  const handleSubmitInquiry = async (inquiry) => {
    await submitCommunityInquiryInDb(inquiry);
  };

  return (
    <div className="app-shell">
      <ScrollToTop />
      <Header
        impact={impact}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="main-content">
        <div className="container">
          {syncError && (
            <div
              role="alert"
              style={{
                padding: '10px 14px',
                marginBottom: '18px',
                backgroundColor: 'var(--alert-terracotta-bg)',
                border: '1px solid var(--alert-terracotta-border)',
                color: 'var(--alert-terracotta-deep)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.86rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <span>{syncError}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={loadFromSupabase}
              >
                Retry Sync
              </button>
            </div>
          )}

          <Routes>
            <Route
              path="/"
              element={
                <OverviewView
                  impact={impact}
                  listings={listings}
                  receivers={receivers}
                  onOpenClaimModal={openClaimModal}
                />
              }
            />
            <Route
              path="/donate"
              element={
                <LogSurplusView
                  receivers={receivers}
                  onCreateListing={handleCreateListing}
                />
              }
            />
            <Route
              path="/feed"
              element={
                <FeedView
                  listings={listings}
                  receivers={receivers}
                  pendingActionId={pendingActionId}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onClearSearch={() => setSearchQuery('')}
                  onOpenClaimModal={openClaimModal}
                  onMarkPickedUp={handleMarkPickedUp}
                  onSimulateBatch={handleSimulateBatch}
                />
              }
            />
            <Route
              path="/impact"
              element={
                <ImpactView
                  impact={impact}
                  listings={listings}
                  receivers={receivers}
                  lastAppreciation={lastAppreciation}
                  onOpenLastAppreciation={() => {
                    if (lastAppreciation) {
                      setAppreciationMoment(lastAppreciation);
                    }
                  }}
                />
              }
            />
            <Route
              path="/faq"
              element={<FaqEnquiryView onSubmitInquiry={handleSubmitInquiry} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>Ahaar-Jeet</strong> · Civic Food Surplus &amp;
            Redistribution Ledger ·{' '}
            {isLoadingData
              ? 'Syncing with Supabase…'
              : isSupabaseConfigured
              ? 'Connected to Supabase (ap-south-1)'
              : 'Local mode'}
          </div>
          <div
            style={{
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <Link to="/donate" className="link-btn">
              Share Surplus
            </Link>
            <Link to="/feed" className="link-btn">
              Available Feed
            </Link>
            <Link to="/impact" className="link-btn">
              Impact &amp; Waste Reality
            </Link>
            <Link to="/faq" className="link-btn">
              FAQs &amp; Enquiry
            </Link>
            <button
              type="button"
              className="link-btn"
              onClick={loadFromSupabase}
            >
              Refresh live data
            </button>
          </div>
        </div>
      </footer>

      {claimModalState && (
        <ClaimModal
          listing={claimModalState.listing}
          initialMode={claimModalState.mode}
          receivers={receivers}
          onClose={() => setClaimModalState(null)}
          onConfirmClaim={handleConfirmClaim}
        />
      )}

      {appreciationMoment && (
        <AppreciationModal
          moment={appreciationMoment}
          onClose={() => setAppreciationMoment(null)}
          onViewImpact={() => {
            setAppreciationMoment(null);
            navigate('/impact');
          }}
        />
      )}
    </div>
  );
}
