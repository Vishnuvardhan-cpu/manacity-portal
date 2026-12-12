import { supabase, isSupabaseConfigured } from './supabaseClient';

const SECTION_TABLES = {
  leaders: 'leaders',
  wishes: 'posts_wishes',
  news: 'posts_news',
  market_rates: 'posts_market_rates',
  cinema: 'posts_cinema',
  businesses: 'posts_businesses',
  promotions: 'posts_promotions',
  notices: 'posts_notices',
  home: 'posts_home',
};

const UI_ONLY_FIELDS = new Set([
  'expiryOption',
  'customExpiry',
  'isNew',
  'featured',
  'sponsored',
  'type',
  'unit',
  'updated_date',
]);

const SHARED_COLUMNS = [
  'id',
  'city_id',
  'title',
  'description',
  'photo',
  'photos',
  'status',
  'expires_at',
  'created_at',
];

const TABLE_COLUMNS = {
  leaders: new Set([...SHARED_COLUMNS, 'name', 'role', 'party', 'category']),
  posts_wishes: new Set([...SHARED_COLUMNS, 'category', 'sender_name', 'contact']),
  posts_news: new Set([...SHARED_COLUMNS, 'category']),
  posts_market_rates: new Set([...SHARED_COLUMNS, 'vegetable_name', 'today_price', 'price', 'trend']),
  posts_cinema: new Set([...SHARED_COLUMNS, 'movie_name', 'timings', 'poster']),
  posts_businesses: new Set([...SHARED_COLUMNS, 'name', 'category', 'phone']),
  posts_promotions: new Set([...SHARED_COLUMNS, 'image']),
  posts_notices: new Set(SHARED_COLUMNS),
  posts_home: new Set([...SHARED_COLUMNS, 'category']),
};

export function computeExpiryDate(expiryOption, customExpiry = '') {
  if (!expiryOption || expiryOption === 'never') return null;
  if (expiryOption === 'custom') {
    return customExpiry ? new Date(customExpiry).toISOString() : null;
  }
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  if (expiryOption === '24_hours') return new Date(now + dayMs).toISOString();
  if (expiryOption === '3_days') return new Date(now + 3 * dayMs).toISOString();
  if (expiryOption === '1_week') return new Date(now + 7 * dayMs).toISOString();
  if (expiryOption === '1_month') return new Date(now + 30 * dayMs).toISOString();
  return null;
}

export async function uploadPhotos(files = [], folder = 'general') {
  if (!Array.isArray(files) || files.length === 0) return [];
  if (!isSupabaseConfigured || !supabase) {
    return Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.readAsDataURL(file);
          })
      )
    );
  }

  const urls = [];
  for (const file of files) {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('media').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) {
      throw new Error(`Photo upload failed: ${error.message}`);
    }
    const { data } = supabase.storage.from('media').getPublicUrl(path);
    if (data?.publicUrl) urls.push(data.publicUrl);
  }
  return urls;
}

export async function fetchAllSupabaseData(fallback) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      cities: fallback.cities,
      posts: fallback.posts,
      pendingAdminChanges: fallback.pendingAdminChanges,
      wishRequests: fallback.wishRequests,
      comments: fallback.comments,
      profiles: [],
    };
  }

  const sectionEntries = Object.entries(SECTION_TABLES);

  const [
    citiesRes,
    pendingRes,
    wishReqRes,
    commentsRes,
    profilesRes,
    ...sectionResults
  ] = await Promise.all([
    supabase.from('cities').select('*'),
    supabase
      .from('pending_admin_changes')
      .select('*')
      .or('status.eq.pending,status.is.null')
      .order('created_at', { ascending: false }),
    supabase.from('wish_requests').select('*').order('created_at', { ascending: false }),
    supabase.from('comments').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('*'),
    ...sectionEntries.map(([, tableName]) =>
      supabase.from(tableName).select('*')
    ),
  ]);

  const posts = { ...(fallback.posts || {}) };
  sectionEntries.forEach(([secKey], idx) => {
    const res = sectionResults[idx];
    if (res && !res.error && Array.isArray(res.data)) {
      posts[secKey] = res.data;
    }
  });

  return {
    cities:
      !citiesRes.error && Array.isArray(citiesRes.data) && citiesRes.data.length > 0
        ? citiesRes.data
        : fallback.cities,
    posts,
    pendingAdminChanges:
      !pendingRes.error && Array.isArray(pendingRes.data) ? pendingRes.data : [],
    wishRequests:
      !wishReqRes.error && Array.isArray(wishReqRes.data)
        ? wishReqRes.data.filter(
            (w) =>
              !w.status ||
              w.status === 'pending' ||
              w.status === 'pending_payment_verification'
          )
        : [],
    comments:
      !commentsRes.error && Array.isArray(commentsRes.data) ? commentsRes.data : [],
    profiles:
      !profilesRes.error && Array.isArray(profilesRes.data) ? profilesRes.data : [],
  };
}

