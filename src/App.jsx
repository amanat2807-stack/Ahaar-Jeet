import React, { useEffect, useMemo, useState } from 'react';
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
  SIMULATED_BATCH_PRESETS,
  VERIFIED_RECEIVERS,
} from './data/initialListings';
import {
  buildAppreciationMoment,
  calculatePlatformImpact,
} from './utils/matchingEngine';
import {
  buildNewListing,
  generatePickupCode,
  loadListingsFromStorage,
  resetListingsInStorage,
  saveInquiryToStorage,
  saveListingsToStorage,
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
  const [listings, setListings] = useState(() => loadListingsFromStorage());
  const [receivers] = useState(VERIFIED_RECEIVERS);

  const [claimModalState, setClaimModalState] = useState(null);
  const [appreciationMoment, setAppreciationMoment] = useState(null);
  const [lastAppreciation, setLastAppreciation] = useState(null);
  const [simIndex, setSimIndex] = useState(0);

  useEffect(() => {
    saveListingsToStorage(listings);
  }, [listings]);

  const impact = useMemo(() => calculatePlatformImpact(listings), [listings]);

  const triggerAppreciation = (moment) => {
    setLastAppreciation(moment);
    setAppreciationMoment(moment);
  };

  const openClaimModal = (listing, mode = 'Claim Meal') => {
    setClaimModalState({ listing, mode });
  };

  const handleCreateListing = async (newEntry) => {
    const savedListing = buildNewListing(newEntry);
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
    const pickupCode = generatePickupCode();
    let updatedItem = null;

    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== listingId) return item;
        updatedItem = {
          ...item,
          status: 'Claimed',
          claimedBy: receiverName,
          claimMode: claimMode || 'Claim Meal',
          pickupCode,
          claimedAtLabel: 'Just now',
        };
        return updatedItem;
      })
    );

    if (updatedItem) {
      setLastAppreciation(
        buildAppreciationMoment({
          actionType: 'claimed',
          listing: updatedItem,
          receiverName,
        })
      );
    }

    return updatedItem;
  };

  const handleMarkPickedUp = (listingId) => {
    let completedItem = null;

    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== listingId) return item;
        completedItem = {
          ...item,
          status: 'Picked Up',
          minutesRemaining: 0,
          pickedUpAtLabel: 'Just now',
        };
        return completedItem;
      })
    );

    if (completedItem) {
      triggerAppreciation(
        buildAppreciationMoment({
          actionType: 'picked_up',
          listing: completedItem,
          receiverName: completedItem.claimedBy,
        })
      );
    }
  };

  const handleSimulateBatch = () => {
    const preset =
      SIMULATED_BATCH_PRESETS[simIndex % SIMULATED_BATCH_PRESETS.length];
    setSimIndex((i) => i + 1);

    const savedListing = buildNewListing({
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
  };

  const handleSubmitInquiry = async (inquiry) => {
    saveInquiryToStorage(inquiry);
  };

  const handleResetDemo = () => {
    const fresh = resetListingsInStorage();
    setListings(fresh);
    setSearchQuery('');
    setAppreciationMoment(null);
    setLastAppreciation(null);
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
                  pendingActionId={null}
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
            Redistribution Ledger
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
              onClick={handleResetDemo}
            >
              Reset sample ledger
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
