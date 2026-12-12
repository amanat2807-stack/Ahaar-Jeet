import { supabase } from '../lib/supabaseClient';
import { getDefaultImageForCategory } from '../data/initialListings';

const META_STORAGE_KEY = 'ahaar_jeet_listing_meta_v1';

function readLocalMeta() {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalMeta(listingId, patch) {
  try {
    const current = readLocalMeta();
    current[listingId] = { ...(current[listingId] || {}), ...patch };
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

export function generatePickupCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now';
  const ts = new Date(isoString).getTime();
  const diffMins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} mins ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hr${diffHours > 1 ? 's' : ''} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

export function mapListingRow(row) {
  const localMeta = readLocalMeta()[row.id] || {};
  const mealTags =
    Array.isArray(row.meal_tags) && row.meal_tags.length > 0
      ? row.meal_tags
      : Array.isArray(localMeta.mealTags)
      ? localMeta.mealTags
      : [];

  return {
    id: row.id,
    foodItem: row.food_item,
    sourceType: row.source_type,
    sourceName: row.source_name,
    category: row.category,
    dietaryType: row.dietary_type === 'Non-Veg' ? 'Non-Veg' : 'Veg',
    mealTags,
    servings: Number(row.servings),
    weightKg: Number(row.weight_kg),
    locality: row.locality,
    pickupWindowLabel: row.pickup_window_label,
    minutesRemaining: Number(row.minutes_remaining ?? 0),
    shelfLifeStatus: row.shelf_life_status,
    safetyVerified: Boolean(row.safety_verified),
    status: row.status,
    claimedBy: row.claimed_by || null,
    claimMode: row.claim_mode || localMeta.claimMode || null,
    pickupCode: row.pickup_code || localMeta.pickupCode || null,
    claimedAtLabel: row.claimed_at ? formatRelativeTime(row.claimed_at) : null,
    pickedUpAtLabel: row.picked_up_at
      ? formatRelativeTime(row.picked_up_at)
      : null,
    imageUrl:
      row.image_url || getDefaultImageForCategory(row.category, row.food_item),
    createdAtLabel: formatRelativeTime(row.created_at),
    createdAtTs: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
  };
}

export function mapReceiverRow(row) {
  return {
    id: row.id,
    name: row.name,
    type: row.receiver_type,
    localities: Array.isArray(row.localities) ? row.localities : [],
    capacityServings: Number(row.capacity_servings),
    focus: row.focus,
  };
}

export async function fetchSurplusListings() {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase
    .from('surplus_listings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapListingRow);
}

export async function fetchVerifiedReceivers() {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase
    .from('verified_receivers')
    .select('*')
    .eq('is_active', true)
    .order('capacity_servings', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapReceiverRow);
}

export async function createSurplusListingInDb(entry) {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const imageUrl =
    entry.imageUrl || getDefaultImageForCategory(entry.category, entry.foodItem);
  const mealTags = Array.isArray(entry.mealTags) ? entry.mealTags : [];

  const payload = {
    food_item: entry.foodItem.trim(),
    source_type: entry.sourceType,
    source_name: entry.sourceName.trim(),
    category: entry.category,
    dietary_type: entry.dietaryType === 'Non-Veg' ? 'Non-Veg' : 'Veg',
    servings: Math.max(1, Math.round(Number(entry.servings) || 1)),
    weight_kg: Number(Math.max(0.5, Number(entry.weightKg) || 1).toFixed(2)),
    locality: entry.locality.trim(),
    pickup_window_label: entry.pickupWindowLabel,
    minutes_remaining: Number(entry.minutesRemaining ?? 90),
    shelf_life_status: entry.shelfLifeStatus.trim(),
    safety_verified: Boolean(entry.safetyVerified),
    status: 'Available',
    image_url: imageUrl,
  };

  const { data, error } = await supabase
    .from('surplus_listings')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;

  writeLocalMeta(data.id, { mealTags });

  await supabase.from('redistribution_events').insert({
    listing_id: data.id,
    action_type: 'logged',
    actor_name: payload.source_name,
    notes: `${payload.dietary_type} · ${payload.servings} servings (${payload.weight_kg} kg) in ${payload.locality}${mealTags.length ? ` · Tags: ${mealTags.join(', ')}` : ''}`,
  });

  return {
    ...mapListingRow(data),
    mealTags,
  };
}

export async function claimSurplusListingInDb(
  listingId,
  receiverName,
  claimMode = 'Claim Meal'
) {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const pickupCode = generatePickupCode();

  const { data, error } = await supabase
    .from('surplus_listings')
    .update({
      status: 'Claimed',
      claimed_by: receiverName,
      claimed_at: new Date().toISOString(),
    })
    .eq('id', listingId)
    .in('status', ['Available', 'Claimed'])
    .select()
    .single();

  if (error) throw error;

  writeLocalMeta(data.id, { claimMode, pickupCode });

  await supabase.from('redistribution_events').insert({
    listing_id: data.id,
    action_type: 'claimed',
    actor_name: receiverName,
    notes: `${claimMode} by ${receiverName} · Pickup Code: ${pickupCode}`,
  });

  return {
    ...mapListingRow(data),
    claimMode,
    pickupCode,
  };
}

export async function markSurplusPickedUpInDb(listingId, receiverName) {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const { data, error } = await supabase
    .from('surplus_listings')
    .update({
      status: 'Picked Up',
      minutes_remaining: 0,
      picked_up_at: new Date().toISOString(),
    })
    .eq('id', listingId)
    .eq('status', 'Claimed')
    .select()
    .single();

  if (error) throw error;

  await supabase.from('redistribution_events').insert({
    listing_id: data.id,
    action_type: 'picked_up',
    actor_name: receiverName || data.claimed_by || 'Local Volunteer',
    notes: `Delivered ${data.servings} meals (${data.weight_kg} kg)`,
  });

  return mapListingRow(data);
}

const ROLE_TO_INQUIRY_TYPE = {
  'Food Donor': 'Donor',
  'Shelter or NGO': 'NGO',
  Volunteer: 'Volunteer',
  'Community Member': 'General',
};

export async function submitCommunityInquiryInDb(inquiry) {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const role = inquiry.role || 'Community Member';
  const mappedType = ROLE_TO_INQUIRY_TYPE[role] || 'General';

  const payload = {
    full_name: inquiry.fullName.trim(),
    organization_name: inquiry.organizationName?.trim() || null,
    contact_info: inquiry.contactInfo.trim(),
    locality: inquiry.locality?.trim() || null,
    inquiry_type: mappedType,
    sender_role: role,
    subject: inquiry.subject?.trim() || null,
    message: inquiry.message.trim(),
    status: 'New',
  };

  // Do not chain .select() because anon has INSERT-only access to protect PII
  const { error } = await supabase.from('community_inquiries').insert(payload);

  if (error) throw error;
  return { ok: true };
}
