import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Navbar from './components/Navbar';
import PublicSections from './pages/PublicSections';
import AdminDashboard from './admin/AdminDashboard';
import LightboxModal from './components/LightboxModal';
import {
  INITIAL_CITIES,
  INITIAL_POSTS,
  INITIAL_PENDING_ADMIN_CHANGES,
  INITIAL_WISH_REQUESTS,
  INITIAL_COMMENTS,
  INITIAL_ADMINS,
} from './services/seedData';
import {
  computeExpiryDate,
  fetchAllSupabaseData,
  upsertSectionPostToDb,
  deleteSectionPostFromDb,
  insertPendingAdminChangeToDb,
  resolvePendingAdminChangeInDb,
  insertWishRequestToDb,
  resolveWishRequestInDb,
  insertCommentToDb,
  updateCommentStatusInDb,
  insertCityToDb,
  updateCityInDb,
} from './services/dataService';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';

export const CHOWDEPALLE_HERO_PHOTO =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80';

export const CHOWDEPALLE_ABOUT = {
  en: {
    heading: 'About Chowdepalle',
    summary:
      'Chowdepalle is a scenic mandal headquarters and Grama Panchayat (PIN 517257) in the Punganur Assembly constituency, surrounded by hills and connected by road to Punganur (~16 km), Madanapalle, Piler, and Chittoor. The town and surrounding villages are known for agriculture, community life, and the historic Abhishtada Mrutyunjayeswara Swamy Temple.',
  },
  te: {
    heading: 'చౌడేపల్లె గురించి',
    summary:
      'చౌడేపల్లె పుంగనూరు నియోజకవర్గంలోని ఒక మండల కేంద్రం మరియు గ్రామ పంచాయతీ (పిన్ 517257). కొండల మధ్య ప్రశాంతమైన వాతావరణంలో ఉన్న ఈ ప్రాంతం పుంగనూరు (~16 కి.మీ), మదనపల్లె, పీలేరు, చిత్తూరు పట్టణాలకు రహదారి మార్గంలో అనుసంధానించబడి ఉంది. వ్యవసాయం, ప్రజాజీవనం మరియు ప్రసిద్ధ అభీష్టద మృత్యుంజయేశ్వర స్వామి ఆలయానికి ఇది ప్రసిద్ధి.',
  },
};

