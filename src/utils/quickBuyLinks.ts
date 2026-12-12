export interface QuickBuyPlatformLink {
  platform: 'Swiggy' | 'Zomato' | 'Flipkart Minutes' | 'Amazon Minutes';
  shortLabel: string;
  url: string;
}

/**
 * Normalizes a meal or ingredient label into a clean search query suitable for food/grocery apps.
 */
export function cleanQuickBuyQuery(rawName: string): string {
  return rawName
    .replace(/\([^)]*\)/g, ' ')
    .replace(/&/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getQuickBuyLinks(itemName: string): QuickBuyPlatformLink[] {
  const clean = cleanQuickBuyQuery(itemName) || itemName.trim();
  const q = encodeURIComponent(clean);

  return [
    {
      platform: 'Swiggy',
      shortLabel: 'Swiggy',
      url: `https://www.swiggy.com/search?query=${q}`,
    },
    {
      platform: 'Zomato',
      shortLabel: 'Zomato',
      url: `https://www.zomato.com/search?q=${q}`,
    },
    {
      platform: 'Flipkart Minutes',
      shortLabel: 'Flipkart Min',
      url: `https://www.flipkart.com/search?q=${q}`,
    },
    {
      platform: 'Amazon Minutes',
      shortLabel: 'Amazon Min',
      url: `https://www.amazon.in/s?k=${q}&i=nowstore`,
    },
  ];
}
