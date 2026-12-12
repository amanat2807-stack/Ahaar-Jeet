import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { PlusCircle, Search } from 'lucide-react';

const NAV_ROUTES = [
  { to: '/', label: 'Home', end: true },
  { to: '/donate', label: 'Share Surplus Food' },
  { to: '/feed', label: 'Available Food Feed' },
  { to: '/impact', label: 'Impact & Waste Reality' },
  { to: '/faq', label: 'FAQs & Enquiry' },
];

function AhaarJeetSeal() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 13h16a8 8 0 0 1-16 0Z" />
      <path d="M8 20h8" />
      <path d="M12 13V4" />
      <path d="M12 7c2.2 0 3.5-1.3 3.5-3-2.2 0-3.5 1.3-3.5 3Z" />
      <path d="M12 10c-2.2 0-3.5-1.3-3.5-3 2.2 0 3.5 1.3 3.5 3Z" />
    </svg>
  );
}

export default function Header({ impact, searchQuery, onSearchChange }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/feed') {
      navigate('/feed');
    }
  };

  return (
    <header className="site-header">
      <div className="announcement-bar">
        Ahaar-Jeet: Community Food Sharing for Hostels, Restaurants, Households,
        and Local Kitchens
      </div>

      <div className="container">
        <div className="masthead-top">
          <div className="brand-lockup">
            <NavLink to="/" className="brand-mark" aria-label="Ahaar-Jeet Home">
              <span className="brand-emblem">
                <AhaarJeetSeal />
              </span>
              <span className="brand-text-stack">
                <span className="brand-title-en">Ahaar-Jeet</span>
                <span className="brand-subtitle">
                  Civic Surplus &amp; Redistribution Ledger
                </span>
              </span>
            </NavLink>
          </div>

          <form
            className="header-search-form"
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search surplus listings"
          >
            <input
              type="search"
              className="header-search-input"
              placeholder="Search dishes, hostels, or locality…"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (
                  location.pathname !== '/feed' &&
                  e.target.value.trim().length > 0
                ) {
                  navigate('/feed');
                }
              }}
              aria-label="Search surplus batches"
            />
            <button
              type="submit"
              className="header-search-btn"
              aria-label="Search feed"
            >
              <Search size={15} />
            </button>
          </form>

          <div className="masthead-meta">
            <div className="live-ledger-pill tabular-nums">
              <span className="live-dot" aria-hidden="true" />
              <span>
                <strong>{impact.availableCount}</strong> open ·{' '}
                <strong>{impact.mealsProvided}</strong> meals shared
              </span>
            </div>
            <NavLink to="/donate" className="btn btn-primary btn-sm">
              <PlusCircle size={15} />
              <span>Share Surplus</span>
            </NavLink>
          </div>
        </div>

        <nav className="nav-bar" aria-label="Primary navigation">
          <div className="nav-tabs">
            {NAV_ROUTES.map((route) => (
              <NavLink
                key={route.to}
                to={route.to}
                end={route.end}
                className={({ isActive }) =>
                  `nav-tab ${isActive ? 'is-active' : ''}`
                }
              >
                <span>{route.label}</span>
                {route.to === '/feed' && (
                  <span className="nav-badge tabular-nums">
                    {impact.availableCount + impact.claimedCount}
                  </span>
                )}
                {route.to === '/impact' && (
                  <span className="nav-badge tabular-nums">
                    {impact.kgDiverted} kg
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
