const ALLOWED_TABLE_COLUMNS = {
  leaders: [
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
  ],
  wishes: [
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
  ],
  news: [
    'id',
    'city_id',
    'category',
    'title',
    'description',
    'photo',
    'photos',
    'featured',
    'status',
    'expires_at',
    'created_at',
  ],
  market_rates: [
    'id',
    'city_id',
    'vegetable_name',
    'title',
    'today_price',
    'price',
    'unit',
    'trend',
    'status',
    'expires_at',
    'created_at',
  ],
  cinema: [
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
  ],
  businesses: [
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
  ],
  promotions: [
    'id',
    'city_id',
    'title',
    'description',
    'image',
    'sponsored',
    'status',
    'expires_at',
    'created_at',
  ],
  notices: [
    'id',
    'city_id',
    'title',
    'type',
    'description',
    'status',
    'expires_at',
    'created_at',
  ],
};

export async function upsertSectionPostToDb(section, item) {
  const tableName = SECTION_TABLES[section] || section;
  if (!isSupabaseConfigured || !supabase || !tableName) return;

  const allowedCols = ALLOWED_TABLE_COLUMNS[tableName];
  const cleanPayload = {};

  Object.entries(item || {}).forEach(([key, value]) => {
    if (['expiryOption', 'customExpiry', 'isNew'].includes(key)) return;
    if (!allowedCols || allowedCols.includes(key)) {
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
