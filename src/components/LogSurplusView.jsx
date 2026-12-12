import React, { useMemo, useRef, useState } from 'react';
import {
  Clock,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Upload,
  X,
  Calculator,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  FOOD_CATEGORIES,
  MEAL_TAGS,
  formatCountdownLabel,
  getDefaultImageForCategory,
} from '../data/initialListings';
import {
  CO2E_KG_PER_KG_FOOD,
  evaluateListingPriority,
} from '../utils/matchingEngine';
import DietaryBadge from './DietaryBadge';

const SOURCE_PRESETS = {
  Hostel: {
    subtitle: 'Mess / PG kitchen',
    exampleName: 'Cauvery Hostel Mess Block B',
    exampleFood: 'Steamed Rice, Dal Fry & Mixed Vegetable Sabzi',
    defaultServings: 45,
    defaultKg: 16.0,
    defaultLocality: 'Campus North',
    defaultCategory: 'hot_cooked',
    defaultDietary: 'Veg',
    defaultTags: ['Mild Spice', 'Dairy-Free'],
    defaultMinutes: 75,
  },
  Restaurant: {
    subtitle: 'Cafe / Kitchen / Bakery',
    exampleName: 'Green Leaf Kitchen',
    exampleFood: 'Chicken Pulao, Raita & 30 Fresh Rotis',
    defaultServings: 30,
    defaultKg: 11.0,
    defaultLocality: 'Koramangala',
    defaultCategory: 'hot_cooked',
    defaultDietary: 'Non-Veg',
    defaultTags: ['Mild Spice'],
    defaultMinutes: 90,
  },
  Household: {
    subtitle: 'Home / Apartment',
    exampleName: 'Apartment 3C, Palm Grove',
    exampleFood: 'Homemade Veg Pulao & Unopened Curd Cups',
    defaultServings: 12,
    defaultKg: 4.2,
    defaultLocality: 'Indiranagar',
    defaultCategory: 'hot_cooked',
    defaultDietary: 'Veg',
    defaultTags: ['Mild Spice', 'Jain-Friendly'],
    defaultMinutes: 120,
  },
};

const WINDOW_OPTIONS = [
  { minutes: 60, label: 'Within 1h (Urgent)' },
  { minutes: 90, label: 'Within 1h 30m' },
  { minutes: 150, label: 'Within 2h 30m' },
  { minutes: 240, label: 'Within 4h / Tonight' },
];

