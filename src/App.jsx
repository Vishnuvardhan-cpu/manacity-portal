import React, { useState, useEffect, useMemo, useCallback, Suspense, lazy } from 'react';
import Navbar from './components/Navbar';
import PublicSections from './pages/PublicSections';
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
import { notifySuperAdminWhatsApp } from './services/whatsappNotify';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';

const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const LightboxModal = lazy(() => import('./components/LightboxModal'));

export const CHOWDEPALLE_HERO_PHOTO =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=75';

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

export const WISHING_COSTS = [
  {
    id: 'basic_wish',
    titleEn: 'Text Wish Card',
    titleTe: 'సాధారణ శుభాకాంక్ష కార్డ్',
    price: '₹49',
    descEn: 'Birthday, wedding, or festival greeting message',
    descTe: 'పుట్టినరోజు, పెళ్లి లేదా పండుగ శుభాకాంక్ష సందేశం',
  },
  {
    id: 'photo_wish',
    titleEn: 'Photo Wish Card',
    titleTe: 'ఫోటో శుభాకాంక్ష కార్డ్',
    price: '₹99',
    descEn: 'Greeting with photos in the Wishes section',
    descTe: 'శుభాకాంక్షల విభాగంలో ఫోటోలతో కూడిన కార్డ్',
  },
  {
    id: 'spotlight_wish',
    titleEn: 'Featured Spotlight Wish',
    titleTe: 'ప్రత్యేక హైలైట్ శుభాకాంక్ష',
    price: '₹199',
    descEn: 'Priority highlight for special occasions',
    descTe: 'ప్రత్యేక సందర్భాలకు ప్రాధాన్యత ప్రదర్శన',
  },
];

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

function normalizePhotosList(rawPhotos, fallbackPhoto = '') {
  let list = [];
  if (Array.isArray(rawPhotos)) {
    list = rawPhotos;
  } else if (typeof rawPhotos === 'string' && rawPhotos.trim()) {
    const trimmed = rawPhotos.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = [trimmed];
      }
    } else {
      list = [trimmed];
    }
  }
  const cleaned = list
    .map((p) => (typeof p === 'string' ? p.trim() : p?.url || p?.src || ''))
    .filter(Boolean);
  if (cleaned.length === 0 && typeof fallbackPhoto === 'string' && fallbackPhoto.trim()) {
    cleaned.push(fallbackPhoto.trim());
  }
  return cleaned;
}

function normalizePostItem(item) {
  if (!item || typeof item !== 'object') return item;
  const normalizedPhotos = normalizePhotosList(
    item.photos,
    item.photo || item.image || item.poster || ''
  );
  return {
    ...item,
    city_id: (item.city_id || 'chowdepalle').trim().toLowerCase(),
    photos: normalizedPhotos,
    photo: item.photo || normalizedPhotos[0] || '',
  };
}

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
    tab: rawTab === 'admin' ? 'home' : rawTab || 'home',
    lang: rawLang === 'te' ? 'te' : 'en',
  };
}

export function getCityDisplayName(city, lang = 'en') {
  if (!city) return lang === 'te' ? TELUGU_CITY_NAMES.chowdepalle : 'Chowdepalle';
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
  return lang === 'te' ? TELUGU_STATE_NAMES[stateName] || stateName : stateName;
}

