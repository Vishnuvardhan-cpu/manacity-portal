import React, { useState, useEffect } from 'react';
import {
  Shield,
  LogOut,
  Plus,
  Check,
  X,
  Trash2,
  Edit3,
  Archive,
  RotateCcw,
  Users,
  MapPin,
  Lock,
  MessageSquare,
  QrCode,
  UserMinus,
  Layers,
  Save,
  Send,
} from 'lucide-react';
import { computeExpiryDate, uploadPhotos } from '../services/dataService';
import { buildSuperAdminWhatsAppUrl } from '../services/whatsappNotify';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

const FALLBACK_SECTIONS = [
  { id: 'home', label: 'Home', label_te: 'హోమ్', active: true, sort_order: 1 },
  { id: 'leaders', label: 'Political Leaders', label_te: 'రాజకీయ నాయకులు', active: true, sort_order: 2 },
  { id: 'wishes', label: 'Wishes & Greetings', label_te: 'శుభాకాంక్షలు', active: true, sort_order: 3 },
  { id: 'news', label: 'Local News', label_te: 'స్థానిక వార్తలు', active: true, sort_order: 4 },
  { id: 'market_rates', label: 'Vegetable Rates', label_te: 'కూరగాయల ధరలు', active: true, sort_order: 5 },
  { id: 'cinema', label: 'Cinema', label_te: 'సినిమా', active: true, sort_order: 6 },
  { id: 'businesses', label: 'Businesses', label_te: 'వ్యాపారాలు', active: true, sort_order: 7 },
  { id: 'promotions', label: 'Promotions', label_te: 'ఆఫర్లు & ప్రమోషన్లు', active: true, sort_order: 8 },
  { id: 'notices', label: 'Notices & Events', label_te: 'నోటీసులు & ఈవెంట్స్', active: true, sort_order: 9 },
];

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

function defaultGetSectionName(sec, lang) {
  if (!sec) return '';
  if (typeof sec === 'string') {
    return lang === 'te' ? TELUGU_SECTIONS[sec] || sec : sec;
  }
  if (lang === 'te') {
    return sec.label_te || TELUGU_SECTIONS[sec.id] || sec.label;
  }
  return sec.label;
}

function defaultGetCityName(city, lang) {
  if (!city) return '';
  if (lang === 'te') {
    const kId = (city.id || '').trim().toLowerCase();
    const kName = (city.name || '').trim().toLowerCase();
    return city.name_te || TELUGU_CITIES[kId] || TELUGU_CITIES[kName] || city.name;
  }
  return city.name;
}

function defaultGetStateName(stateName, lang) {
  if (!stateName) return '';
  if (lang === 'te') {
    return TELUGU_STATES[stateName] || stateName;
  }
  return stateName;
}

