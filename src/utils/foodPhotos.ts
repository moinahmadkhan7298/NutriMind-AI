import React from 'react';

export const CATEGORY_FALLBACK_PHOTO: Record<string, string> = {
  'Eggs & Poultry': 'https://www.themealdb.com/images/media/meals/vdwloy1713225718.jpg/medium',
  'Fish & Seafood': 'https://www.themealdb.com/images/media/meals/dxs5t71782678369.jpg/medium',
  'Meat & Lean Cuts': 'https://www.themealdb.com/images/media/meals/04axct1763793018.jpg/medium',
  'Dairy & Paneer': 'https://www.themealdb.com/images/media/meals/3m8yae1763257951.jpg/medium',
  'Dals & Legumes': 'https://www.themealdb.com/images/media/meals/tbj1bs1764118062.jpg/medium',
  'Plant Proteins': 'https://www.themealdb.com/images/media/meals/21yc5s1760524759.jpg/medium',
  'Indian Staples & Grains': 'https://www.themealdb.com/images/media/meals/jvjnoh1780086318.jpg/medium',
  Vegetables: 'https://www.themealdb.com/images/media/meals/grhn401765687086.jpg/medium',
  Fruits: 'https://www.themealdb.com/images/media/meals/hqaejl1695738653.jpg/medium',
  'Nuts & Seeds': 'https://www.themealdb.com/images/media/meals/1550441882.jpg/medium',
  'Fats & Oils': 'https://www.themealdb.com/images/media/meals/se5vhk1764114880.jpg/medium',
  Beverages: 'https://www.themealdb.com/images/media/meals/oaqz9f1766593912.jpg/medium',
  'Snacks & Meals': 'https://www.themealdb.com/images/media/meals/zub3s91764110535.jpg/medium',
};

const SECONDARY_REAL_FOOD_FALLBACK =
  'https://www.themealdb.com/images/media/meals/stpu8k1763291994.jpg/medium';

export function handleFoodPhotoError(
  e: React.SyntheticEvent<HTMLImageElement>,
  _name: string,
  category: string
) {
  const img = e.currentTarget;
  const stage = img.dataset.fallbackStage || '0';
  const catFallback =
    CATEGORY_FALLBACK_PHOTO[category] ||
    CATEGORY_FALLBACK_PHOTO['Snacks & Meals'];

  if (stage === '0' && img.src !== catFallback) {
    img.dataset.fallbackStage = '1';
    img.src = catFallback;
    return;
  }

  img.onerror = null;
  img.src = SECONDARY_REAL_FOOD_FALLBACK;
}