export function getSectionDisplayName(section, lang = 'en') {
  if (!section) return '';
  if (typeof section === 'string') {
    return lang === 'te' ? TELUGU_SECTION_LABELS[section] || section : section;
  }
  return lang === 'te'
    ? section.label_te || TELUGU_SECTION_LABELS[section.id] || section.label
    : section.label;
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
    assigned_sections: role === 'super_admin' ? ['all'] : section ? [section] : [],
    active: profile?.active ?? true,
  };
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

  // Automatic in-page notifications when a comment or section-admin post is submitted
  const [notifications, setNotifications] = useState([]);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  const [lightboxPhotos, setLightboxPhotos] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast('');
    }, 5000);
  }, []);

  const pushPageNotification = useCallback(
    ({ title, detail, cityId = 'chowdepalle', section = '', targetTab = 'admin' }) => {
      const entry = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        detail,
        cityId: String(cityId || 'chowdepalle').toLowerCase(),
        section,
        targetTab,
        read: false,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setNotifications((prev) => [entry, ...prev].slice(0, 30));
    },
    []
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const syncUrlQuery = useCallback((nextCityId, nextTab, nextLang, replace = false) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);

    if (nextCityId) {
      url.searchParams.set('city', nextCityId);
    } else {
      url.searchParams.delete('city');
    }

    if (nextTab && nextTab !== 'home' && nextTab !== 'admin') {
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
      const stateObj = { city: nextCityId, tab: nextTab, lang: nextLang };
      if (replace) {
        window.history.replaceState(stateObj, '', nextRelativeUrl);
      } else {
        window.history.pushState(stateObj, '', nextRelativeUrl);
      }
    }
  }, []);

  const handleSelectCity = useCallback(
    (newCityId) => {
      const cleanCity = (newCityId || 'chowdepalle').trim().toLowerCase();
      setSelectedCityId(cleanCity);
      syncUrlQuery(cleanCity, activeTab, lang, false);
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
    setCurrentAdmin(null);
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(() => {});
    }
  }, []);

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
        if (Array.isArray(remote.cities) && remote.cities.length > 0) {
          setCities(remote.cities);
        }
        const normalizedPosts = {};
        Object.entries(remote.posts || {}).forEach(([secKey, items]) => {
          normalizedPosts[secKey] = Array.isArray(items) ? items.map(normalizePostItem) : [];
        });
        setPosts(normalizedPosts);
        setPendingAdminChanges(remote.pendingAdminChanges || []);
        setWishRequests(
          (remote.wishRequests || []).map((w) => ({
            ...w,
            photos: normalizePhotosList(w.photos, w.photo),
          }))
        );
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
            setSections(
              [data[0], leadersSec, ...data.slice(1)].map((item, idx) => ({
                ...item,
                sort_order: idx + 1,
              }))
            );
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

  // Supabase Realtime listeners for comments and section-admin submissions
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel('manacity-realtime-submissions')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'comments' },
        (payload) => {
          const newRow = payload?.new;
          if (!newRow?.id) return;

          setComments((prev) => {
            if (prev.some((c) => String(c.id) === String(newRow.id))) return prev;
            return [newRow, ...prev];
          });

          if (newRow.status === 'pending' || !newRow.status) {
            const targetSec = newRow.section || 'news';
            const targetCity = (newRow.city_id || 'chowdepalle').toLowerCase();
            pushPageNotification({
              title: `New Comment Pending Approval (${targetSec})`,
              detail: `${newRow.author_name || 'Visitor'}: "${newRow.message || ''}" (${targetCity})`,
              cityId: targetCity,
              section: targetSec,
              targetTab: 'admin',
            });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'comments' },
        (payload) => {
          const updatedRow = payload?.new;
          if (!updatedRow?.id) return;

          setComments((prev) => {
            const exists = prev.some((c) => String(c.id) === String(updatedRow.id));
            if (!exists) return [updatedRow, ...prev];
            return prev.map((c) =>
              String(c.id) === String(updatedRow.id) ? { ...c, ...updatedRow } : c
            );
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'comments' },
        (payload) => {
          const deletedId = payload?.old?.id;
          if (!deletedId) return;
          setComments((prev) => prev.filter((c) => String(c.id) !== String(deletedId)));
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'pending_admin_changes' },
        (payload) => {
          const newChg = payload?.new;
          if (!newChg?.id) return;

          setPendingAdminChanges((prev) => {
            if (prev.some((c) => String(c.id) === String(newChg.id))) return prev;
            return [newChg, ...prev];
          });

          const targetSec = newChg.section || 'leaders';
          const targetCity = (newChg.city_id || newChg.payload?.city_id || 'chowdepalle').toLowerCase();
          const submitter = newChg.submitted_by_name || 'Section Admin';
          const itemLabel =
            newChg.payload?.title ||
            newChg.payload?.name ||
            newChg.payload?.vegetable_name ||
            newChg.payload?.movie_name ||
            targetSec;

          pushPageNotification({
            title: `New Section Admin ${(newChg.action || 'update').toUpperCase()} (${targetSec})`,
            detail: `${submitter} submitted "${itemLabel}" in ${targetCity}.`,
            cityId: targetCity,
            section: targetSec,
            targetTab: 'admin',
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'pending_admin_changes' },
        (payload) => {
          const deletedId = payload?.old?.id;
          if (!deletedId) return;
          setPendingAdminChanges((prev) => prev.filter((c) => String(c.id) !== String(deletedId)));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel).catch(() => {});
    };
  }, [pushPageNotification]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!active) return;
      if (event !== 'SIGNED_IN' || !session?.user) {
        if (event === 'SIGNED_OUT') setCurrentAdmin(null);
        return;
      }

      const authEmail = (session.user.email || '').trim().toLowerCase();
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .or(`id.eq.${session.user.id},email.ilike.${authEmail}`)
        .maybeSingle();

      if (!active) return;

      if (error || !profile || profile.active === false) {
        await supabase.auth.signOut().catch(() => {});
        setCurrentAdmin(null);
        showToast('Administrator account is unavailable or disabled.');
        return;
      }

      if (profile.role !== 'super_admin' && profile.role !== 'section_admin') {
        await supabase.auth.signOut().catch(() => {});
        setCurrentAdmin(null);
        showToast('Account does not have admin permissions.');
        return;
      }

      setCurrentAdmin(mapProfileToAdmin(profile, session.user.email, session.user.id));
    });

    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [showToast]);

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
              const archivedItem = normalizePostItem({ ...item, status: 'archived' });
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
    const timer = setInterval(checkExpirations, 60000);
    return () => clearInterval(timer);
  }, []);

  const currentCity = useMemo(
    () =>
      cities.find((c) => c.id === selectedCityId) ||
      cities.find((c) => c.id === 'chowdepalle') ||
      cities[0],
    [cities, selectedCityId]
  );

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

  const publicCityPosts = useMemo(() => {
    const now = Date.now();
    const activeCityId = (currentCity?.id || selectedCityId || 'chowdepalle').toLowerCase();

    const filterForCity = (arr) =>
      (arr || [])
        .map(normalizePostItem)
        .filter(
          (item) =>
            (item.city_id || 'chowdepalle').toLowerCase() === activeCityId &&
            (!item.status || item.status === 'published') &&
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
    if (activeTab === 'admin') {
      handleSelectTab('home');
    }
  };

  const applyPostDirectly = async (section, item) => {
    const normalized = normalizePostItem(item);
    setPosts((prev) => {
      const list = prev[section] || [];
      const exists = list.some((p) => p.id === normalized.id);
      return {
        ...prev,
        [section]: exists
          ? list.map((p) => (p.id === normalized.id ? normalized : p))
          : [normalized, ...list],
      };
    });
    try {
      await upsertSectionPostToDb(section, normalized);
    } catch (err) {
      showToast(`DB save error (${section}): ${err.message}`);
      throw err;
    }
  };

  const handleProposeOrSavePost = async (section, item, action = 'update') => {
    const targetCityId = (
      item?.city_id ||
      currentCity?.id ||
      selectedCityId ||
      'chowdepalle'
    ).toLowerCase();
    const itemWithCity = normalizePostItem({ ...item, city_id: targetCityId });

    if (currentAdmin?.role === 'super_admin') {
      await applyPostDirectly(section, itemWithCity);
      showToast(`Published to ${targetCityId}.`);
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

      const label =
        itemWithCity.title ||
        itemWithCity.name ||
        itemWithCity.vegetable_name ||
        itemWithCity.movie_name ||
        section;

      pushPageNotification({
        title: `New Section Admin ${action.toUpperCase()} (${section})`,
        detail: `${changeObj.submitted_by_name} submitted "${label}" in ${targetCityId}.`,
        cityId: targetCityId,
        section,
        targetTab: 'admin',
      });

      try {
        await insertPendingAdminChangeToDb(changeObj);
        notifySuperAdminWhatsApp({
          requestType: `Section Admin ${action.toUpperCase()}`,
          cityId: targetCityId,
          section,
          submittedBy: changeObj.submitted_by_name,
          summary: `${label} (${section})`,
          referenceId: changeObj.id,
        }).catch(() => {});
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
    const resolvedCityId = (
      chg.city_id ||
      rawPayload.city_id ||
      currentCity?.id ||
      selectedCityId ||
      'chowdepalle'
    ).toLowerCase();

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

        const publishedItem = normalizePostItem({
          ...rawPayload,
          id: resolvedId,
          city_id: resolvedCityId,
          name: normalizedTitle || rawPayload.name || '',
          title: normalizedTitle || rawPayload.title || '',
          status: 'published',
          created_at: rawPayload.created_at || chg.created_at || new Date().toISOString(),
        });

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
      const targetCityId = (
        targetPost?.city_id ||
        currentCity?.id ||
        selectedCityId ||
        'chowdepalle'
      ).toLowerCase();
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

      pushPageNotification({
        title: `New Section Admin DELETE (${section})`,
        detail: `${changeObj.submitted_by_name} requested delete for "${changeObj.payload.title}" in ${targetCityId}.`,
        cityId: targetCityId,
        section,
        targetTab: 'admin',
      });

      try {
        await insertPendingAdminChangeToDb(changeObj);
        notifySuperAdminWhatsApp({
          requestType: 'Section Admin DELETE',
          cityId: targetCityId,
          section,
          submittedBy: changeObj.submitted_by_name,
          summary: changeObj.payload.title,
          referenceId: changeObj.id,
        }).catch(() => {});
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

    setPosts((prev) => ({ ...prev, [cleanId]: prev[cleanId] || [] }));

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('sections').upsert(sectionRecord, { onConflict: 'id' });
      if (error) showToast(`Section DB warning: ${error.message}`);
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
      const { error } = await supabase.from('sections').upsert(updatedRecord, { onConflict: 'id' });
      if (error) showToast(`Section update warning: ${error.message}`);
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
      if (error) showToast(`Section delete warning: ${error.message}`);
    }

    showToast(`Deleted section "${secId}".`);
  };

  const handleSubmitWishRequest = async (req) => {
    const normalizedPhotos = normalizePhotosList(req.photos, req.photo);
    const { photo: _ignoredPhoto, ...restReq } = req || {};
    const targetCity = (req.city_id || currentCity?.id || selectedCityId || 'chowdepalle').toLowerCase();
    const wishObj = {
      ...restReq,
      city_id: targetCity,
      id: `wishreq-${Date.now()}`,
      photos: normalizedPhotos,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setWishRequests((prev) => [wishObj, ...prev]);
    await insertWishRequestToDb(wishObj);
    notifySuperAdminWhatsApp({
      requestType: 'Wish & Payment Approval',
      cityId: targetCity,
      section: 'wishes',
      submittedBy: wishObj.sender_name || 'Visitor',
      summary: `${wishObj.title || 'Wish'} (${wishObj.category || 'Wish'})`,
      referenceId: wishObj.id,
    }).catch(() => {});
    showToast(
      'Successfully submitted! You will get a response in a few minutes once verified.'
    );
  };

  const handleApproveWishRequest = async (req) => {
    if (currentAdmin?.role !== 'super_admin' || !req) return;
    const targetCityId = (
      req.city_id ||
      currentCity?.id ||
      selectedCityId ||
      'chowdepalle'
    ).toLowerCase();

    const wishPhotos = normalizePhotosList(req.photos, req.photo);

    const newWish = normalizePostItem({
      id: `w-${Date.now()}`,
      city_id: targetCityId,
      category: req.category || 'Congratulation',
      title: req.title,
      description: req.description,
      sender_name: req.sender_name,
      contact: req.contact,
      photo: wishPhotos[0] || '',
      photos: wishPhotos,
      status: 'published',
      expires_at: computeExpiryDate('1_week'),
      created_at: new Date().toISOString(),
    });

    try {
      await applyPostDirectly('wishes', newWish);
      setWishRequests((prev) => prev.filter((r) => r.id !== req.id));
      await resolveWishRequestInDb(req.id, 'approved');
      showToast(`Wish approved & published to ${targetCityId}!`);
    } catch (err) {
      showToast(`Approve wish error: ${err.message}`);
    }
  };

  const handleRejectWishRequest = async (id) => {
    if (currentAdmin?.role !== 'super_admin') return;
    setWishRequests((prev) => prev.filter((r) => r.id !== id));
    try {
      await resolveWishRequestInDb(id, 'rejected');
      showToast('Wish request rejected.');
    } catch (err) {
      showToast(`Reject wish error: ${err.message}`);
    }
  };

  const handleAddComment = (newCmt) => {
    const cleanName = (newCmt.author_name || '').trim();
    const cleanMsg = (newCmt.message || '').trim();
    if (!cleanName || !cleanMsg) return;

    const targetCity = (
      newCmt.city_id ||
      currentCity?.id ||
      selectedCityId ||
      'chowdepalle'
    ).toLowerCase();
    const targetSection = newCmt.section || 'news';
    const postKey = newCmt.post_id ? String(newCmt.post_id) : '';

    const cmtObj = {
      ...newCmt,
      post_id: postKey,
      section: targetSection,
      author_name: cleanName,
      message: cleanMsg,
      city_id: targetCity,
      id: `cmt-${Date.now()}`,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    setComments((prev) => [cmtObj, ...prev]);

    pushPageNotification({
      title: `New Comment Pending Approval (${targetSection})`,
      detail: `${cleanName}: "${cleanMsg}" (${targetCity})`,
      cityId: targetCity,
      section: targetSection,
      targetTab: 'admin',
    });

    insertCommentToDb(cmtObj).catch(console.error);
    notifySuperAdminWhatsApp({
      requestType: 'Comment Approval',
      cityId: targetCity,
      section: targetSection,
      submittedBy: cleanName,
      summary: `${cleanName}: "${cleanMsg}"`,
      referenceId: cmtObj.id,
    }).catch(() => {});
    showToast('Comment submitted for approval.');
  };

  const handleApproveComment = (id) => {
    if (currentAdmin?.role !== 'super_admin') return;
    setComments((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'approved' } : c)));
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
    setCities((prev) => prev.map((c) => (c.id === cityId ? { ...c, ...updates } : c)));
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
        const msg = fnData?.error || fnError?.message || 'Failed to create Section Admin';
        showToast(`Create login error: ${msg}`);
        throw new Error(msg);
      }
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
      const idx = prev.findIndex((item) => (item.email || '').toLowerCase() === cleanEmail);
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

      const { error } = await supabase.from('profiles').upsert(
        {
          id: existingRow?.id || record.id,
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
      const query = targetEmail
        ? supabase.from('profiles').delete().eq('role', 'section_admin').ilike('email', targetEmail)
        : supabase.from('profiles').delete().eq('role', 'section_admin').eq('id', adminToRemove.id);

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

      <div
        style={{
          position: 'fixed',
          bottom: '1.25rem',
          left: '1.25rem',
          zIndex: 85,
        }}
      >
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setNotifDrawerOpen((o) => !o)}
          style={{
            boxShadow: '0 6px 18px rgba(15, 23, 42, 0.12)',
            backgroundColor: '#ffffff',
          }}
        >
          Alerts ({unreadCount})
        </button>

        {notifDrawerOpen && (
          <div
            style={{
              marginTop: '0.5rem',
              width: '320px',
              maxHeight: '320px',
              overflowY: 'auto',
              background: '#ffffff',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '0.75rem',
              boxShadow: '0 10px 28px rgba(15, 23, 42, 0.16)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.5rem',
              }}
            >
              <strong style={{ fontSize: '0.88rem' }}>Submission Alerts</strong>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                }
              >
                Mark read
              </button>
            </div>

            {notifications.length === 0 ? (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                New comments and section-admin post submissions appear here automatically.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      setNotifications((prev) =>
                        prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
                      );
                      handleSelectTab(n.targetTab || 'admin');
                      setNotifDrawerOpen(false);
                    }}
                    style={{
                      padding: '0.55rem 0.65rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      backgroundColor: n.read ? '#f8fafc' : '#fff7ed',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>{n.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {n.detail}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.2rem' }}>
                      {n.createdAt} • Click to open Admin
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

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
          <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>}>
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
          </Suspense>
        ) : (
          <PublicSections
            activeTab={activeTab}
            onNavigate={handleSelectTab}
            city={currentCity}
            sections={sections}
            posts={publicCityPosts}
            comments={comments}
            wishingCosts={WISHING_COSTS}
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

      {lightboxPhotos.length > 0 && (
        <Suspense fallback={null}>
          <LightboxModal
            photos={lightboxPhotos}
            currentIndex={lightboxIndex}
            onClose={() => setLightboxPhotos([])}
            onNavigate={setLightboxIndex}
          />
        </Suspense>
      )}
    </div>
  );
}