function formatApprovalTimestamp(isoString) {
  if (!isoString) return 'Time not recorded';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return String(isoString);
  return parsed.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function AdminDashboard({
  currentAdmin,
  admins,
  cities,
  selectedCityId = 'chowdepalle',
  sections = FALLBACK_SECTIONS,
  posts,
  pendingAdminChanges,
  wishRequests,
  comments,
  lang = 'en',
  defaultHeroPhoto = '',
  defaultAboutEn = '',
  defaultAboutTe = '',
  getCityDisplayName,
  getSectionDisplayName,
  onLogin,
  onLogout,
  onProposeOrSavePost,
  onDeletePost,
  onToggleArchive,
  onAddSection,
  onUpdateSection,
  onDeleteSection,
  onApproveAdminChange,
  onRejectAdminChange,
  onApproveWishRequest,
  onRejectWishRequest,
  onApproveComment,
  onRejectComment,
  onAddCity,
  onUpdateCity,
  onSaveAdmin,
  onRemoveSectionAdmin,
  onOpenLightbox,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [adminTab, setAdminTab] = useState('content');
  const [selectedSection, setSelectedSection] = useState('leaders');
  const [cityFilter, setCityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editingItem, setEditingItem] = useState(null);
  const [formState, setFormState] = useState({});
  const [photoFiles, setPhotoFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const [newCityName, setNewCityName] = useState('');
  const [newCityNameTe, setNewCityNameTe] = useState('');
  const [newCityState, setNewCityState] = useState('Andhra Pradesh');

  const [editCityId, setEditCityId] = useState(selectedCityId || 'chowdepalle');
  const targetCityObj =
    (cities || []).find((c) => c.id === editCityId) ||
    (cities || []).find((c) => c.id === 'chowdepalle') ||
    (cities || [])[0] ||
    {};

  const [heroPhotoUrl, setHeroPhotoUrl] = useState('');
  const [heroPhotoFile, setHeroPhotoFile] = useState(null);
  const [aboutEnText, setAboutEnText] = useState('');
  const [aboutTeText, setAboutTeText] = useState('');
  const [savingCityDetails, setSavingCityDetails] = useState(false);
  const [cityStatus, setCityStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (selectedCityId) {
      setEditCityId(selectedCityId);
    }
  }, [selectedCityId]);

  useEffect(() => {
    const activeTarget =
      (cities || []).find((c) => c.id === editCityId) || (cities || [])[0];
    if (!activeTarget) return;
    const isChow = activeTarget.id === 'chowdepalle';
    setHeroPhotoUrl(activeTarget.hero_photo || (isChow ? defaultHeroPhoto : '') || '');
    setAboutEnText(activeTarget.about_en || (isChow ? defaultAboutEn : '') || '');
    setAboutTeText(activeTarget.about_te || (isChow ? defaultAboutTe : '') || '');
    setHeroPhotoFile(null);
  }, [editCityId, cities, defaultHeroPhoto, defaultAboutEn, defaultAboutTe]);

  const [newSectionLabel, setNewSectionLabel] = useState('');
  const [newSectionLabelTe, setNewSectionLabelTe] = useState('');
  const [newSectionId, setNewSectionId] = useState('');
  const [sectionStatus, setSectionStatus] = useState({ type: '', message: '' });
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [editingSectionLabel, setEditingSectionLabel] = useState('');

  const [newAdminForm, setNewAdminForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'section_admin',
    assigned_cities: ['all'],
    assigned_sections: ['leaders'],
  });
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [adminStatus, setAdminStatus] = useState({ type: '', message: '' });

  const allSections = sections && sections.length > 0 ? sections : FALLBACK_SECTIONS;

  const sectionLabel = (sec) =>
    getSectionDisplayName
      ? getSectionDisplayName(sec)
      : defaultGetSectionName(sec, lang);

  const cityLabel = (city) =>
    getCityDisplayName
      ? getCityDisplayName(city)
      : defaultGetCityName(city, lang);

  const resolveCityNameById = (cId) => {
    const found = (cities || []).find((c) => c.id === cId);
    return found ? cityLabel(found) : cId || 'Chowdepalle';
  };

  const stateLabel = (st) => defaultGetStateName(st, lang);

  if (!currentAdmin) {
    const handleAuthSubmit = async (e) => {
      e.preventDefault();
      setLoginError('');
      const cleanEmail = email.trim().toLowerCase();

      if (!isSupabaseConfigured || !supabase) {
        setLoginError('Supabase is not configured. Cannot verify admin credentials.');
        return;
      }

      try {
        setSigningIn(true);
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error || !data?.user) {
          setLoginError(error?.message || 'Invalid email or password.');
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .or(`id.eq.${data.user.id},email.ilike.${cleanEmail}`)
          .maybeSingle();

        if (profileError || !profile) {
          await supabase.auth.signOut().catch(() => {});
          setLoginError('Access denied: no administrator profile found for this account.');
          return;
        }

        if (profile.active === false) {
          await supabase.auth.signOut().catch(() => {});
          setLoginError('Access denied: administrator account is disabled.');
          return;
        }

        if (profile.role !== 'super_admin' && profile.role !== 'section_admin') {
          await supabase.auth.signOut().catch(() => {});
          setLoginError('Access denied: account does not have admin privileges.');
          return;
        }

        const role = profile.role;
        const section = profile.assigned_section || '';

        onLogin({
          id: profile.id || data.user.id,
          name: profile.full_name || data.user.email.split('@')[0],
          email: (profile.email || data.user.email).trim().toLowerCase(),
          role,
          assigned_cities: ['all'],
          assigned_sections:
            role === 'super_admin' ? ['all'] : section ? [section] : [],
          active: true,
        });
      } catch (err) {
        setLoginError(err.message || 'Sign-in failed.');
      } finally {
        setSigningIn(false);
      }
    };

    return (
      <section style={{ maxWidth: '480px', margin: '2rem auto' }}>
        <div className="form-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
            <Lock size={22} color="#ea580c" />
            <h2>ManaCity Admin Login</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: '1.1rem' }}>
            Sign in with your assigned Super Admin or Section Admin Supabase credentials.
          </p>

          {loginError && <div className="alert alert-error">{loginError}</div>}

          <form onSubmit={handleAuthSubmit}>
            <div className="form-group">
              <label className="form-label">Admin Email</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={signingIn}
            >
              {signingIn ? 'Signing In...' : 'Sign In to Admin Page'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const isSuperAdmin = currentAdmin.role === 'super_admin';
  const isSectionAdmin = currentAdmin.role === 'section_admin';

  if (!isSuperAdmin && !isSectionAdmin) {
    return (
      <section style={{ maxWidth: '480px', margin: '2rem auto' }}>
        <div className="form-card">
          <h3>Access Denied</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '0.75rem 0 1rem' }}>
            Your account does not have administrator permissions.
          </p>
          <button className="btn btn-secondary btn-sm" onClick={onLogout}>
            <LogOut size={15} /> Logout
          </button>
        </div>
      </section>
    );
  }

  const canAccessSection = (secId) =>
    isSuperAdmin ||
    (isSectionAdmin &&
      (currentAdmin.assigned_sections.includes('all') ||
        currentAdmin.assigned_sections.includes(secId)));

  const allowedSections = allSections.filter((s) => canAccessSection(s.id));
  const activeSection = canAccessSection(selectedSection)
    ? selectedSection
    : allowedSections[0]?.id || 'leaders';

  const sectionItems = (posts[activeSection] || []).filter((item) => {
    if (cityFilter !== 'all' && item.city_id !== cityFilter) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    const text = `${item.title || ''} ${item.name || ''} ${item.party || ''} ${
      item.vegetable_name || ''
    } ${item.movie_name || ''} ${item.city_id || ''}`.toLowerCase();
    return text.includes(searchQuery.toLowerCase());
  });

  const pendingComments = (comments || []).filter((c) => c.status === 'pending');

  const visibleAdmins = (() => {
    let superAdminSeen = false;
    return (admins || []).filter((a) => {
      if (a.role === 'super_admin') {
        if (superAdminSeen) return false;
        superAdminSeen = true;
        return true;
      }
      return a.role === 'section_admin';
    });
  })();

  const openModal = (item = null) => {
    setModalError('');
    setEditingItem(item || { isNew: true });
    setPhotoFiles([]);
    const defaultCity =
      item?.city_id ||
      (cityFilter !== 'all' ? cityFilter : selectedCityId || 'chowdepalle');

    setFormState(
      item
        ? {
            ...item,
            city_id: defaultCity,
            expiryOption: item.expires_at ? 'custom' : 'never',
            customExpiry: item.expires_at ? item.expires_at.slice(0, 16) : '',
          }
        : {
            city_id: defaultCity,
            name: '',
            title: '',
            vegetable_name: '',
            movie_name: '',
            today_price: '',
            trend: 'steady',
            timings: '',
            phone: '',
            sender_name: '',
            party: activeSection === 'leaders' ? 'YSRCP' : '',
            role: activeSection === 'leaders' ? 'MPTC / Constituency Leader' : '',
            description: '',
            photo: '',
            photos: [],
            category: 'General',
            status: 'published',
            expiryOption: activeSection === 'leaders' ? 'never' : '1_week',
            customExpiry: '',
          }
    );
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setModalError('');
    try {
      setSaving(true);
      const uploaded = photoFiles.length > 0 ? await uploadPhotos(photoFiles, activeSection) : [];
      const expiresAt =
        formState.expiryOption !== undefined
          ? computeExpiryDate(formState.expiryOption, formState.customExpiry)
          : formState.expires_at || null;

      const resolvedName = (
        formState.title ||
        formState.name ||
        formState.vegetable_name ||
        formState.movie_name ||
        ''
      ).trim();

      const existingPhotos = Array.isArray(formState.photos)
        ? formState.photos
        : formState.photo
        ? [formState.photo]
        : [];
      const mergedPhotos =
        uploaded.length > 0 ? [...existingPhotos, ...uploaded].slice(0, 4) : existingPhotos;
      const primaryPhoto = uploaded[0] || formState.photo || mergedPhotos[0] || '';

      const payload = {
        ...formState,
        city_id: formState.city_id || selectedCityId || 'chowdepalle',
        name: resolvedName,
        title: resolvedName,
        party: activeSection === 'leaders' ? formState.party || '' : '',
        role: activeSection === 'leaders' ? formState.role || '' : '',
        description: formState.description || '',
        photo: primaryPhoto,
        photos: mergedPhotos,
        status: formState.status || 'published',
        id: editingItem?.id || `${activeSection}-${Date.now()}`,
        expires_at: expiresAt,
        created_at: formState.created_at || new Date().toISOString(),
        updated_date: new Date().toISOString().slice(0, 10),
      };

      if (activeSection === 'cinema' && primaryPhoto) {
        payload.poster = primaryPhoto;
      } else if (activeSection === 'promotions' && primaryPhoto) {
        payload.image = primaryPhoto;
      }

      await onProposeOrSavePost(activeSection, payload, editingItem?.isNew ? 'create' : 'update');
      setEditingItem(null);
    } catch (err) {
      setModalError(err?.message || 'Failed to save post.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCityDetails = async (e) => {
    e.preventDefault();
    setCityStatus({ type: '', message: '' });
    try {
      setSavingCityDetails(true);
      let finalPhoto = heroPhotoUrl.trim();
      if (heroPhotoFile) {
        const uploaded = await uploadPhotos([heroPhotoFile], 'cities');
        if (uploaded[0]) {
          finalPhoto = uploaded[0];
          setHeroPhotoUrl(uploaded[0]);
        }
      }
      const targetId = targetCityObj.id || editCityId || 'chowdepalle';
      await onUpdateCity?.(targetId, {
        hero_photo: finalPhoto,
        about_en: aboutEnText.trim(),
        about_te: aboutTeText.trim(),
      });
      setHeroPhotoFile(null);
      setCityStatus({
        type: 'success',
        message: `${resolveCityNameById(targetId)} photo and About details saved to database.`,
      });
    } catch (err) {
      setCityStatus({
        type: 'error',
        message: err?.message || 'Failed to save city details.',
      });
    } finally {
      setSavingCityDetails(false);
    }
  };

  const handleCreateSectionSubmit = async () => {
    setSectionStatus({ type: '', message: '' });
    if (!newSectionLabel.trim()) {
      setSectionStatus({ type: 'error', message: 'Please enter a Section Name.' });
      return;
    }
    try {
      await onAddSection?.({
        id: newSectionId.trim() || newSectionLabel.trim(),
        label: newSectionLabel.trim(),
        label_te: newSectionLabelTe.trim() || newSectionLabel.trim(),
        active: true,
      });
      setNewSectionLabel('');
      setNewSectionLabelTe('');
      setNewSectionId('');
      setSectionStatus({ type: 'success', message: 'Section added successfully.' });
    } catch (err) {
      setSectionStatus({
        type: 'error',
        message: err?.message || 'Could not add section.',
      });
    }
  };

  const handleSaveEditedSection = async (secId) => {
    setSectionStatus({ type: '', message: '' });
    if (!editingSectionLabel.trim()) {
      setSectionStatus({ type: 'error', message: 'Section name cannot be empty.' });
      return;
    }
    try {
      await onUpdateSection?.(secId, { label: editingSectionLabel.trim() });
      setEditingSectionId(null);
      setEditingSectionLabel('');
      setSectionStatus({ type: 'success', message: 'Section updated.' });
    } catch (err) {
      setSectionStatus({
        type: 'error',
        message: err?.message || 'Could not update section.',
      });
    }
  };

  const handleCreateSectionAdmin = async () => {
    setAdminStatus({ type: '', message: '' });

    const cleanName = newAdminForm.name.trim();
    const cleanEmail = newAdminForm.email.trim().toLowerCase();
    const cleanPassword = newAdminForm.password;
    const assignedSection = newAdminForm.assigned_sections[0] || 'leaders';

    if (!cleanName) {
      setAdminStatus({ type: 'error', message: 'Please enter Section Admin Name.' });
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAdminStatus({ type: 'error', message: 'Please enter a valid Section Admin Email.' });
      return;
    }
    if (!cleanPassword || cleanPassword.length < 6) {
      setAdminStatus({
        type: 'error',
        message: 'Password must be at least 6 characters long.',
      });
      return;
    }

    try {
      setCreatingAdmin(true);
      await onSaveAdmin({
        ...newAdminForm,
        id: `sec-adm-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        password: cleanPassword,
        role: 'section_admin',
        assigned_cities: ['all'],
        assigned_sections: [assignedSection],
        assigned_section: assignedSection,
        active: true,
      });

      setNewAdminForm({
        name: '',
        email: '',
        password: '',
        role: 'section_admin',
        assigned_cities: ['all'],
        assigned_sections: ['leaders'],
      });
      setAdminStatus({
        type: 'success',
        message: `Section Admin created for ${cleanEmail} (${assignedSection}).`,
      });
    } catch (err) {
      setAdminStatus({
        type: 'error',
        message: err?.message || 'Failed to create Section Admin.',
      });
    } finally {
      setCreatingAdmin(false);
    }
  };

  return (
    <section>
      <div
        className="card"
        style={{
          marginBottom: '1.5rem',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={20} color="#ea580c" />
            <h3>{currentAdmin.name}</h3>
            <span className="badge badge-orange">
              {isSuperAdmin
                ? 'SUPER ADMIN'
                : `SECTION ADMIN: ${allowedSections.map((s) => sectionLabel(s)).join(', ')}`}
            </span>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            {isSuperAdmin
              ? 'Full New, Update, and Delete control per city across sections, city profiles, and approval requests.'
              : 'Changes you make are submitted to Super Admin with city, timestamp, and WhatsApp notification.'}
          </p>
        </div>

        <button className="btn btn-secondary btn-sm" onClick={onLogout}>
          <LogOut size={15} /> Logout
        </button>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Role Admin Changes Pending
          </div>
          <div className="stat-value" style={{ color: '#d97706' }}>
            {(pendingAdminChanges || []).length}
          </div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Wish Payment Requests
          </div>
          <div className="stat-value" style={{ color: '#db2777' }}>
            {(wishRequests || []).length}
          </div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Comments Awaiting Approval
          </div>
          <div className="stat-value" style={{ color: '#0891b2' }}>
            {pendingComments.length}
          </div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Active Cities</div>
          <div className="stat-value" style={{ color: '#059669' }}>
            {(cities || []).filter((c) => c.active !== false).length}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <button
          className={`btn btn-sm ${adminTab === 'content' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setAdminTab('content')}
        >
          Manage Assigned Sections
        </button>

        {isSuperAdmin && (
          <>
            <button
              className={`btn btn-sm ${adminTab === 'sections' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAdminTab('sections')}
            >
              <Layers size={15} /> Manage Sections ({allSections.length})
            </button>
            <button
              className={`btn btn-sm ${
                adminTab === 'admin_changes' ? 'btn-primary' : 'btn-secondary'
              }`}
              onClick={() => setAdminTab('admin_changes')}
            >
              Role Admin Approvals ({(pendingAdminChanges || []).length})
            </button>
            <button
              className={`btn btn-sm ${
                adminTab === 'wish_payments' ? 'btn-primary' : 'btn-secondary'
              }`}
              onClick={() => setAdminTab('wish_payments')}
            >
              <QrCode size={15} /> Wish & Scanner Approvals ({(wishRequests || []).length})
            </button>
            <button
              className={`btn btn-sm ${adminTab === 'comments' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAdminTab('comments')}
            >
              <MessageSquare size={15} /> Comment Approvals ({pendingComments.length})
            </button>
            <button
              className={`btn btn-sm ${adminTab === 'cities' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAdminTab('cities')}
            >
              <MapPin size={15} /> City Details & Cities
            </button>
            <button
              className={`btn btn-sm ${adminTab === 'admins' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAdminTab('admins')}
            >
              <Users size={15} /> Manage Admins
            </button>
          </>
        )}
      </div>

      {adminTab === 'sections' && isSuperAdmin && (
        <div className="form-card">
          <h3 style={{ marginBottom: '0.4rem' }}>Add, Edit & Delete Sections</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Super Admin can create new portal sections, rename existing sections, or delete
            unwanted sections.
          </p>

          {sectionStatus.message && (
            <div
              className={`alert ${
                sectionStatus.type === 'error' ? 'alert-error' : 'alert-success'
              }`}
              style={{ marginBottom: '0.9rem' }}
            >
              {sectionStatus.message}
            </div>
          )}

          <div className="form-grid" style={{ marginBottom: '1.25rem' }}>
            <input
              className="form-input"
              placeholder="New Section Name (e.g., Jobs & Careers)"
              value={newSectionLabel}
              onChange={(e) => setNewSectionLabel(e.target.value)}
            />
            <input
              className="form-input"
              placeholder="Telugu Name (optional, e.g., ఉద్యోగాలు)"
              value={newSectionLabelTe}
              onChange={(e) => setNewSectionLabelTe(e.target.value)}
            />
            <input
              className="form-input"
              placeholder="Section Slug / ID (optional, e.g., jobs)"
              value={newSectionId}
              onChange={(e) => setNewSectionId(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCreateSectionSubmit}
            >
              <Plus size={16} /> Add Section
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Section ID</th>
                  <th>Display Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allSections.map((sec) => {
                  const isEditing = editingSectionId === sec.id;
                  return (
                    <tr key={sec.id}>
                      <td>
                        <code>{sec.id}</code>
                      </td>
                      <td style={{ fontWeight: 700 }}>
                        {isEditing ? (
                          <input
                            className="form-input"
                            value={editingSectionLabel}
                            onChange={(e) => setEditingSectionLabel(e.target.value)}
                          />
                        ) : (
                          sectionLabel(sec)
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => handleSaveEditedSection(sec.id)}
                                title="Save section name"
                              >
                                <Save size={14} /> Save
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                  setEditingSectionId(null);
                                  setEditingSectionLabel('');
                                }}
                                title="Cancel"
                              >
                                <X size={14} />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setEditingSectionId(sec.id);
                                setEditingSectionLabel(sec.label);
                              }}
                              title="Edit section name"
                            >
                              <Edit3 size={14} /> Edit
                            </button>
                          )}

                          {sec.id === 'home' ? (
                            <span
                              style={{
                                fontSize: '0.78rem',
                                color: 'var(--text-secondary)',
                                alignSelf: 'center',
                              }}
                            >
                              Home Protected
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={async () => {
                                if (
                                  window.confirm(
                                    `Delete section "${sec.label}" (${sec.id})?`
                                  )
                                ) {
                                  try {
                                    await onDeleteSection?.(sec.id);
                                    setSectionStatus({
                                      type: 'success',
                                      message: `Deleted section "${sec.label}".`,
                                    });
                                  } catch (err) {
                                    setSectionStatus({
                                      type: 'error',
                                      message: err?.message || 'Failed to delete section.',
                                    });
                                  }
                                }
                              }}
                              title="Delete section"
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminTab === 'content' && (
        <div>
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              marginBottom: '1rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <select
                className="form-select"
                value={activeSection}
                onChange={(e) => setSelectedSection(e.target.value)}
              >
                {allowedSections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {sectionLabel(s)}
                  </option>
                ))}
              </select>

              <select
                className="form-select"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              >
                <option value="all">All Cities</option>
                {(cities || []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {cityLabel(c)}
                  </option>
                ))}
              </select>

              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="archived">Archived / Expired</option>
              </select>

              <input
                type="text"
                className="form-input"
                placeholder="Search posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button className="btn btn-primary btn-sm" onClick={() => openModal(null)}>
              <Plus size={16} /> {isSuperAdmin ? 'Add New Post' : 'Propose New Post'}
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Title / Name</th>
                  <th>Details</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sectionItems.map((item) => {
                  const displayTitle =
                    item.title || item.name || item.vegetable_name || item.movie_name;
                  const thumb = item.photo || item.photos?.[0] || item.image || item.poster;
                  const extraDetail =
                    activeSection === 'leaders'
                      ? [item.party, item.role].filter(Boolean).join(' • ')
                      : activeSection === 'market_rates'
                      ? item.today_price
                        ? `₹${item.today_price} / kg`
                        : ''
                      : activeSection === 'cinema'
                      ? item.timings || ''
                      : activeSection === 'businesses'
                      ? item.phone || ''
                      : activeSection === 'wishes'
                      ? [item.category, item.sender_name].filter(Boolean).join(' • ')
                      : item.category || '';

                  return (
                    <tr key={item.id}>
                      <td>
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={displayTitle}
                            loading="lazy"
                            style={{
                              width: '44px',
                              height: '44px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                              cursor: 'pointer',
                            }}
                            onClick={() => onOpenLightbox?.([thumb], 0)}
                          />
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>—</span>
                        )}
                      </td>
                      <td style={{ fontWeight: 700 }}>{displayTitle}</td>
                      <td style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        {extraDetail || '—'}
                      </td>
                      <td>{resolveCityNameById(item.city_id)}</td>
                      <td>
                        <span
                          className={`badge ${
                            item.status === 'published' ? 'badge-emerald' : 'badge-amber'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => openModal(item)}
                            title="Update"
                          >
                            <Edit3 size={14} /> Update
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => onToggleArchive(activeSection, item.id)}
                            title={item.status === 'archived' ? 'Restore' : 'Archive'}
                          >
                            {item.status === 'archived' ? (
                              <RotateCcw size={14} color="#059669" />
                            ) : (
                              <Archive size={14} color="#d97706" />
                            )}
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => {
                              if (window.confirm('Delete this post?')) {
                                onDeletePost(activeSection, item.id);
                              }
                            }}
                            title="Delete"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminTab === 'admin_changes' && isSuperAdmin && (
        <div className="grid-2">
          {(pendingAdminChanges || []).length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No pending changes from section admins.</p>
          ) : (
            pendingAdminChanges.map((chg) => {
              const chgCityId = chg.city_id || chg.payload?.city_id || 'chowdepalle';
              const chgCityName = resolveCityNameById(chgCityId);
              const receivedTime = formatApprovalTimestamp(chg.created_at);
              const titleText =
                chg.payload?.title ||
                chg.payload?.name ||
                chg.payload?.vegetable_name ||
                chg.payload?.movie_name ||
                chg.section;
              const waLink = buildSuperAdminWhatsAppUrl({
                requestType: `Section Admin ${chg.action || 'update'}`,
                cityId: chgCityId,
                section: chg.section,
                submittedBy: chg.submitted_by_name,
                summary: titleText,
              });

              return (
                <div key={chg.id} className="card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span className="badge badge-amber">
                      {chg.section.toUpperCase()} • {chg.action.toUpperCase()}
                    </span>
                    <span className="badge badge-orange">City: {chgCityName}</span>
                  </div>

                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                      marginTop: '0.25rem',
                    }}
                  >
                    By <strong>{chg.submitted_by_name}</strong> • <strong>Came at:</strong>{' '}
                    {receivedTime}
                  </div>

                  <h3>{titleText}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {chg.payload?.description ||
                      (chg.payload?.today_price ? `New Price: ₹${chg.payload.today_price}` : '')}
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => onApproveAdminChange(chg)}
                    >
                      <Check size={15} /> Approve & Publish
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onRejectAdminChange(chg.id)}
                    >
                      <X size={15} /> Reject
                    </button>
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <Send size={14} /> WhatsApp Alert
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {adminTab === 'wish_payments' && isSuperAdmin && (
        <div className="grid-2">
          {(wishRequests || []).length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>
              No wish payment requests pending verification.
            </p>
          ) : (
            wishRequests.map((req) => {
              const waLink = buildSuperAdminWhatsAppUrl({
                requestType: 'Wish & Payment Approval',
                cityId: req.city_id || 'chowdepalle',
                section: 'wishes',
                submittedBy: req.sender_name,
                summary: `${req.title} (${req.category || 'Wish'})`,
              });

              return (
                <div key={req.id} className="card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.4rem',
                    }}
                  >
                    <span className="badge badge-pink">{req.category}</span>
                    <span className="badge badge-orange">
                      City: {resolveCityNameById(req.city_id)}
                    </span>
                    <span className="badge badge-amber">Payment Screenshot Pending</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Received: {formatApprovalTimestamp(req.created_at)}
                  </div>
                  <h3>{req.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {req.description}
                  </p>
                  <p style={{ fontSize: '0.82rem' }}>
                    Sender: <strong>{req.sender_name}</strong> ({req.contact || 'No phone'})
                  </p>

                  {req.payment_screenshot && (
                    <div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#ea580c',
                          marginBottom: '0.35rem',
                        }}
                      >
                        Payment Scanner Screenshot (Click to enlarge):
                      </div>
                      <img
                        src={req.payment_screenshot}
                        alt="Payment verification screenshot"
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: '170px',
                          objectFit: 'cover',
                          borderRadius: '10px',
                          cursor: 'pointer',
                          border: '1px solid var(--border-color)',
                        }}
                        onClick={() => onOpenLightbox?.([req.payment_screenshot], 0)}
                      />
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => onApproveWishRequest(req)}
                    >
                      <Check size={15} /> Verify Payment & Publish Wish
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onRejectWishRequest(req.id)}
                    >
                      <X size={15} /> Reject
                    </button>
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <Send size={14} /> WhatsApp
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {adminTab === 'comments' && isSuperAdmin && (
        <div className="grid-2">
          {pendingComments.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No pending comments to approve.</p>
          ) : (
            pendingComments.map((cmt) => {
              const waLink = buildSuperAdminWhatsAppUrl({
                requestType: 'Comment Approval',
                cityId: cmt.city_id || 'chowdepalle',
                section: cmt.section || 'news',
                submittedBy: cmt.author_name,
                summary: `${cmt.author_name}: "${cmt.message}"`,
              });

              return (
                <div key={cmt.id} className="card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.4rem',
                    }}
                  >
                    <span className="badge badge-cyan">{cmt.section.toUpperCase()}</span>
                    <span className="badge badge-orange">
                      City: {resolveCityNameById(cmt.city_id)}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    By <strong>{cmt.author_name}</strong> • {formatApprovalTimestamp(cmt.created_at)}
                  </div>
                  <p style={{ fontSize: '0.94rem' }}>"{cmt.message}"</p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => onApproveComment(cmt.id)}
                    >
                      <Check size={15} /> Approve for Public
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onRejectComment(cmt.id)}
                    >
                      <X size={15} /> Delete Comment
                    </button>
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <Send size={14} /> WhatsApp
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {adminTab === 'cities' && isSuperAdmin && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <form className="form-card" onSubmit={handleSaveCityDetails}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginBottom: '0.4rem',
              }}
            >
              <h3>Edit City Photo & About Write-Up (Saved to Database)</h3>
              <select
                className="form-select"
                value={editCityId}
                onChange={(e) => setEditCityId(e.target.value)}
              >
                {(cities || []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {cityLabel(c)}
                  </option>
                ))}
              </select>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Update the hero photo and About text specifically for{' '}
              <strong>{resolveCityNameById(editCityId)}</strong> without affecting other cities.
            </p>

            {cityStatus.message && (
              <div
                className={`alert ${
                  cityStatus.type === 'error' ? 'alert-error' : 'alert-success'
                }`}
                style={{ marginBottom: '0.9rem' }}
              >
                {cityStatus.message}
              </div>
            )}

            <div className="form-grid" style={{ marginBottom: '0.85rem' }}>
              <div className="form-group">
                <label className="form-label">Hero Photo URL</label>
                <input
                  className="form-input"
                  placeholder="https://..."
                  value={heroPhotoUrl}
                  onChange={(e) => setHeroPhotoUrl(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Or Upload New Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setHeroPhotoFile(e.target.files?.[0] || null)}
                />
              </div>
            </div>

            {heroPhotoUrl && (
              <div style={{ marginBottom: '1rem' }}>
                <img
                  src={heroPhotoUrl}
                  alt={`${resolveCityNameById(editCityId)} preview`}
                  loading="lazy"
                  style={{
                    width: '100%',
                    maxHeight: '180px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                  }}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">About {resolveCityNameById(editCityId)} (English)</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={aboutEnText}
                onChange={(e) => setAboutEnText(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{resolveCityNameById(editCityId)} గురించి (Telugu)</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={aboutTeText}
                onChange={(e) => setAboutTeText(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={savingCityDetails}
            >
              <Save size={15} /> {savingCityDetails ? 'Saving...' : 'Save City Details'}
            </button>
          </form>

          <div className="form-card">
            <h3 style={{ marginBottom: '1rem' }}>Add New City</h3>
            <div className="form-grid" style={{ marginBottom: '1rem' }}>
              <input
                className="form-input"
                placeholder="City Name (e.g., Madanapalle)"
                value={newCityName}
                onChange={(e) => setNewCityName(e.target.value)}
              />
              <input
                className="form-input"
                placeholder="Telugu Name (optional, e.g., మదనపల్లె)"
                value={newCityNameTe}
                onChange={(e) => setNewCityNameTe(e.target.value)}
              />
              <input
                className="form-input"
                placeholder="State"
                value={newCityState}
                onChange={(e) => setNewCityState(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!newCityName.trim()) return;
                  onAddCity({
                    id: newCityName.trim().toLowerCase().replace(/\s+/g, '-'),
                    name: newCityName.trim(),
                    name_te: newCityNameTe.trim() || null,
                    state: newCityState.trim(),
                    tagline: `${newCityName.trim()} local community portal`,
                    active: true,
                  });
                  setNewCityName('');
                  setNewCityNameTe('');
                }}
              >
                Add City
              </button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>City</th>
                    <th>State</th>
                    <th>Tagline</th>
                  </tr>
                </thead>
                <tbody>
                  {(cities || []).map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 700 }}>{cityLabel(c)}</td>
                      <td>{stateLabel(c.state)}</td>
                      <td>{c.tagline}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {adminTab === 'admins' && isSuperAdmin && (
        <div className="form-card">
          <h3 style={{ marginBottom: '0.4rem' }}>Create & Assign Section Admin</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Enter Name, Email, Password (min 6 characters), and Section to create a Section Admin
            login directly from the website. Only one Super Admin exists.
          </p>

          {adminStatus.message && (
            <div
              className={`alert ${
                adminStatus.type === 'error' ? 'alert-error' : 'alert-success'
              }`}
              style={{ marginBottom: '0.9rem' }}
            >
              {adminStatus.message}
            </div>
          )}

          <div className="form-grid">
            <input
              className="form-input"
              placeholder="Section Admin Name"
              value={newAdminForm.name}
              onChange={(e) => setNewAdminForm({ ...newAdminForm, name: e.target.value })}
            />
            <input
              type="email"
              className="form-input"
              placeholder="Section Admin Email"
              value={newAdminForm.email}
              onChange={(e) => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
            />
            <input
              type="password"
              className="form-input"
              placeholder="Set Password (min 6 chars)"
              value={newAdminForm.password}
              onChange={(e) => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
            />
            <select
              className="form-select"
              value={newAdminForm.assigned_sections[0]}
              onChange={(e) =>
                setNewAdminForm({ ...newAdminForm, assigned_sections: [e.target.value] })
              }
            >
              {allSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {sectionLabel(s)} Admin
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-primary"
              disabled={creatingAdmin}
              onClick={handleCreateSectionAdmin}
            >
              {creatingAdmin ? 'Creating...' : 'Create Section Admin'}
            </button>
          </div>

          <div className="table-wrap" style={{ marginTop: '1.25rem' }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role / Assigned Section</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleAdmins.map((a) => (
                  <tr key={a.id || a.email}>
                    <td style={{ fontWeight: 700 }}>{a.name}</td>
                    <td>{a.email}</td>
                    <td>
                      <span className="badge badge-orange">
                        {a.role === 'super_admin'
                          ? 'Super Admin'
                          : `Section Admin: ${(a.assigned_sections || []).join(', ')}`}
                      </span>
                    </td>
                    <td>
                      {a.role === 'super_admin' ? (
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          Protected
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Remove Section Admin ${a.name || a.email}? They will lose admin dashboard access.`
                              )
                            ) {
                              onRemoveSectionAdmin(a);
                            }
                          }}
                        >
                          <UserMinus size={14} /> Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editingItem && (
        <div className="modal-backdrop" onClick={() => setEditingItem(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '1rem' }}>
              {editingItem.isNew
                ? `Add New Post (${sectionLabel(activeSection)})`
                : `Update Post (${sectionLabel(activeSection)})`}
            </h3>

            {modalError && (
              <div className="alert alert-error" style={{ marginBottom: '0.75rem' }}>
                {modalError}
              </div>
            )}

            <form onSubmit={handleSaveModal}>
              <div className="form-group">
                <label className="form-label">
                  {activeSection === 'market_rates'
                    ? 'Vegetable Name'
                    : activeSection === 'cinema'
                    ? 'Movie Name'
                    : activeSection === 'leaders'
                    ? 'Leader Name'
                    : activeSection === 'businesses'
                    ? 'Business Name'
                    : 'Title / Name'}
                </label>
                <input
                  className="form-input"
                  value={
                    formState.title ||
                    formState.name ||
                    formState.vegetable_name ||
                    formState.movie_name ||
                    ''
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormState((prev) => ({
                      ...prev,
                      title: val,
                      name: val,
                      vegetable_name: val,
                      movie_name: val,
                    }));
                  }}
                  required
                />
              </div>

              {activeSection === 'leaders' && (
                <div className="form-grid" style={{ marginBottom: '0.85rem' }}>
                  <div className="form-group">
                    <label className="form-label">Party (e.g., YSRCP, TDP)</label>
                    <input
                      className="form-input"
                      value={formState.party || ''}
                      onChange={(e) => setFormState({ ...formState, party: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role / Constituency</label>
                    <input
                      className="form-input"
                      value={formState.role || ''}
                      onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {activeSection === 'market_rates' && (
                <div className="form-grid" style={{ marginBottom: '0.85rem' }}>
                  <div className="form-group">
                    <label className="form-label">Today Price (₹ per kg)</label>
                    <input
                      className="form-input"
                      value={formState.today_price || ''}
                      onChange={(e) =>
                        setFormState({ ...formState, today_price: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price Trend</label>
                    <select
                      className="form-select"
                      value={formState.trend || 'steady'}
                      onChange={(e) => setFormState({ ...formState, trend: e.target.value })}
                    >
                      <option value="steady">Steady</option>
                      <option value="up">Up</option>
                      <option value="down">Down</option>
                    </select>
                  </div>
                </div>
              )}

              {activeSection === 'cinema' && (
                <div className="form-group">
                  <label className="form-label">Show Timings / Theatre</label>
                  <input
                    className="form-input"
                    value={formState.timings || ''}
                    onChange={(e) => setFormState({ ...formState, timings: e.target.value })}
                  />
                </div>
              )}

              {activeSection === 'businesses' && (
                <div className="form-group">
                  <label className="form-label">Phone / Contact</label>
                  <input
                    className="form-input"
                    value={formState.phone || ''}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                  />
                </div>
              )}

              {activeSection === 'wishes' && (
                <div className="form-grid" style={{ marginBottom: '0.85rem' }}>
                  <div className="form-group">
                    <label className="form-label">Occasion / Category</label>
                    <select
                      className="form-select"
                      value={formState.category || 'Birthday'}
                      onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    >
                      <option value="Birthday">Birthday</option>
                      <option value="Wedding">Wedding</option>
                      <option value="Festival">Festival</option>
                      <option value="Congratulation">Congratulation</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sender Name</label>
                    <input
                      className="form-input"
                      value={formState.sender_name || ''}
                      onChange={(e) =>
                        setFormState({ ...formState, sender_name: e.target.value })
                      }
                    />
                  </div>
                </div>
              )}

              <div className="form-grid" style={{ marginBottom: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <select
                    className="form-select"
                    value={formState.city_id || selectedCityId || 'chowdepalle'}
                    onChange={(e) => setFormState({ ...formState, city_id: e.target.value })}
                  >
                    {(cities || []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {cityLabel(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={formState.status || 'published'}
                    onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                  >
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Expiry</label>
                <select
                  className="form-select"
                  value={formState.expiryOption || 'never'}
                  onChange={(e) => setFormState({ ...formState, expiryOption: e.target.value })}
                >
                  <option value="never">Never Expires</option>
                  <option value="24_hours">24 Hours</option>
                  <option value="3_days">3 Days</option>
                  <option value="1_week">1 Week</option>
                  <option value="1_month">1 Month</option>
                  <option value="custom">Custom Date</option>
                </select>
              </div>

              {formState.expiryOption === 'custom' && (
                <div className="form-group">
                  <label className="form-label">Custom Expiry Date & Time</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={formState.customExpiry || ''}
                    onChange={(e) => setFormState({ ...formState, customExpiry: e.target.value })}
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Description / Details</label>
                <textarea
                  className="form-textarea"
                  value={formState.description || ''}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Photos</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setPhotoFiles(Array.from(e.target.files || []))}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditingItem(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
```[cite: 12]
