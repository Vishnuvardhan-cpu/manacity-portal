import { supabase, isSupabaseConfigured } from './supabaseClient';
import { optimizeImage } from './imageOptimizer';

const STORAGE_BUCKET = 'manacity-media';

export const SECTION_TABLE_MAP = {
  home: 'posts_home',
  wishes: 'posts_wishes',
  news: 'posts_news',
  market_rates: 'posts_market_rates',
  cinema: 'posts_cinema',
  businesses: 'posts_businesses',
  promotions: 'posts_promotions',
  notices: 'posts_notices',
};

export function computeExpiryDate(option, customDate = '') {
  const now = new Date();
  if (option === 'never') return null;
  if (option === '1_day') {
    now.setDate(now.getDate() + 1);
    return now.toISOString();
  }
  if (option === '1_week') {
    now.setDate(now.getDate() + 7);
    return now.toISOString();
  }
  if (option === '1_month') {
    now.setMonth(now.getMonth() + 1);
    return now.toISOString();
  }
  if (option === 'custom' && customDate) {
    return new Date(customDate).toISOString();
  }
  return null;
}

export async function uploadPhotos(files, folder = 'uploads') {
  const urls = [];
  for (const rawFile of files) {
    const file = await optimizeImage(rawFile);

    if (isSupabaseConfigured && supabase) {
      const ext = file.name.split('.').pop() || 'jpg';
      const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (error) throw new Error(`Upload failed: ${error.message}`);

      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
      urls.push(data.publicUrl);
    } else {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      urls.push(dataUrl);
    }
  }
  return urls;
}

export function buildWhatsAppWishUrl({ adminPhone, cityName, category, title, description, senderName, contact }) {
  const cleanPhone = (adminPhone || '919876543210').replace(/\D/g, '');
  const text = [
    `*ManaCity Wish Request (${cityName})*`,
    `Category: ${category}`,
    `Title: ${title}`,
    `From: ${senderName}${contact ? ` (${contact})` : ''}`,
    `Message: ${description}`,
    `Payment Scanner Screenshot attached in form/chat for verification.`,
  ].join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

// Sanitize form fields before writing to a specific Supabase table
function sanitizeRowForTable(table, item) {
  const { expiryOption, customExpiry, isNew, ...clean } = item;
  if (table === 'posts_home') {
    return {
      id: clean.id,
      city_id: clean.city_id,
      category: clean.category || 'Welcome Highlight',
      title: clean.title,
      description: clean.description,
      status: clean.status || 'published',
      expires_at: clean.expires_at || null,
      created_at: clean.created_at || new Date().toISOString(),
    };
  }
  if (table === 'posts_wishes') {
    return {
      id: clean.id,
      city_id: clean.city_id,
      category: clean.category || 'Birthday',
      title: clean.title,
      description: clean.description,
      sender_name: clean.sender_name || 'ManaCity Desk',
      contact: clean.contact || '',
      photos: clean.photos || [],
      status: clean.status || 'published',
      expires_at: clean.expires_at || null,
      created_at: clean.created_at || new Date().toISOString(),
    };
  }
  if (table === 'posts_news') {
    return {
      id: clean.id,
      city_id: clean.city_id,
      category: clean.category || 'Local News',
      title: clean.title,
      description: clean.description,
      author: clean.author || 'ManaCity Desk',
      photo: clean.photo || '',
      status: clean.status || 'published',
      expires_at: clean.expires_at || null,
      created_at: clean.created_at || new Date().toISOString(),
    };
  }
  if (table === 'posts_market_rates') {
    return {
      id: clean.id,
      city_id: clean.city_id,
      vegetable_name: clean.vegetable_name,
      today_price: Number(clean.today_price || 0),
      previous_price: clean.previous_price != null ? Number(clean.previous_price) : null,
      unit: clean.unit || 'kg',
      updated_date: clean.updated_date || new Date().toISOString().slice(0, 10),
      status: clean.status || 'published',
      expires_at: clean.expires_at || null,
      created_at: clean.created_at || new Date().toISOString(),
    };
  }
  if (table === 'posts_cinema') {
    return {
      id: clean.id,
      city_id: clean.city_id,
      movie_name: clean.movie_name,
      theatre_name: clean.theatre_name,
      show_timings: clean.show_timings,
      show_date: clean.show_date || new Date().toISOString().slice(0, 10),
      poster: clean.poster || '',
      status: clean.status || 'published',
      expires_at: clean.expires_at || null,
      created_at: clean.created_at || new Date().toISOString(),
    };
  }
  if (table === 'posts_businesses') {
    return {
      id: clean.id,
      city_id: clean.city_id,
      name: clean.name || clean.title,
      category: clean.category || 'General',
      description: clean.description,
      address: clean.address || 'Palamaner',
      phone: clean.phone || '',
      whatsapp: clean.whatsapp || '',
      website: clean.website || '',
      featured: Boolean(clean.featured),
      photos: clean.photos || [],
      status: clean.status || 'published',
      expires_at: clean.expires_at || null,
      created_at: clean.created_at || new Date().toISOString(),
    };
  }
  if (table === 'posts_promotions') {
    return {
      id: clean.id,
      city_id: clean.city_id,
      title: clean.title,
      description: clean.description,
      contact: clean.contact || '',
      image: clean.image || '',
      sponsored: Boolean(clean.sponsored),
      status: clean.status || 'published',
      expires_at: clean.expires_at || null,
      created_at: clean.created_at || new Date().toISOString(),
    };
  }
  return {
    id: clean.id,
    city_id: clean.city_id,
    type: clean.type || 'Important Notice',
    title: clean.title,
    description: clean.description,
    event_date: clean.event_date || new Date().toISOString().slice(0, 10),
    location: clean.location || '',
    photo: clean.photo || '',
    status: clean.status || 'published',
    expires_at: clean.expires_at || null,
    created_at: clean.created_at || new Date().toISOString(),
  };
}

export async function fetchAllSupabaseData(fallback) {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data: citiesData, error: cityErr } = await supabase
    .from('cities')
    .select('*')
    .order('created_at', { ascending: true });

  if (cityErr) throw cityErr;

  const posts = {};
  for (const [sec, table] of Object.entries(SECTION_TABLE_MAP)) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    posts[sec] = data && data.length > 0 ? data : fallback.posts[sec];
  }

  const [pendingRes, wishRes, commentsRes, profilesRes] = await Promise.all([
    supabase.from('pending_admin_changes').select('*').eq('status', 'pending').order('created_at', { ascending: false }),
    supabase.from('wish_requests').select('*').eq('status', 'pending').order('created_at', { ascending: false }),
    supabase.from('post_comments').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('*').eq('active', true),
  ]);

  return {
    cities: citiesData && citiesData.length > 0 ? citiesData : fallback.cities,
    posts,
    pendingAdminChanges: pendingRes.error ? fallback.pendingAdminChanges : pendingRes.data || [],
    wishRequests: wishRes.error ? fallback.wishRequests : wishRes.data || [],
    comments: commentsRes.error ? fallback.comments : commentsRes.data || [],
    profiles: !profilesRes.error && profilesRes.data?.length ? profilesRes.data : null,
  };
}