const LOCALITY_SUGGESTIONS = [
  'Koramangala',
  'Indiranagar',
  'Campus North',
  'HSR Layout',
  'Jayanagar',
  'BTM Layout',
];

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const maxDim = 820;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.76));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function LogSurplusView({ receivers, onCreateListing }) {
  const fileInputRef = useRef(null);

  const [sourceType, setSourceType] = useState('Hostel');
  const [sourceName, setSourceName] = useState('');
  const [foodItem, setFoodItem] = useState('');
  const [dietaryType, setDietaryType] = useState('Veg');
  const [mealTags, setMealTags] = useState([]);
  const [category, setCategory] = useState('hot_cooked');
  const [servings, setServings] = useState('40');
  const [weightKg, setWeightKg] = useState('14.0');
  const [locality, setLocality] = useState('Koramangala');
  const [minutesRemaining, setMinutesRemaining] = useState(75);
  const [shelfLifeStatus, setShelfLifeStatus] = useState(
    'Freshly cooked · Stored cleanly in covered steel/food-grade containers'
  );

  // Food Photo Upload state
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // 3-Point Hygiene & Freshness Checklist
  const [hygieneChecks, setHygieneChecks] = useState({
    freshlyCooked: true,
    sealedContainers: true,
    safeWindow: true,
  });

  // Smart Surplus Estimator Widget
  const [showEstimator, setShowEstimator] = useState(false);
  const [expectedDiners, setExpectedDiners] = useState('220');
  const [actualDiners, setActualDiners] = useState('180');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const allHygieneChecked =
    hygieneChecks.freshlyCooked &&
    hygieneChecks.sealedContainers &&
    hygieneChecks.safeWindow;

  const estimatedSurplus = useMemo(() => {
    const exp = Number(expectedDiners) || 0;
    const act = Number(actualDiners) || 0;
    return Math.max(0, exp - act);
  }, [expectedDiners, actualDiners]);

  const applyEstimatedSurplus = () => {
    if (estimatedSurplus > 0) {
      setServings(String(estimatedSurplus));
      setWeightKg((estimatedSurplus * 0.35).toFixed(1));
    }
  };

  const toggleMealTag = (tag) => {
    setMealTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const applyExample = () => {
    const p = SOURCE_PRESETS[sourceType];
    setSourceName(p.exampleName);
    setFoodItem(p.exampleFood);
    setDietaryType(p.defaultDietary);
    setMealTags(p.defaultTags);
    setServings(String(p.defaultServings));
    setWeightKg(String(p.defaultKg));
    setLocality(p.defaultLocality);
    setCategory(p.defaultCategory);
    setMinutesRemaining(p.defaultMinutes);
    setHygieneChecks({
      freshlyCooked: true,
      sealedContainers: true,
      safeWindow: true,
    });
    setErrorMsg('');
  };

  const handleServingsChange = (val) => {
    setServings(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num > 0) {
      setWeightKg((num * 0.35).toFixed(1));
    }
  };

  const handleImageFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    try {
      const dataUrl = await compressImageFile(file);
      setUploadedImageUrl(dataUrl);
      setUploadedFileName(file.name);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to process image.');
    }
  };

  const previewListing = useMemo(() => {
    const s = Math.max(1, Number(servings) || 1);
    const w = Math.max(0.5, Number(weightKg) || 0.5);
    const windowObj =
      WINDOW_OPTIONS.find((opt) => opt.minutes === Number(minutesRemaining)) ||
      WINDOW_OPTIONS[1];
    const resolvedImage =
      uploadedImageUrl ||
      getDefaultImageForCategory(
        category,
        foodItem.trim() || SOURCE_PRESETS[sourceType].exampleFood
      );

    return {
      id: 'preview',
      foodItem: foodItem.trim() || SOURCE_PRESETS[sourceType].exampleFood,
      sourceType,
      sourceName: sourceName.trim() || SOURCE_PRESETS[sourceType].exampleName,
      category,
      dietaryType,
      mealTags,
      servings: s,
      weightKg: w,
      locality: locality.trim() || 'Koramangala',
      pickupWindowLabel: `Pickup ${windowObj.label.toLowerCase()}`,
      minutesRemaining: Number(minutesRemaining),
      shelfLifeStatus: shelfLifeStatus.trim() || 'Safe and freshly stored',
      safetyVerified: allHygieneChecked,
      status: 'Available',
      imageUrl: resolvedImage,
    };
  }, [
    sourceType,
    sourceName,
    foodItem,
    dietaryType,
    mealTags,
    category,
    servings,
    weightKg,
    locality,
    minutesRemaining,
    shelfLifeStatus,
    allHygieneChecked,
    uploadedImageUrl,
  ]);

  const previewPriority = useMemo(
    () => evaluateListingPriority(previewListing, receivers),
    [previewListing, receivers]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!foodItem.trim()) {
      setErrorMsg('Please enter what food items are available.');
      return;
    }
    if (!sourceName.trim()) {
      setErrorMsg('Please enter your hostel, restaurant, or household name.');
      return;
    }
    if (!dietaryType) {
      setErrorMsg('Please select Pure Veg or Non-Veg.');
      return;
    }
    if (!allHygieneChecked) {
      setErrorMsg(
        'Please complete all 3 points in the Hygiene and Freshness Checklist before publishing.'
      );
      return;
    }

    const windowObj =
      WINDOW_OPTIONS.find((opt) => opt.minutes === Number(minutesRemaining)) ||
      { label: `Within ${minutesRemaining}m` };

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await onCreateListing({
        foodItem: foodItem.trim(),
        sourceType,
        sourceName: sourceName.trim(),
        category,
        dietaryType,
        mealTags,
        servings: Math.max(1, Math.round(Number(servings) || 1)),
        weightKg: Number((Math.max(0.5, Number(weightKg) || 1)).toFixed(1)),
        locality: locality.trim() || 'Koramangala',
        pickupWindowLabel: `Pickup ${windowObj.label.toLowerCase()}`,
        minutesRemaining: Number(minutesRemaining),
        shelfLifeStatus:
          shelfLifeStatus.trim() ||
          'Hygienically stored and safe for immediate meal',
        safetyVerified: true,
        imageUrl: uploadedImageUrl || undefined,
      });

      setFoodItem('');
      setSourceName('');
      setMealTags([]);
      setUploadedImageUrl('');
      setUploadedFileName('');
    } catch (err) {
      setErrorMsg(
        err?.message || 'Unable to publish batch right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '20px',
        }}
      >
        <div>
          <span className="eyebrow">Donor Dispatch · Fast Entry</span>
          <h1 className="editorial-h2">Share Surplus Food</h1>
          <p
            style={{
              fontSize: '0.92rem',
              color: 'var(--text-secondary)',
              marginTop: '4px',
            }}
          >
            Log safe excess food in under a minute. Add a photo, mark Pure Veg
            or Non-Veg, and confirm freshness checks so local receivers can
            coordinate pickup cleanly.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={applyExample}
        >
          <Sparkles size={14} />
          <span>Fill Sample {sourceType} Batch</span>
        </button>
      </div>

      <div className="form-layout">
        <form className="form-panel" onSubmit={handleSubmit} noValidate>
          {/* Source Type */}
          <div className="form-row">
            <span className="form-label">1. Where is the food coming from?</span>
            <div className="segmented-3" role="radiogroup" aria-label="Source type">
              {Object.keys(SOURCE_PRESETS).map((type) => {
                const isActive = sourceType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    className={`segment-option ${isActive ? 'is-active' : ''}`}
                    onClick={() => setSourceType(type)}
                  >
                    <span className="segment-title">{type}</span>
                    <span className="segment-sub">
                      {SOURCE_PRESETS[type].subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-row-2">
            <div>
              <label className="form-label" htmlFor="source-name">
                {sourceType} / Donor Name *
              </label>
              <input
                id="source-name"
                type="text"
                className="text-input"
                placeholder={`e.g., ${SOURCE_PRESETS[sourceType].exampleName}`}
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label" htmlFor="locality-input">
                Area / Locality *
              </label>
              <input
                id="locality-input"
                type="text"
                list="locality-list"
                className="text-input"
                placeholder="e.g., Koramangala"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
              />
              <datalist id="locality-list">
                {LOCALITY_SUGGESTIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Mandatory Dietary Selector */}
          <div className="form-row">
            <span className="form-label">
              2. Dietary Classification (Mandatory) *
            </span>
            <div
              className="segmented-2"
              role="radiogroup"
              aria-label="Dietary type"
            >
              <button
                type="button"
                role="radio"
                aria-checked={dietaryType === 'Veg'}
                className={`segment-option ${
                  dietaryType === 'Veg' ? 'is-active' : ''
                }`}
                onClick={() => setDietaryType('Veg')}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <span className="segment-title">Pure Veg</span>
                  <DietaryBadge dietaryType="Veg" compact />
                </div>
                <span className="segment-sub">
                  Vegetarian kitchen: zero meat, fish, or eggs
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={dietaryType === 'Non-Veg'}
                className={`segment-option ${
                  dietaryType === 'Non-Veg' ? 'is-active' : ''
                }`}
                onClick={() => setDietaryType('Non-Veg')}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <span className="segment-title">Non-Veg</span>
                  <DietaryBadge dietaryType="Non-Veg" compact />
                </div>
                <span className="segment-sub">
                  Contains meat, poultry, fish, or egg (packed separately)
                </span>
              </button>
            </div>
          </div>

          {/* Allergen & Meal Tags */}
          <div className="form-row">
            <span className="form-label">
              Allergen &amp; Meal Tags (Optional)
            </span>
            <div className="meal-tag-group" role="group" aria-label="Meal tags">
              {MEAL_TAGS.map((tag) => {
                const selected = mealTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={selected}
                    className={`meal-tag-btn ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggleMealTag(tag)}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-row">
            <label className="form-label" htmlFor="food-item">
              3. What food is available? *
            </label>
            <input
              id="food-item"
              type="text"
              className="text-input"
              placeholder={`e.g., ${SOURCE_PRESETS[sourceType].exampleFood}`}
              value={foodItem}
              onChange={(e) => setFoodItem(e.target.value)}
            />
            <p className="form-hint">
              Include main dishes and keep Veg and Non-Veg batches in separate
              sealed containers.
            </p>
          </div>

          {/* Collapsible Smart Surplus Estimator Widget */}
          <div className="estimator-box">
            <button
              type="button"
              className="estimator-toggle"
              aria-expanded={showEstimator}
              onClick={() => setShowEstimator((v) => !v)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <Calculator size={15} />
                <span>Smart Surplus Estimator (for Hostels &amp; Events)</span>
              </span>
              {showEstimator ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showEstimator && (
              <div className="estimator-body">
                <p
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '10px',
                  }}
                >
                  Enter planned meals vs. actual diners served to calculate
                  surplus servings automatically.
                </p>
                <div className="form-row-2" style={{ marginBottom: '10px' }}>
                  <div>
                    <label
                      className="form-label"
                      htmlFor="expected-diners"
                      style={{ fontSize: '0.78rem' }}
                    >
                      Expected Diners
                    </label>
                    <input
                      id="expected-diners"
                      type="number"
                      min="1"
                      className="text-input tabular-nums"
                      value={expectedDiners}
                      onChange={(e) => setExpectedDiners(e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      className="form-label"
                      htmlFor="actual-diners"
                      style={{ fontSize: '0.78rem' }}
                    >
                      Actual Diners Served
                    </label>
                    <input
                      id="actual-diners"
                      type="number"
                      min="0"
                      className="text-input tabular-nums"
                      value={actualDiners}
                      onChange={(e) => setActualDiners(e.target.value)}
                    />
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    className="tabular-nums"
                    style={{ fontSize: '0.84rem', color: 'var(--text-primary)' }}
                  >
                    Estimated surplus: <strong>{estimatedSurplus}</strong>{' '}
                    servings (~{(estimatedSurplus * 0.35).toFixed(1)} kg)
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={estimatedSurplus <= 0}
                    onClick={applyEstimatedSurplus}
                  >
                    Apply to Form
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="form-row-2">
            <div>
              <label className="form-label" htmlFor="servings-input">
                Estimated Servings (plates)
              </label>
              <input
                id="servings-input"
                type="number"
                min="1"
                max="1000"
                className="text-input tabular-nums"
                value={servings}
                onChange={(e) => handleServingsChange(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label" htmlFor="weight-input">
                Estimated Weight (kg)
              </label>
              <input
                id="weight-input"
                type="number"
                min="0.5"
                step="0.5"
                className="text-input tabular-nums"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
              <p className="form-hint">
                Auto-estimated at ~0.35 kg per meal; edit anytime.
              </p>
            </div>
          </div>

          <div className="form-row-2">
            <div>
              <label className="form-label" htmlFor="category-select">
                Food Category &amp; Perishability
              </label>
              <select
                id="category-select"
                className="select-input"
                style={{ width: '100%', padding: '9px 12px', fontSize: '0.9rem' }}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="window-select">
                Safe Pickup Window
              </label>
              <select
                id="window-select"
                className="select-input"
                style={{ width: '100%', padding: '9px 12px', fontSize: '0.9rem' }}
                value={minutesRemaining}
                onChange={(e) => setMinutesRemaining(Number(e.target.value))}
              >
                {WINDOW_OPTIONS.map((opt) => (
                  <option key={opt.minutes} value={opt.minutes}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <label className="form-label" htmlFor="shelf-life-input">
              Shelf-Life &amp; Storage Condition
            </label>
            <input
              id="shelf-life-input"
              type="text"
              className="text-input"
              value={shelfLifeStatus}
              onChange={(e) => setShelfLifeStatus(e.target.value)}
            />
          </div>

          {/* Food Photo Upload (Drag and Drop + File Picker) */}
          <div className="form-row">
            <span className="form-label">4. Add a Photo of the Food (Optional)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageFile(file);
              }}
            />

            {!uploadedImageUrl ? (
              <div
                role="button"
                tabIndex={0}
                className={`upload-dropzone ${isDragging ? 'is-dragging' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleImageFile(file);
                }}
              >
                <Upload
                  size={20}
                  style={{ color: 'var(--accent-forest-deep)', marginBottom: '6px' }}
                />
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                  Click to upload or drag and drop a food photo
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                  JPG, PNG, or WEBP. If omitted, a category photo is used automatically.
                </div>
              </div>
            ) : (
              <div className="upload-preview-box">
                <img src={uploadedImageUrl} alt="Uploaded surplus food preview" />
                <div
                  style={{
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Uploaded: <strong>{uploadedFileName || 'Food photo'}</strong>
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setUploadedImageUrl('');
                      setUploadedFileName('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  >
                    <X size={13} />
                    <span>Remove Photo</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 3-Point Hygiene & Freshness Checklist */}
          <div className="form-row">
            <span className="form-label">
              5. Three-Point Hygiene &amp; Freshness Checklist *
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={hygieneChecks.freshlyCooked}
                  onChange={(e) =>
                    setHygieneChecks((prev) => ({
                      ...prev,
                      freshlyCooked: e.target.checked,
                    }))
                  }
                />
                <span style={{ fontSize: '0.86rem', fontWeight: 500 }}>
                  Freshly cooked or properly stored
                </span>
              </label>

              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={hygieneChecks.sealedContainers}
                  onChange={(e) =>
                    setHygieneChecks((prev) => ({
                      ...prev,
                      sealedContainers: e.target.checked,
                    }))
                  }
                />
                <span style={{ fontSize: '0.86rem', fontWeight: 500 }}>
                  Packed in clean, sealed containers
                </span>
              </label>

              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={hygieneChecks.safeWindow}
                  onChange={(e) =>
                    setHygieneChecks((prev) => ({
                      ...prev,
                      safeWindow: e.target.checked,
                    }))
                  }
                />
                <span style={{ fontSize: '0.86rem', fontWeight: 500 }}>
                  Prepared within safe consumption window ({dietaryType} tagged
                  accurately)
                </span>
              </label>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                backgroundColor: 'var(--alert-terracotta-bg)',
                border: '1px solid var(--alert-terracotta-border)',
                color: 'var(--alert-terracotta-deep)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                marginBottom: '14px',
              }}
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={isSubmitting}
          >
            <CheckCircle2 size={16} />
            <span>
              {isSubmitting
                ? 'Saving to Supabase…'
                : 'Publish Surplus Batch to Feed'}
            </span>
          </button>
        </form>

        {/* Live Dispatch Preview Card */}
        <aside
          className="panel"
          style={{ padding: '20px', overflow: 'hidden' }}
          aria-label="Live preview card"
        >
          <span className="eyebrow">Live Dispatch Preview</span>
          <h3 className="editorial-h2" style={{ fontSize: '1.2rem' }}>
            How this listing will appear
          </h3>

          <div
            style={{
              marginTop: '14px',
              backgroundColor: 'var(--bg-surface-warm)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
            }}
          >
            <div style={{ height: '150px', overflow: 'hidden' }}>
              <img
                src={previewListing.imageUrl}
                alt={previewListing.foodItem}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            <div style={{ padding: '14px' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <span className="badge badge-source">{sourceType}</span>
                <DietaryBadge dietaryType={dietaryType} />
                <span
                  className={`countdown-badge ${
                    previewPriority.isUrgent ? 'is-urgent' : ''
                  }`}
                >
                  <Clock size={12} />
                  <span>
                    {formatCountdownLabel(
                      previewListing.minutesRemaining,
                      'Available'
                    )}
                  </span>
                </span>
              </div>

              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.1rem',
                  marginTop: '10px',
                }}
              >
                {previewListing.foodItem}
              </div>
              <div
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                  marginTop: '4px',
                }}
                className="tabular-nums"
              >
                {previewListing.servings} servings · {previewListing.weightKg} kg ·{' '}
                {previewListing.locality}
              </div>

              {mealTags.length > 0 && (
                <div className="meal-tag-group" style={{ marginTop: '10px' }}>
                  {mealTags.map((tag) => (
                    <span key={tag} className="meal-tag-pill">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="match-box" style={{ marginTop: '14px' }}>
            <strong>Routing Note:</strong> {previewPriority.reason}
          </div>

          <div
            style={{
              marginTop: '16px',
              paddingTop: '14px',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: '0.84rem',
              color: 'var(--text-secondary)',
            }}
          >
            <div
              style={{
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '6px',
              }}
            >
              Expected Impact When Shared
            </div>
            <div className="tabular-nums" style={{ display: 'grid', gap: '6px' }}>
              <div>
                • <strong>{previewListing.servings}</strong> warm plates shared
                locally
              </div>
              <div>
                • <strong>{previewListing.weightKg} kg</strong> diverted from
                landfill
              </div>
              <div>
                •{' '}
                <strong>
                  {(previewListing.weightKg * CO2E_KG_PER_KG_FOOD).toFixed(1)} kg
                </strong>{' '}
                CO2e methane burden avoided
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
            }}
          >
            <ShieldCheck size={14} color="var(--accent-forest-deep)" />
            <span>
              3-point hygiene checklist:{' '}
              <strong>
                {allHygieneChecked ? 'Verified' : 'Incomplete'}
              </strong>
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
