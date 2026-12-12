import {
  INITIAL_LISTINGS,
  getDefaultImageForCategory,
} from '../data/initialListings';

const LISTINGS_STORAGE_KEY = 'ahaar_jeet_listings_v1';
const INQUIRIES_STORAGE_KEY = 'ahaar_jeet_inquiries_v1';

export function generatePickupCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function loadListingsFromStorage() {
  try {
    const raw = localStorage.getItem(LISTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) => ({
          ...item,
          dietaryType: item.dietaryType === 'Non-Veg' ? 'Non-Veg' : 'Veg',
          mealTags: Array.isArray(item.mealTags) ? item.mealTags : [],
          imageUrl:
            item.imageUrl ||
            getDefaultImageForCategory(item.category, item.foodItem),
        }));
      }
    }
    localStorage.setItem(
      LISTINGS_STORAGE_KEY,
      JSON.stringify(INITIAL_LISTINGS)
    );
  } catch {
    // Fallback cleanly if storage is restricted
  }
  return INITIAL_LISTINGS;
}

export function saveListingsToStorage(listings) {
  try {
    localStorage.setItem(LISTINGS_STORAGE_KEY, JSON.stringify(listings));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetListingsInStorage() {
  try {
    localStorage.setItem(
      LISTINGS_STORAGE_KEY,
      JSON.stringify(INITIAL_LISTINGS)
    );
  } catch {
    // Ignore storage errors
  }
  return INITIAL_LISTINGS;
}

export function buildNewListing(entry) {
  const imageUrl =
    entry.imageUrl || getDefaultImageForCategory(entry.category, entry.foodItem);
  const mealTags = Array.isArray(entry.mealTags) ? entry.mealTags : [];

  return {
    id: `lst-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    foodItem: entry.foodItem.trim(),
    sourceType: entry.sourceType,
    sourceName: entry.sourceName.trim(),
    category: entry.category,
    dietaryType: entry.dietaryType === 'Non-Veg' ? 'Non-Veg' : 'Veg',
    mealTags,
    servings: Math.max(1, Math.round(Number(entry.servings) || 1)),
    weightKg: Number(Math.max(0.5, Number(entry.weightKg) || 1).toFixed(1)),
    locality: entry.locality.trim(),
    pickupWindowLabel: entry.pickupWindowLabel,
    minutesRemaining: Number(entry.minutesRemaining ?? 90),
    shelfLifeStatus: entry.shelfLifeStatus.trim(),
    safetyVerified: Boolean(entry.safetyVerified),
    status: 'Available',
    claimedBy: null,
    claimMode: null,
    pickupCode: null,
    claimedAtLabel: null,
    pickedUpAtLabel: null,
    imageUrl,
    createdAtLabel: 'Just now',
    createdAtTs: Date.now(),
  };
}

export function saveInquiryToStorage(inquiry) {
  const record = {
    id: `inq-${Date.now()}`,
    fullName: inquiry.fullName.trim(),
    role: inquiry.role || 'Community Member',
    contactInfo: inquiry.contactInfo.trim(),
    subject: inquiry.subject?.trim() || '',
    message: inquiry.message.trim(),
    createdAt: new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(INQUIRIES_STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(existing) ? [record, ...existing] : [record];
    localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }

  return { ok: true, record };
}
