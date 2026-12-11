import React from 'react';
import {
  MapPin,
  Home,
  Users,
  Heart,
  Newspaper,
  ShoppingBasket,
  Film,
  Store,
  Megaphone,
  Bell,
  ShieldCheck,
  Layers,
} from 'lucide-react';

const DEFAULT_NAV_ITEMS = [
  { id: 'home', label: 'Home', label_te: 'హోమ్', icon: Home },
  { id: 'leaders', label: 'Political Leaders', label_te: 'రాజకీయ నాయకులు', icon: Users },
  { id: 'wishes', label: 'Wishes & Greetings', label_te: 'శుభాకాంక్షలు', icon: Heart },
  { id: 'news', label: 'Local News', label_te: 'స్థానిక వార్తలు', icon: Newspaper },
  { id: 'market_rates', label: 'Vegetable Rates', label_te: 'కూరగాయల ధరలు', icon: ShoppingBasket },
  { id: 'cinema', label: 'Cinema', label_te: 'సినిమా', icon: Film },
  { id: 'businesses', label: 'Businesses', label_te: 'వ్యాపారాలు', icon: Store },
  { id: 'promotions', label: 'Promotions', label_te: 'ఆఫర్లు & ప్రమోషన్లు', icon: Megaphone },
  { id: 'notices', label: 'Notices & Events', label_te: 'నోటీసులు & ఈవెంట్స్', icon: Bell },
];

const ICON_BY_ID = {
  home: Home,
  leaders: Users,
  wishes: Heart,
  news: Newspaper,
  market_rates: ShoppingBasket,
  cinema: Film,
  businesses: Store,
  promotions: Megaphone,
  notices: Bell,
};

const TELUGU_CITIES = {
  palamaner: 'పలమనేరు',
  chowdepalle: 'చౌడేపల్లె',
  madanapalle: 'మదనపల్లె',
  chittoor: 'చిత్తూరు',
  tirupati: 'తిరుపతి',
  punganur: 'పుంగనూరు',
  kuppam: 'కుప్పం',
  hyderabad: 'హైదరాబాద్',
};

const TELUGU_STATES = {
  'Andhra Pradesh': 'ఆంధ్రప్రదేశ్',
  Telangana: 'తెలంగాణ',
};

const TELUGU_SECTIONS = {
  home: 'హోమ్',
  leaders: 'రాజకీయ నాయకులు',
  wishes: 'శుభాకాంక్షలు',
  news: 'స్థానిక వార్తలు',
  market_rates: 'కూరగాయల ధరలు',
  cinema: 'సినిమా',
  businesses: 'వ్యాపారాలు',
  promotions: 'ఆఫర్లు & ప్రమోషన్లు',
  notices: 'నోటీసులు & ఈవెంట్స్',
};

function formatCityOption(city, lang) {
  if (!city) return '';
  if (lang === 'te') {
    const keyById = (city.id || '').trim().toLowerCase();
    const keyByName = (city.name || '').trim().toLowerCase();
    const cityTe =
      city.name_te ||
      TELUGU_CITIES[keyById] ||
      TELUGU_CITIES[keyByName] ||
      city.name;
    const stateTe = TELUGU_STATES[city.state] || city.state;
    return stateTe ? `${cityTe}, ${stateTe}` : cityTe;
  }
  return city.state ? `${city.name}, ${city.state}` : city.name;
}

function formatSectionLabel(item, lang) {
  if (lang === 'te') {
    return item.label_te || TELUGU_SECTIONS[item.id] || item.label;
  }
  return item.label;
}

export default function Navbar({
  cities = [],
  selectedCityId,
  onSelectCity,
  activeTab,
  onSelectTab,
  currentAdmin,
  sections,
  lang = 'en',
  onChangeLang,
}) {
  const navItems =
    Array.isArray(sections) && sections.length > 0
      ? sections
          .filter((s) => s.active !== false)
          .map((s) => ({
            id: s.id,
            label: s.label,
            label_te: s.label_te,
            icon: ICON_BY_ID[s.id] || Layers,
          }))
      : DEFAULT_NAV_ITEMS;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand-logo" onClick={() => onSelectTab('home')}>
          <div className="brand-badge">MC</div>
          <div>
            <div className="brand-title">ManaCity</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
              {lang === 'te' ? 'స్థానిక కమ్యూనిటీ పోర్టల్' : 'Local Community Portal'}
            </div>
          </div>
        </div>

        <div className="nav-controls">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            <MapPin size={17} color="#ea580c" />
            <select
              aria-label="Select City"
              className="city-select"
              value={selectedCityId}
              onChange={(e) => onSelectCity(e.target.value)}
            >
              {cities
                .filter((c) => c.active !== false)
                .map((city) => (
                  <option key={city.id} value={city.id}>
                    {formatCityOption(city, lang)}
                  </option>
                ))}
            </select>

            <select
              className="city-select"
              value={lang || 'en'}
              onChange={(e) => onChangeLang?.(e.target.value)}
              aria-label="Select Language"
            >
              <option value="en">English</option>
              <option value="te">తెలుగు (Telugu)</option>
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
        {navItems.map(({ id, label, label_te, icon: Icon }) => (
          <button
            key={id}
            className={`nav-tab ${activeTab === id ? 'active' : ''}`}
            onClick={() => onSelectTab(id)}
          >
            <Icon size={15} />
            {formatSectionLabel({ id, label, label_te }, lang)}
          </button>
        ))}
      </nav>
    </header>
  );
}