export async function upsertSectionPostToDb(section, item) {
  const tableName = SECTION_TABLES[section] || section;
  if (!isSupabaseConfigured || !supabase || !tableName) return;

  const allowedSet = TABLE_COLUMNS[tableName];
  const cleanPayload = {};

  Object.entries(item || {}).forEach(([key, value]) => {
    if (UI_ONLY_FIELDS.has(key)) return;
    if (!allowedSet || allowedSet.has(key)) {
      cleanPayload[key] = value;
    }
  });

  if (!cleanPayload.city_id) {
    cleanPayload.city_id = 'chowdepalle';
  }

  const { error } = await supabase
    .from(tableName)
    .upsert(cleanPayload, { onConflict: 'id' });

  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteSectionPostFromDb(section, id) {
  const tableName = SECTION_TABLES[section] || section;
  if (!isSupabaseConfigured || !supabase || !tableName) return;

  const { error } = await supabase.from(tableName).delete().eq('id', id);
  if (error) {
    throw new Error(error.message);
  }
}

export async function insertPendingAdminChangeToDb(changeObj) {
  if (!isSupabaseConfigured || !supabase) return;
  const cleanChange = {
    id: changeObj.id,
    section: changeObj.section,
    action: changeObj.action,
    city_id: changeObj.city_id || 'chowdepalle',
    submitted_by_name: changeObj.submitted_by_name || 'Section Admin',
    submitted_by_role: changeObj.submitted_by_role || 'section_admin',
    payload: changeObj.payload || {},
    status: changeObj.status || 'pending',
    created_at: changeObj.created_at || new Date().toISOString(),
  };
  const { error } = await supabase.from('pending_admin_changes').insert(cleanChange);
  if (error) throw new Error(error.message);
}

export async function resolvePendingAdminChangeInDb(id, status) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('pending_admin_changes')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function insertWishRequestToDb(wishObj) {
  if (!isSupabaseConfigured || !supabase) return;
  const { photo: _ignoredPhoto, ...cleanWish } = wishObj || {};
  const { error } = await supabase.from('wish_requests').insert(cleanWish);
  if (error) throw new Error(error.message);
}

export async function resolveWishRequestInDb(id, status) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('wish_requests')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function insertCommentToDb(commentObj) {
  if (!isSupabaseConfigured || !supabase) return;
  const cleanComment = {
    id: commentObj.id,
    post_id: commentObj.post_id || '',
    section: commentObj.section || 'news',
    city_id: (commentObj.city_id || 'chowdepalle').toLowerCase(),
    author_name: commentObj.author_name,
    message: commentObj.message,
    status: 'pending',
    created_at: commentObj.created_at || new Date().toISOString(),
  };
  const { error } = await supabase.from('comments').insert(cleanComment);
  if (error) throw new Error(error.message);
}

export async function updateCommentStatusInDb(id, status) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('comments')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function insertCityToDb(city) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('cities').upsert(city, { onConflict: 'id' });
  if (error) throw new Error(error.message);
}

export async function updateCityInDb(cityId, updates) {
  if (!isSupabaseConfigured || !supabase || !cityId) return;
  const { error } = await supabase
    .from('cities')
    .update(updates)
    .eq('id', cityId);
  if (error) throw new Error(error.message);
}