export async function upsertSectionPostToDb(section, item) {
  if (!isSupabaseConfigured || !supabase) return;
  const table = SECTION_TABLE_MAP[section];
  if (!table) return;
  const row = sanitizeRowForTable(table, item);
  const { error } = await supabase.from(table).upsert(row, { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteSectionPostFromDb(section, id) {
  if (!isSupabaseConfigured || !supabase) return;
  const table = SECTION_TABLE_MAP[section];
  if (!table) return;
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
}

export async function insertPendingAdminChangeToDb(change) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('pending_admin_changes').insert({
    id: change.id,
    section: change.section,
    action: change.action,
    submitted_by_name: change.submitted_by_name,
    submitted_by_role: change.submitted_by_role,
    payload: change.payload,
    status: 'pending',
    created_at: change.created_at,
  });
  if (error) throw error;
}

export async function resolvePendingAdminChangeInDb(id, status) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('pending_admin_changes')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
}

export async function insertWishRequestToDb(req) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('wish_requests').insert({
    id: req.id,
    city_id: req.city_id,
    category: req.category,
    title: req.title,
    description: req.description,
    sender_name: req.sender_name,
    contact: req.contact || '',
    photos: req.photos || [],
    payment_screenshot: req.payment_screenshot,
    payment_status: req.payment_status || 'pending_verification',
    status: 'pending',
    created_at: req.created_at,
  });
  if (error) throw error;
}

export async function resolveWishRequestInDb(id, status) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('wish_requests')
    .update({
      status,
      payment_status: status === 'approved' ? 'verified' : 'rejected',
    })
    .eq('id', id);
  if (error) throw error;
}

export async function insertCommentToDb(cmt) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('post_comments').insert({
    id: cmt.id,
    post_id: cmt.post_id,
    section: cmt.section,
    author_name: cmt.author_name,
    message: cmt.message,
    status: 'pending',
    created_at: cmt.created_at,
  });
  if (error) throw error;
}

export async function updateCommentStatusInDb(id, status) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('post_comments')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
}

export async function insertCityToDb(city) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('cities').insert(city);
  if (error) throw error;
}
```[cite: 18]

Make sure you also update `src/App.jsx` with the v2.1 `App.jsx` code so it imports and calls these functions (`fetchAllSupabaseData`, `upsertSectionPostToDb`, `deleteSectionPostFromDb`, `insertPendingAdminChangeToDb`, `resolvePendingAdminChangeInDb`, `insertWishRequestToDb`, `resolveWishRequestInDb`, `insertCommentToDb`, `updateCommentStatusInDb`, and `insertCityToDb`)[cite: 6, 18]. Want me to paste the full `src/App.jsx` code next as well?
