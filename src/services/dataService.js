import { supabase, isSupabaseConfigured } from './supabaseClient';

const SECTION_TABLES = {
  leaders: 'leaders',
  wishes: 'wishes',
  news: 'news',
  market_rates: 'market_rates',
  cinema: 'cinema',
  businesses: 'businesses',
  promotions: 'promotions',
  notices: 'notices',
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

const TABLE_COLUMNS = {
  leaders: new Set([
    'id',
    'city_id',
    'name',
    'title',
    'role',
    'party',
    'category',
    'description',
    'photo',
    'photos',
    'status',
    'expires_at',
    'created_at',
  ]),
  wishes: new Set([
    'id',
    'city_id',
    'category',
    'title',
    'description',
    'sender_name',
    'contact',
    'photos',
    'status',
    'expires_at',
    'created_at',
  ]),
  news: new Set([
    'id',
    'city_id',
    'category',
    'title',
    'description',
    'photo',
    'photos',
    'status',
    'expires_at',
    'created_at',
  ]),
  market_rates: new Set([
    'id',
    'city_id',
    'vegetable_name',
    'title',
    'today_price',
    'price',
    'trend',
    'status',
    'expires_at',
    'created_at',
  ]),
  cinema: new Set([
    'id',
    'city_id',
    'movie_name',
    'title',
    'description',
    'timings',
    'poster',
    'status',
    'expires_at',
    'created_at',
  ]),
  businesses: new Set([
    'id',
    'city_id',
    'name',
    'title',
    'category',
    'description',
    'phone',
    'photos',
    'status',
    'expires_at',
    'created_at',
  ]),
  promotions: new Set([
    'id',
    'city_id',
    'title',
    'description',
    'image',
    'status',
    'expires_at',
    'created_at',
  ]),
  notices: new Set([
    'id',
    'city_id',
    'title',
    'description',
    'status',
    'expires_at',
    'created_at',
  ]),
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

  const [
    citiesRes,
    pendingRes,
    wishReqRes,
    commentsRes,
    profilesRes,
    ...sectionResults
  ] = await Promise.all([
    supabase.from('cities').select('*'),
    supabase.from('pending_admin_changes').select('*').or('status.eq.pending,status.is.null').order('created_at', { ascending: false }),
    supabase.from('wish_requests').select('*').order('created_at', { ascending: false }),
    supabase.from('comments').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('*'),
    ...Object.entries(SECTION_TABLES).map(([, tableName]) =>
      supabase.from(tableName).select('*').order('created_at', { ascending: false })
    ),
  ]);

  const posts = { ...(fallback.posts || {}) };
  Object.keys(SECTION_TABLES).forEach((secKey, idx) => {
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
      !pendingRes.error && Array.isArray(pendingRes.data)
        ? pendingRes.data
        : fallback.pendingAdminChanges,
    wishRequests:
      !wishReqRes.error && Array.isArray(wishReqRes.data)
        ? wishReqRes.data
        : fallback.wishRequests,
    comments:
      !commentsRes.error && Array.isArray(commentsRes.data)
        ? commentsRes.data
        : fallback.comments,
    profiles: !profilesRes.error && Array.isArray(profilesRes.data) ? profilesRes.data : [],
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
  const { error } = await supabase.from('pending_admin_changes').insert(changeObj);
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
  const { error } = await supabase.from('wish_requests').insert(wishObj);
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

export async function insertCommentToDb(cmtObj) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('comments').insert(cmtObj);
  if (error) throw new Error(error.message);
}

export async function updateCommentStatusInDb(id, status) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('comments').update({ status }).eq('id', id);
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
