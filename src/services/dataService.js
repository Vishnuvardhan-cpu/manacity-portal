import { supabase, isSupabaseConfigured } from './supabaseClient';
import { optimizeImage } from './imageOptimizer';

const STORAGE_BUCKET = 'manacity-media';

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
