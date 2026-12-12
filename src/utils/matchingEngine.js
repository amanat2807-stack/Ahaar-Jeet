import { FOOD_CATEGORIES, VERIFIED_RECEIVERS } from '../data/initialListings';

// Standard UNEP / WRAP conversion factor: ~2.5 kg CO2e avoided per kg of edible food diverted from landfill
export const CO2E_KG_PER_KG_FOOD = 2.5;

export function getCategoryMeta(categoryId) {
  return (
    FOOD_CATEGORIES.find((cat) => cat.id === categoryId) || FOOD_CATEGORIES[0]
  );
}

/**
 * Transparent, rule-based routing and perishability scoring.
 * Evaluates food perishability, remaining safe window, and local receiver fit.
 */
export function evaluateListingPriority(listing, receivers = VERIFIED_RECEIVERS) {
  const category = getCategoryMeta(listing.category);
  const receiverPool =
    receivers && receivers.length > 0 ? receivers : VERIFIED_RECEIVERS;

  if (listing.status === 'Picked Up') {
    return {
      score: 0,
      isUrgent: false,
      tierLabel: 'Completed',
      reason: `Delivered to ${listing.claimedBy || 'verified community receiver'}.`,
      matchedReceiver: null,
    };
  }

  const mins = Number(listing.minutesRemaining ?? 180);
  const timeUrgencyScore = Math.max(5, Math.min(50, Math.round((240 - mins) / 4)));
  const perishabilityScore = category.perishabilityWeight;
  const volumeScore = Math.min(15, Math.round((Number(listing.servings) || 10) / 5));

  const totalScore = perishabilityScore + timeUrgencyScore + volumeScore;

  const isUrgent =
    (listing.category === 'hot_cooked' && mins <= 120) || mins <= 90;

  const localityLower = (listing.locality || '').toLowerCase();
  const matchedReceiver =
    receiverPool.find(
      (r) =>
        r.localities.some((loc) => loc.toLowerCase() === localityLower) &&
        r.capacityServings >= (listing.servings || 0)
    ) ||
    receiverPool.find((r) =>
      r.localities.some((loc) => loc.toLowerCase() === localityLower)
    ) ||
    receiverPool[0];

  let tierLabel = 'Standard Window';
  if (isUrgent) {
    tierLabel = 'Urgent · Expiring Soon';
  } else if (totalScore >= 65) {
    tierLabel = 'Quick Match';
  }

  const reasonParts = [];
  if (listing.category === 'hot_cooked') {
    reasonParts.push('Hot cooked batch');
  } else if (listing.category === 'fresh_produce') {
    reasonParts.push('Perishable fresh batch');
  } else {
    reasonParts.push('Shelf-stable / bakery batch');
  }

  if (mins <= 90) {
    reasonParts.push(`${mins}m left in window`);
  } else {
    reasonParts.push(`~${Math.round((mins / 60) * 10) / 10}h window`);
  }

  return {
    score: totalScore,
    isUrgent,
    tierLabel,
    reason: `${reasonParts.join(' · ')} · Suggested receiver: ${matchedReceiver.name} (${matchedReceiver.type})`,
    matchedReceiver,
  };
}

/**
 * Computes live human and environmental impact metrics directly from the listing ledger.
 */
export function calculatePlatformImpact(listings) {
  const pickedUp = listings.filter((l) => l.status === 'Picked Up');
  const claimed = listings.filter((l) => l.status === 'Claimed');
  const available = listings.filter((l) => l.status === 'Available');

  const mealsProvided = pickedUp.reduce((sum, l) => sum + Number(l.servings || 0), 0);
  const kgDiverted = pickedUp.reduce((sum, l) => sum + Number(l.weightKg || 0), 0);

  const peopleFedLocally = Math.max(0, Math.round(mealsProvided * 0.88));
  const co2eAvoidedKg = Number((kgDiverted * CO2E_KG_PER_KG_FOOD).toFixed(1));

  const pipelineServings = [...available, ...claimed].reduce(
    (sum, l) => sum + Number(l.servings || 0),
    0
  );
  const pipelineKg = [...available, ...claimed].reduce(
    (sum, l) => sum + Number(l.weightKg || 0),
    0
  );

  const urgentCount = available.filter((l) => evaluateListingPriority(l).isUrgent).length;

  const uniqueSources = new Set(listings.map((l) => l.sourceName.trim().toLowerCase()));
  const activeReceivers = new Set(
    listings.filter((l) => l.claimedBy).map((l) => l.claimedBy)
  );

  const bySourceType = {
    Hostel: listings.filter((l) => l.sourceType === 'Hostel').length,
    Restaurant: listings.filter((l) => l.sourceType === 'Restaurant').length,
    Household: listings.filter((l) => l.sourceType === 'Household').length,
  };

  return {
    mealsProvided,
    peopleFedLocally,
    kgDiverted: Number(kgDiverted.toFixed(1)),
    co2eAvoidedKg,
    pipelineServings,
    pipelineKg: Number(pipelineKg.toFixed(1)),
    availableCount: available.length,
    claimedCount: claimed.length,
    pickedUpCount: pickedUp.length,
    urgentCount,
    uniqueSourcesCount: uniqueSources.size,
    activeReceiversCount: activeReceivers.size,
    bySourceType,
  };
}

/**
 * Generates calm, genuine, human appreciation copy for the "Pat on the Head" moment.
 */
export function buildAppreciationMoment({ actionType, listing, receiverName }) {
  const kg = Number(listing.weightKg || 0).toFixed(1);
  const servings = Number(listing.servings || 0);
  const co2 = (Number(listing.weightKg || 0) * CO2E_KG_PER_KG_FOOD).toFixed(1);

  if (actionType === 'logged') {
    return {
      eyebrow: 'Surplus Logged · Well Done',
      headline: 'Thank you for pausing before discarding this batch.',
      message: `Logging ${servings} servings (${kg} kg) from ${listing.sourceName} takes under a minute, yet it gives local kitchens and nearby community members a fair chance to share real food tonight instead of letting it spoil unseen.`,
      servings,
      kg,
      co2,
      sourceName: listing.sourceName,
      foodItem: listing.foodItem,
      footnote:
        'Your batch is now visible on the live feed for nearby community kitchens, shelters, and volunteers.',
    };
  }

  if (actionType === 'claimed') {
    return {
      eyebrow: 'Pickup Committed · Quietly Essential',
      headline: `You stepped up to carry ${servings} meals across the last mile.`,
      message: `${receiverName} is now reserved to collect ${listing.foodItem} from ${listing.sourceName} (${listing.locality}). Reliability is what turns occasional leftovers into dependable community support.`,
      servings,
      kg,
      co2,
      sourceName: listing.sourceName,
      foodItem: listing.foodItem,
      footnote:
        'Once handed over, mark the batch as Picked Up to close the waste loop.',
    };
  }

  return {
    eyebrow: 'Redistribution Completed · Pat on the Head',
    headline: `Good work. ${servings} meals just stayed out of the bin and on real plates.`,
    message: `With ${listing.sourceName} and ${receiverName || 'local volunteers'} working together, ${kg} kg of good food reached community tables tonight, avoiding ${co2} kg of CO2e emissions along the way.`,
    servings,
    kg,
    co2,
    sourceName: listing.sourceName,
    foodItem: listing.foodItem,
    footnote:
      'Small, steady acts like this make food dignity normal in a neighborhood.',
  };
}
