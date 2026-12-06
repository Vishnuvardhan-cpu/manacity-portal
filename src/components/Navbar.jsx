import React from 'react';
import {
  MapPin,
  Home,
  Heart,
  Newspaper,
  ShoppingBasket,
  Film,
  Store,
  Megaphone,
  Bell,
  ShieldCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'wishes', label: 'Wishes & Greetings', icon: Heart },
  { id: 'news', label: 'Local News', icon: Newspaper },
  { id: 'market_rates', label: 'Vegetable Rates', icon: ShoppingBasket },
  { id: 'cinema', label: 'Cinema', icon: Film },
  { id: 'businesses', label: 'Businesses', icon: Store },
  { id: 'promotions', label: 'Promotions', icon: Megaphone },
  { id: 'notices', label: 'Notices & Events', icon: Bell },
];

export default function Navbar({
  cities,
  selectedCityId,
  onSelectCity,
  activeTab,
  onSelectTab,
  currentAdmin,
}) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand-logo" onClick={() => onSelectTab('home')}>
          <div className="brand-badge">MC</div>
          <div>
            <div className="brand-title">ManaCity</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
              Local Community Portal
            </div>
          </div>
        </div>

        <div className="nav-controls">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MapPin size={17} color="#f97316" />
            <select
              aria-label="Select City"
              className="city-select"
              value={selectedCityId}
              onChange={(e) => onSelectCity(e.target.value)}
            >
              {cities
                .filter((c) => c.active)
                .map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}, {city.state}
                  </option>
                ))}
            </select>
          </div>

          <button
            className={`btn btn-sm ${activeTab === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onSelectTab('admin')}
          >
            <ShieldCheck size={16} />
            {currentAdmin ? `Admin (${currentAdmin.name})` : 'Admin Login'}
          </button>
        </div>
      </div>

      <nav className="nav-tabs" aria-label="Main Sections">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-tab ${activeTab === id ? 'active' : ''}`}
            onClick={() => onSelectTab(id)}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}