const DEFAULT_SECTIONS = [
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

const TELUGU_CITY_NAMES = {
  palamaner: 'పలమనేరు',
  chowdepalle: 'చౌడేపల్లె',
  madanapalle: 'మదనపల్లె',
  chittoor: 'చిత్తూరు',
  tirupati: 'తిరుపతి',
  punganur: 'పుంగనూరు',
  kuppam: 'కుప్పం',
  hyderabad: 'హైదరాబాద్',
};

const TELUGU_STATE_NAMES = {
  'Andhra Pradesh': 'ఆంధ్రప్రదేశ్',
  Telangana: 'తెలంగాణ',
};

const TELUGU_SECTION_LABELS = {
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

function getInitialUrlParams() {
  if (typeof window === 'undefined') {
    return { city: 'chowdepalle', tab: 'home', lang: 'en' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawCity = (params.get('city') || '').trim().toLowerCase();
  const rawTab = (params.get('tab') || params.get('section') || '').trim().toLowerCase();
  const rawLang = (params.get('lang') || '').trim().toLowerCase();

  return {
    city: rawCity || 'chowdepalle',
    tab: rawTab || 'home',
    lang: rawLang === 'te' ? 'te' : 'en',
  };
}

export function getCityDisplayName(city, lang = 'en') {
  if (!city) return '';
  if (lang === 'te') {
    const keyById = (city.id || '').trim().toLowerCase();
    const keyByName = (city.name || '').trim().toLowerCase();
    return (
      city.name_te ||
      TELUGU_CITY_NAMES[keyById] ||
      TELUGU_CITY_NAMES[keyByName] ||
      city.name
    );
  }
  return city.name;
}

export function getStateDisplayName(stateName, lang = 'en') {
  if (!stateName) return '';
  if (lang === 'te') {
    return TELUGU_STATE_NAMES[stateName] || stateName;
  }
  return stateName;
}

export function getSectionDisplayName(section, lang = 'en') {
  if (!section) return '';
  if (typeof section === 'string') {
    return lang === 'te' ? TELUGU_SECTION_LABELS[section] || section : section;
  }
  if (lang === 'te') {
    return section.label_te || TELUGU_SECTION_LABELS[section.id] || section.label;
  }
  return section.label;
}

function mapProfileToAdmin(profile, fallbackEmail = '', fallbackId = '') {
  const role = profile?.role || 'none';
  const section = profile?.assigned_section || '';
  return {
    id: profile?.id || fallbackId || `adm-${Date.now()}`,
    name: profile?.full_name || fallbackEmail.split('@')[0] || 'Admin',
    email: (profile?.email || fallbackEmail || '').trim().toLowerCase(),
    role,
    assigned_cities: ['all'],
    assigned_sections:
      role === 'super_admin' ? ['all'] : section ? [section] : [],
    active: profile?.active ?? true,
  };
}

async function extractFunctionError(fnError, fnData) {
  if (fnData && typeof fnData === 'object' && fnData.error) {
    return fnData.details ? `${fnData.error} (${fnData.details})` : fnData.error;
  }

  if (fnError?.context) {
    try {
      const cloned =
        typeof fnError.context.clone === 'function'
          ? fnError.context.clone()
          : fnError.context;
      const body = await cloned.json();
      if (body?.error) {
        return body.details ? `${body.error} (${body.details})` : body.error;
      }
      if (body?.message) {
        return body.message;
      }
    } catch (_) {
      try {
        const text = await fnError.context.text();
        if (text) return text;
      } catch (_) {
        // Ignore secondary read failure
      }
    }
  }

  return fnError?.message || 'Edge Function request failed';
}

export default function App() {
  const initialParams = useMemo(() => getInitialUrlParams(), []);

  const [cities, setCities] = useState(INITIAL_CITIES);
  const [selectedCityId, setSelectedCityId] = useState(initialParams.city);
  const [activeTab, setActiveTab] = useState(initialParams.tab);
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [lang, setLang] = useState(initialParams.lang);

  const [posts, setPosts] = useState(() => ({ ...INITIAL_POSTS }));
  const [pendingAdminChanges, setPendingAdminChanges] = useState(INITIAL_PENDING_ADMIN_CHANGES);
  const [wishRequests, setWishRequests] = useState(INITIAL_WISH_REQUESTS);
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [admins, setAdmins] = useState(INITIAL_ADMINS);
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [toast, setToast] = useState('');

  const [lightboxPhotos, setLightboxPhotos] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  // Sync URL query string (?city=...&tab=...&lang=...) for sharing and SEO
  const syncUrlQuery = useCallback((nextCityId, nextTab, nextLang, replace = false) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);

    if (nextCityId) {
      url.searchParams.set('city', nextCityId);
    } else {
      url.searchParams.delete('city');
    }

    if (nextTab && nextTab !== 'home') {
      url.searchParams.set('tab', nextTab);
    } else {
      url.searchParams.delete('tab');
    }
    url.searchParams.delete('section');

    if (nextLang && nextLang !== 'en') {
      url.searchParams.set('lang', nextLang);
    } else {
      url.searchParams.delete('lang');
    }

    const nextRelativeUrl = `${url.pathname}${url.search}${url.hash}`;
    const currentRelativeUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (nextRelativeUrl !== currentRelativeUrl) {
      if (replace) {
        window.history.replaceState({ city: nextCityId, tab: nextTab, lang: nextLang }, '', nextRelativeUrl);
      } else {
        window.history.pushState({ city: nextCityId, tab: nextTab, lang: nextLang }, '', nextRelativeUrl);
      }
    }
  }, []);

  const handleSelectCity = useCallback(
    (newCityId) => {
      setSelectedCityId(newCityId);
      syncUrlQuery(newCityId, activeTab, lang, false);
    },
    [activeTab, lang, syncUrlQuery]
  );

  const handleSelectTab = useCallback(
    (newTab) => {
      setActiveTab(newTab);
      syncUrlQuery(selectedCityId, newTab, lang, false);
    },
    [selectedCityId, lang, syncUrlQuery]
  );

  const handleChangeLang = useCallback(
    (newLang) => {
      setLang(newLang);
      syncUrlQuery(selectedCityId, activeTab, newLang, false);
    },
    [selectedCityId, activeTab, syncUrlQuery]
  );

  // Ensure initial canonical query params are reflected in URL & handle browser Back/Forward
  useEffect(() => {
    syncUrlQuery(selectedCityId, activeTab, lang, true);

    const handlePopState = () => {
      const updated = getInitialUrlParams();
      setSelectedCityId(updated.city);
      setActiveTab(updated.tab);
      setLang(updated.lang);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedCityId, activeTab, lang, syncUrlQuery]);

  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured) return;

    fetchAllSupabaseData({
      cities: INITIAL_CITIES,
      posts: INITIAL_POSTS,
      pendingAdminChanges: INITIAL_PENDING_ADMIN_CHANGES,
      wishRequests: INITIAL_WISH_REQUESTS,
      comments: INITIAL_COMMENTS,
    })
      .then((remote) => {
        if (!active || !remote) return;
        setCities(remote.cities);
        setPosts(remote.posts || {});
        setPendingAdminChanges(remote.pendingAdminChanges || []);
        setWishRequests(remote.wishRequests || []);
        setComments(remote.comments || []);
        if (Array.isArray(remote.profiles) && remote.profiles.length > 0) {
          setAdmins(
            remote.profiles
              .map((p) => mapProfileToAdmin(p))
              .filter((a) => a.role === 'super_admin' || a.role === 'section_admin')
          );
        }
      })
      .catch((err) => {
        console.error('Supabase load fallback:', err);
      });

    if (supabase) {
      supabase
        .from('sections')
        .select('*')
        .order('sort_order', { ascending: true })
        .then(({ data, error }) => {
          if (!active || error || !Array.isArray(data) || data.length === 0) return;
          const hasLeaders = data.some((s) => s.id === 'leaders');
          if (!hasLeaders) {
            const leadersSec = {
              id: 'leaders',
              label: 'Political Leaders',
              label_te: 'రాజకీయ నాయకులు',
              active: true,
              sort_order: 2,
            };
            const merged = [data[0], leadersSec, ...data.slice(1)].map((item, idx) => ({
              ...item,
              sort_order: idx + 1,
            }));
            setSections(merged);
          } else {
            setSections(data);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const syncSessionAdmin = async (session) => {
      if (!active) return;
      if (!session?.user) {
        setCurrentAdmin(null);
        return;
      }

      const authEmail = (session.user.email || '').trim().toLowerCase();
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .or(`id.eq.${session.user.id},email.ilike.${authEmail}`)
        .maybeSingle();

      if (!active) return;

      if (error || !profile) {
        await supabase.auth.signOut().catch(() => {});
        setCurrentAdmin(null);
        showToast('No administrator profile found for this account.');
        return;
      }

      if (profile.active === false) {
        await supabase.auth.signOut().catch(() => {});
        setCurrentAdmin(null);
        showToast('Administrator account is disabled.');
        return;
      }

      if (profile.role !== 'super_admin' && profile.role !== 'section_admin') {
        await supabase.auth.signOut().catch(() => {});
        setCurrentAdmin(null);
        showToast('Account does not have admin role permissions.');
        return;
      }

      setCurrentAdmin(mapProfileToAdmin(profile, session.user.email, session.user.id));
    };

    supabase.auth.getSession().then(({ data }) => syncSessionAdmin(data?.session));

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSessionAdmin(session);
    });

    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const checkExpirations = () => {
      const now = Date.now();
      setPosts((prev) => {
        const updated = { ...prev };
        let changed = false;

        Object.keys(updated).forEach((section) => {
          updated[section] = (updated[section] || []).map((item) => {
            if (
              item.status === 'published' &&
              item.expires_at &&
              new Date(item.expires_at).getTime() <= now
            ) {
              changed = true;
              const archivedItem = { ...item, status: 'archived' };
              upsertSectionPostToDb(section, archivedItem).catch(console.error);
              return archivedItem;
            }
            return item;
          });
        });

        return changed ? updated : prev;
      });
    };

    checkExpirations();
    const timer = setInterval(checkExpirations, 30000);
    return () => clearInterval(timer);
  }, []);

  const currentCity = useMemo(
    () =>
      cities.find((c) => c.id === selectedCityId) ||
      cities.find((c) => c.id === 'chowdepalle') ||
      cities[0],
    [cities, selectedCityId]
  );

  // Dynamically update document title, meta description, and canonical URL for SEO
  useEffect(() => {
    if (typeof document === 'undefined' || !currentCity) return;
    const cityTitle = getCityDisplayName(currentCity, lang);
    const stateTitle = getStateDisplayName(currentCity.state, lang);
    const activeSecObj = sections.find((s) => s.id === activeTab);
    const secTitle =
      activeTab === 'admin'
        ? 'Admin Dashboard'
        : activeTab !== 'home' && activeSecObj
        ? getSectionDisplayName(activeSecObj, lang)
        : '';

    document.title = secTitle
      ? `${secTitle} — ${cityTitle} | ManaCity`
      : `ManaCity ${cityTitle}, ${stateTitle} — Local Community Portal`;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `Explore ${cityTitle} (${stateTitle}) political leaders, local news, daily vegetable mandi prices, cinema timings, businesses, and community wishes on ManaCity.`
      );
    }

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      const canonicalUrl = new URL(window.location.origin + window.location.pathname);
      canonicalUrl.searchParams.set('city', currentCity.id);
      if (activeTab && activeTab !== 'home' && activeTab !== 'admin') {
        canonicalUrl.searchParams.set('tab', activeTab);
      }
      canonical.setAttribute('href', canonicalUrl.toString());
    }
  }, [currentCity, activeTab, lang, sections]);

  // Strict per-city filtering: only items explicitly matching the selected city
  const publicCityPosts = useMemo(() => {
    const now = Date.now();
    const activeCityId = currentCity?.id || selectedCityId;

    const filterForCity = (arr) =>
      (arr || []).filter(
        (item) =>
          item.city_id === activeCityId &&
          item.status === 'published' &&
          (!item.expires_at || new Date(item.expires_at).getTime() > now)
      );

    const result = {};
    sections.forEach((sec) => {
      result[sec.id] = filterForCity(posts[sec.id]);
    });
    Object.keys(posts).forEach((key) => {
      if (!result[key]) {
        result[key] = filterForCity(posts[key]);
      }
    });
    return result;
  }, [posts, sections, currentCity, selectedCityId]);

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(console.error);
    }
    setCurrentAdmin(null);
  };

  const applyPostDirectly = async (section, item) => {
    setPosts((prev) => {
      const list = prev[section] || [];
      const exists = list.some((p) => p.id === item.id);
      return {
        ...prev,
        [section]: exists ? list.map((p) => (p.id === item.id ? item : p)) : [item, ...list],
      };
    });
    try {
      await upsertSectionPostToDb(section, item);
    } catch (err) {
      showToast(`DB save error (${section}): ${err.message}`);
      throw err;
    }
  };

  const handleProposeOrSavePost = async (section, item, action = 'update') => {
    const targetCityId = item?.city_id || currentCity?.id || selectedCityId || 'chowdepalle';
    const itemWithCity = { ...item, city_id: targetCityId };

    if (currentAdmin?.role === 'super_admin') {
      await applyPostDirectly(section, itemWithCity);
      showToast(`Published to ${targetCityId} by Super Admin.`);
    } else if (currentAdmin?.role === 'section_admin') {
      const changeObj = {
        id: `chg-${Date.now()}`,
        section,
        action,
        city_id: targetCityId,
        submitted_by_name: currentAdmin?.name || 'Section Admin',
        submitted_by_role: 'section_admin',
        payload: itemWithCity,
        created_at: new Date().toISOString(),
      };
      setPendingAdminChanges((prev) => [changeObj, ...prev]);
      try {
        await insertPendingAdminChangeToDb(changeObj);
        showToast(`Sent (${targetCityId}) to Super Admin for approval.`);
      } catch (err) {
        showToast(`DB sync warning: ${err.message}`);
        throw err;
      }
    }
  };

  const handleApproveAdminChange = async (chg) => {
    if (currentAdmin?.role !== 'super_admin' || !chg) return;

    const targetSection = chg.section || 'leaders';
    const rawPayload = chg.payload || {};
    const resolvedId = rawPayload.id || `${targetSection}-${Date.now()}`;
    const resolvedCityId =
      chg.city_id || rawPayload.city_id || currentCity?.id || selectedCityId || 'chowdepalle';

    try {
      if (chg.action === 'delete') {
        setPosts((prev) => ({
          ...prev,
          [targetSection]: (prev[targetSection] || []).filter((p) => p.id !== resolvedId),
        }));
        await deleteSectionPostFromDb(targetSection, resolvedId);
      } else {
        const normalizedTitle = (
          rawPayload.title ||
          rawPayload.name ||
          rawPayload.vegetable_name ||
          rawPayload.movie_name ||
          ''
        ).trim();

        const publishedItem = {
          ...rawPayload,
          id: resolvedId,
          city_id: resolvedCityId,
          name: normalizedTitle || rawPayload.name || '',
          title: normalizedTitle || rawPayload.title || '',
          status: 'published',
          created_at: rawPayload.created_at || chg.created_at || new Date().toISOString(),
        };

        await applyPostDirectly(targetSection, publishedItem);
      }

      setPendingAdminChanges((prev) => prev.filter((c) => c.id !== chg.id));
      await resolvePendingAdminChangeInDb(chg.id, 'approved');
      showToast(`Approved and updated ${resolvedCityId}!`);
    } catch (err) {
      showToast(`Approval error: ${err.message}`);
    }
  };

  const handleRejectAdminChange = async (id) => {
    if (currentAdmin?.role !== 'super_admin') return;
    setPendingAdminChanges((prev) => prev.filter((c) => c.id !== id));
    try {
      await resolvePendingAdminChangeInDb(id, 'rejected');
      showToast('Role admin change rejected.');
    } catch (err) {
      showToast(`Reject error: ${err.message}`);
    }
  };

  const handleDeletePost = async (section, id) => {
    if (currentAdmin?.role === 'super_admin') {
      setPosts((prev) => ({
        ...prev,
        [section]: (prev[section] || []).filter((p) => p.id !== id),
      }));
      try {
        await deleteSectionPostFromDb(section, id);
        showToast('Post removed.');
      } catch (err) {
        showToast(`DB sync warning: ${err.message}`);
      }
    } else if (currentAdmin?.role === 'section_admin') {
      const targetPost = (posts[section] || []).find((p) => p.id === id);
      const targetCityId =
        targetPost?.city_id || currentCity?.id || selectedCityId || 'chowdepalle';
      const changeObj = {
        id: `chg-${Date.now()}`,
        section,
        action: 'delete',
        city_id: targetCityId,
        submitted_by_name: currentAdmin?.name || 'Section Admin',
        submitted_by_role: 'section_admin',
        payload: {
          id,
          city_id: targetCityId,
          title: targetPost?.title || targetPost?.name || `Delete item (${id})`,
        },
        created_at: new Date().toISOString(),
      };
      setPendingAdminChanges((prev) => [changeObj, ...prev]);
      try {
        await insertPendingAdminChangeToDb(changeObj);
        showToast('Delete request sent to Super Admin for approval.');
      } catch (err) {
        showToast(`DB sync warning: ${err.message}`);
      }
    }
  };

  const handleToggleArchive = (section, id) => {
    const target = (posts[section] || []).find((p) => p.id === id);
    if (!target) return;
    const nextStatus = target.status === 'archived' ? 'published' : 'archived';
    const updated = {
      ...target,
      status: nextStatus,
      expires_at: nextStatus === 'published' ? computeExpiryDate('1_week') : target.expires_at,
    };
    handleProposeOrSavePost(section, updated, 'update').catch(console.error);
  };

  const handleAddSection = async (newSec) => {
    if (currentAdmin?.role !== 'super_admin') {
      throw new Error('Only Super Admin can add sections.');
    }

    const cleanId = (newSec.id || newSec.label || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    const cleanLabel = (newSec.label || '').trim();

    if (!cleanId || !cleanLabel) {
      throw new Error('Section name is required.');
    }

    const nextOrder =
      sections.reduce((max, s) => Math.max(max, Number(s.sort_order) || 0), 0) + 1;

    const sectionRecord = {
      id: cleanId,
      label: cleanLabel,
      label_te: (newSec.label_te || '').trim() || cleanLabel,
      active: newSec.active !== false,
      sort_order: nextOrder,
    };

    setSections((prev) => {
      const exists = prev.some((s) => s.id === cleanId);
      return exists
        ? prev.map((s) => (s.id === cleanId ? { ...s, ...sectionRecord } : s))
        : [...prev, sectionRecord];
    });

    setPosts((prev) => ({
      ...prev,
      [cleanId]: prev[cleanId] || [],
    }));

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('sections')
        .upsert(sectionRecord, { onConflict: 'id' });
      if (error) {
        showToast(`Section DB warning: ${error.message}`);
      }
    }

    showToast(`Added section "${cleanLabel}".`);
  };

  const handleUpdateSection = async (secId, updates) => {
    if (currentAdmin?.role !== 'super_admin') {
      throw new Error('Only Super Admin can edit sections.');
    }

    const target = sections.find((s) => s.id === secId);
    if (!target) return;

    const cleanLabel = (updates.label ?? target.label).trim();
    if (!cleanLabel) {
      throw new Error('Section label cannot be empty.');
    }

    const updatedRecord = {
      ...target,
      label: cleanLabel,
      label_te: updates.label_te !== undefined ? updates.label_te.trim() : target.label_te,
      active: updates.active !== undefined ? Boolean(updates.active) : target.active !== false,
      sort_order:
        updates.sort_order !== undefined ? Number(updates.sort_order) : target.sort_order || 0,
    };

    setSections((prev) =>
      prev
        .map((s) => (s.id === secId ? updatedRecord : s))
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    );

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('sections')
        .upsert(updatedRecord, { onConflict: 'id' });
      if (error) {
        showToast(`Section update warning: ${error.message}`);
      }
    }

    showToast(`Updated section "${cleanLabel}".`);
  };

  const handleDeleteSection = async (secId) => {
    if (currentAdmin?.role !== 'super_admin') {
      throw new Error('Only Super Admin can delete sections.');
    }
    if (secId === 'home') {
      throw new Error('Home section cannot be deleted.');
    }

    setSections((prev) => prev.filter((s) => s.id !== secId));
    setPosts((prev) => {
      const copy = { ...prev };
      delete copy[secId];
      return copy;
    });

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('sections').delete().eq('id', secId);
      if (error) {
        showToast(`Section delete warning: ${error.message}`);
      }
    }

    showToast(`Deleted section "${secId}".`);
  };

  const handleSubmitWishRequest = async (req) => {
    const wishObj = {
      ...req,
      city_id: req.city_id || currentCity?.id || selectedCityId || 'chowdepalle',
      id: `wishreq-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    setWishRequests((prev) => [wishObj, ...prev]);
    await insertWishRequestToDb(wishObj);
  };

  const handleApproveWishRequest = (req) => {
    if (currentAdmin?.role !== 'super_admin') return;
    const newWish = {
      id: `w-${Date.now()}`,
      city_id: req.city_id || currentCity?.id || 'chowdepalle',
      category: req.category,
      title: req.title,
      description: req.description,
      sender_name: req.sender_name,
      contact: req.contact,
      photos: req.photos || [],
      status: 'published',
      expires_at: computeExpiryDate('1_week'),
      created_at: new Date().toISOString(),
    };
    applyPostDirectly('wishes', newWish).catch(console.error);
    setWishRequests((prev) => prev.filter((r) => r.id !== req.id));
    resolveWishRequestInDb(req.id, 'approved').catch(console.error);
    showToast('Payment verified & Wish published!');
  };

  const handleRejectWishRequest = (id) => {
    if (currentAdmin?.role !== 'super_admin') return;
    setWishRequests((prev) => prev.filter((r) => r.id !== id));
    resolveWishRequestInDb(id, 'rejected').catch(console.error);
    showToast('Wish request rejected.');
  };

  const handleAddComment = (newCmt) => {
    const cmtObj = {
      ...newCmt,
      city_id: newCmt.city_id || currentCity?.id || selectedCityId || 'chowdepalle',
      id: `cmt-${Date.now()}`,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setComments((prev) => [cmtObj, ...prev]);
    insertCommentToDb(cmtObj).catch(console.error);
  };

  const handleApproveComment = (id) => {
    if (currentAdmin?.role !== 'super_admin') return;
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'approved' } : c))
    );
    updateCommentStatusInDb(id, 'approved').catch(console.error);
    showToast('Comment approved for public view.');
  };

  const handleRejectComment = (id) => {
    if (currentAdmin?.role !== 'super_admin') return;
    setComments((prev) => prev.filter((c) => c.id !== id));
    updateCommentStatusInDb(id, 'rejected').catch(console.error);
    showToast('Comment rejected.');
  };

  const handleAddCity = (city) => {
    if (currentAdmin?.role !== 'super_admin') return;
    setCities((prev) => [...prev, city]);
    insertCityToDb(city).catch((err) => showToast(`DB sync warning: ${err.message}`));
    showToast(`Added ${city.name}`);
  };

  const handleUpdateCity = async (cityId, updates) => {
    if (currentAdmin?.role !== 'super_admin') {
      throw new Error('Only Super Admin can update city photo and about details.');
    }
    setCities((prev) =>
      prev.map((c) => (c.id === cityId ? { ...c, ...updates } : c))
    );
    try {
      await updateCityInDb(cityId, updates);
      showToast('Updated city photo & about details in database.');
    } catch (err) {
      showToast(`City DB error: ${err.message}`);
      throw err;
    }
  };

  const handleSaveAdmin = async (adm) => {
    if (currentAdmin?.role !== 'super_admin') {
      throw new Error('Only Super Admin can create or manage Section Admins.');
    }

    const cleanEmail = (adm.email || '').trim().toLowerCase();
    const cleanName = (adm.name || '').trim();
    const assignedSection = adm.assigned_sections?.[0] || adm.assigned_section || 'wishes';
    const rawPassword = adm.password || '';

    if (!cleanEmail || !cleanName) {
      throw new Error('Please enter both name and email.');
    }

    const existingSuperAdmin = admins.find((a) => a.role === 'super_admin');
    if (existingSuperAdmin && existingSuperAdmin.email.toLowerCase() === cleanEmail) {
      throw new Error('The Super Admin account cannot be modified here.');
    }

    if (isSupabaseConfigured && supabase && rawPassword) {
      if (rawPassword.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }

      const { data: fnData, error: fnError } = await supabase.functions.invoke(
        'create-section-admin',
        {
          body: {
            name: cleanName,
            email: cleanEmail,
            password: rawPassword,
            assigned_section: assignedSection,
          },
        }
      );

      if (fnError || fnData?.error) {
        const detailedMsg = await extractFunctionError(fnError, fnData);
        showToast(`Create login error: ${detailedMsg}`);
        throw new Error(detailedMsg);
      }

      const createdRecord = {
        id: fnData?.id || adm.id || `sec-adm-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        role: 'section_admin',
        assigned_cities: ['all'],
        assigned_sections: [assignedSection],
        assigned_section: assignedSection,
        active: true,
      };

      setAdmins((prev) => {
        const idx = prev.findIndex(
          (item) => (item.email || '').toLowerCase() === cleanEmail
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], ...createdRecord };
          return copy;
        }
        return [...prev, createdRecord];
      });

      showToast(`Created Section Admin ${cleanName} with login for ${assignedSection}.`);
      return;
    }

    const record = {
      id: adm.id || `sec-adm-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role: 'section_admin',
      assigned_cities: ['all'],
      assigned_sections: [assignedSection],
      assigned_section: assignedSection,
      active: true,
    };

    setAdmins((prev) => {
      const idx = prev.findIndex(
        (item) => (item.email || '').toLowerCase() === cleanEmail
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...record };
        return copy;
      }
      return [...prev, record];
    });

    if (isSupabaseConfigured && supabase) {
      const { data: existingRow } = await supabase
        .from('profiles')
        .select('id')
        .ilike('email', cleanEmail)
        .maybeSingle();

      const profileId = existingRow?.id || record.id;

      const { error } = await supabase.from('profiles').upsert(
        {
          id: profileId,
          email: cleanEmail,
          full_name: cleanName,
          role: 'section_admin',
          assigned_section: assignedSection,
          active: true,
        },
        { onConflict: 'id' }
      );

      if (error) {
        showToast(`Profile save warning: ${error.message}`);
        throw new Error(error.message);
      }
    }

    showToast(`Saved Section Admin ${cleanName} (${assignedSection}).`);
  };

  const handleRemoveSectionAdmin = async (adminToRemove) => {
    if (currentAdmin?.role !== 'super_admin') return;
    if (!adminToRemove || adminToRemove.role === 'super_admin') {
      showToast('Super Admin cannot be removed.');
      return;
    }

    const targetEmail = (adminToRemove.email || '').trim().toLowerCase();

    setAdmins((prev) =>
      prev.filter(
        (a) =>
          a.role === 'super_admin' ||
          (a.id !== adminToRemove.id && (a.email || '').toLowerCase() !== targetEmail)
      )
    );

    if (isSupabaseConfigured && supabase) {
      let query = supabase.from('profiles').delete().eq('role', 'section_admin');

      if (targetEmail) {
        query = query.ilike('email', targetEmail);
      } else {
        query = query.eq('id', adminToRemove.id);
      }

      const { error } = await query;
      if (error) {
        showToast(`Remove warning: ${error.message}`);
        return;
      }
    }

    showToast(`Removed Section Admin ${adminToRemove.name || targetEmail}.`);
  };

  const isChowdepalle = (currentCity?.id || selectedCityId) === 'chowdepalle';
  const activeHeroPhoto =
    currentCity?.hero_photo || (isChowdepalle ? CHOWDEPALLE_HERO_PHOTO : '');
  const activeAbout = {
    heading:
      lang === 'te'
        ? currentCity?.about_heading_te ||
          (isChowdepalle
            ? CHOWDEPALLE_ABOUT.te.heading
            : `${getCityDisplayName(currentCity, 'te')} గురించి`)
        : currentCity?.about_heading_en ||
          (isChowdepalle
            ? CHOWDEPALLE_ABOUT.en.heading
            : `About ${getCityDisplayName(currentCity, 'en')}`),
    summary:
      lang === 'te'
        ? currentCity?.about_te ||
          (isChowdepalle
            ? CHOWDEPALLE_ABOUT.te.summary
            : `${getCityDisplayName(currentCity, 'te')} స్థానిక సమాచారం మరియు అప్‌డేట్స్.`)
        : currentCity?.about_en ||
          (isChowdepalle
            ? CHOWDEPALLE_ABOUT.en.summary
            : `Local updates, leaders, news, and community info for ${getCityDisplayName(currentCity, 'en')}.`),
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#ffffff',
        color: '#0f172a',
      }}
    >
      <Navbar
        cities={cities}
        selectedCityId={currentCity?.id || 'chowdepalle'}
        onSelectCity={handleSelectCity}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        currentAdmin={currentAdmin}
        sections={sections}
        lang={lang}
        onChangeLang={handleChangeLang}
        getCityDisplayName={(city) => getCityDisplayName(city, lang)}
        getSectionDisplayName={(sec) => getSectionDisplayName(sec, lang)}
      />

      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            right: '1.25rem',
            zIndex: 80,
            background: '#ffffff',
            border: '1px solid #ea580c',
            color: '#0f172a',
            padding: '0.75rem 1.1rem',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '0.88rem',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
          }}
        >
          {toast}
        </div>
      )}

      <main className="container">
        {activeTab === 'admin' ? (
          <AdminDashboard
            currentAdmin={currentAdmin}
            admins={admins}
            cities={cities}
            selectedCityId={currentCity?.id || selectedCityId}
            sections={sections}
            posts={posts}
            pendingAdminChanges={pendingAdminChanges}
            wishRequests={wishRequests}
            comments={comments}
            lang={lang}
            defaultHeroPhoto={CHOWDEPALLE_HERO_PHOTO}
            defaultAboutEn={CHOWDEPALLE_ABOUT.en.summary}
            defaultAboutTe={CHOWDEPALLE_ABOUT.te.summary}
            getCityDisplayName={(city) => getCityDisplayName(city, lang)}
            getSectionDisplayName={(sec) => getSectionDisplayName(sec, lang)}
            onLogin={setCurrentAdmin}
            onLogout={handleLogout}
            onProposeOrSavePost={handleProposeOrSavePost}
            onDeletePost={handleDeletePost}
            onToggleArchive={handleToggleArchive}
            onAddSection={handleAddSection}
            onUpdateSection={handleUpdateSection}
            onDeleteSection={handleDeleteSection}
            onApproveAdminChange={handleApproveAdminChange}
            onRejectAdminChange={handleRejectAdminChange}
            onApproveWishRequest={handleApproveWishRequest}
            onRejectWishRequest={handleRejectWishRequest}
            onApproveComment={handleApproveComment}
            onRejectComment={handleRejectComment}
            onAddCity={handleAddCity}
            onUpdateCity={handleUpdateCity}
            onSaveAdmin={handleSaveAdmin}
            onRemoveSectionAdmin={handleRemoveSectionAdmin}
            onOpenLightbox={(photos, index) => {
              setLightboxPhotos(photos);
              setLightboxIndex(index);
            }}
          />
        ) : (
          <PublicSections
            activeTab={activeTab}
            onNavigate={handleSelectTab}
            city={currentCity}
            sections={sections}
            posts={publicCityPosts}
            comments={comments}
            lang={lang}
            heroPhoto={activeHeroPhoto}
            aboutChowdepalle={activeAbout}
            getCityDisplayName={(c) => getCityDisplayName(c, lang)}
            getStateDisplayName={(st) => getStateDisplayName(st, lang)}
            getSectionDisplayName={(sec) => getSectionDisplayName(sec, lang)}
            onAddComment={handleAddComment}
            onSubmitWishRequest={handleSubmitWishRequest}
            onOpenLightbox={(photos, index) => {
              setLightboxPhotos(photos);
              setLightboxIndex(index);
            }}
          />
        )}
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--border-color)',
          padding: '1.75rem 1.25rem',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          fontSize: '0.85rem',
          backgroundColor: '#ffffff',
        }}
      >
        <strong>ManaCity</strong> • {getCityDisplayName(currentCity, lang)},{' '}
        {getStateDisplayName(currentCity?.state, lang)} •{' '}
        <em>"{currentCity?.tagline}"</em>
      </footer>

      <LightboxModal
        photos={lightboxPhotos}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxPhotos([])}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
