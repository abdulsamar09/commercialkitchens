export interface BrandLogoEntry {
  src: string;
  darkBg?: boolean;
  invertOnLight?: boolean;
}

// Exact mapping of client-provided files in public/Brands Logo/
export const BRAND_LOGOS: Record<string, BrandLogoEntry> = {
  alfa: { src: '/Brands Logo/alfa.avif', invertOnLight: true },
  broaster: { src: '/Brands Logo/Broaster logo.svg' },
  bunn: { src: '/Brands Logo/bun logo.svg' },
  'cma-dishmachines': { src: '/Brands Logo/CMA Dishmachines logo.png' },
  kromo: { src: '/Brands Logo/Kromo Logo.svg' },
  manconi: { src: '/Brands Logo/Manconi logo.svg' },
  'meadow-creek': { src: '/Brands Logo/Meadow Creek logo.png' },
  musso: { src: '/Brands Logo/Musso logo.png' },
  nilfisk: { src: '/Brands Logo/Nilfisk logo.png' },
  omcan: { src: '/Brands Logo/omcan_logo.png' },
  pacojet: { src: '/Brands Logo/Pacojet logo.svg' },
  potis: { src: '/Brands Logo/Potis logo.png' },
  santos: { src: '/Brands Logo/Santos logo.png' },
  'southern-pride': { src: '/Brands Logo/Southern Pride logo.svg', invertOnLight: true },
  stagionello: { src: '/Brands Logo/Stagionello logo.svg' },
  trento: { src: '/Brands Logo/Trento logo.svg', invertOnLight: true },
  turbovac: { src: '/Brands Logo/Turbovac logo.png' },
  ugolini: { src: '/Brands Logo/Ugolini logo.svg' },
  unox: { src: '/Brands Logo/UNOX_Logo.png' },
  valoriani: { src: '/Brands Logo/Valoriani logo.svg', darkBg: true },
  zumoval: { src: '/Brands Logo/Zumoval logo.svg' },
};

export function getBrandLogo(slug: string): BrandLogoEntry | null {
  return BRAND_LOGOS[slug] ?? null;
}
