import React from 'react';

/**
 * Clean Indian food dietary symbol (green circle-in-square for Pure Veg,
 * brown triangle-in-square for Non-Veg) paired with readable label.
 */
export default function DietaryBadge({ dietaryType = 'Veg', compact = false }) {
  const isNonVeg = dietaryType === 'Non-Veg';

  return (
    <span
      className={`dietary-badge ${isNonVeg ? 'is-nonveg' : 'is-veg'}`}
      title={isNonVeg ? 'Non-Vegetarian' : 'Pure Vegetarian'}
    >
      <span className="dietary-mark" aria-hidden="true">
        {isNonVeg ? (
          <svg width="8" height="8" viewBox="0 0 10 10">
            <polygon points="5,1.5 9,8.5 1,8.5" fill="currentColor" />
          </svg>
        ) : (
          <svg width="8" height="8" viewBox="0 0 10 10">
            <circle cx="5" cy="5" r="3.2" fill="currentColor" />
          </svg>
        )}
      </span>
      <span>{compact ? (isNonVeg ? 'Non-Veg' : 'Veg') : isNonVeg ? 'Non-Veg' : 'Pure Veg'}</span>
    </span>
  );
}
