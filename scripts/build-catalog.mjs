import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const XLSX_PATH = path.join(ROOT, 'Equipment_Master_Catalog_Website_v2 (1).xlsx');
const OUT_DIR = path.join(ROOT, 'src', 'data');

// Strict client-approved manufacturer whitelist (22 manufacturers from Master sheet)
const APPROVED_MANUFACTURERS = new Set([
  'Alfa',
  'Broaster',
  'Bunn',
  'CMA Dishmachines',
  'Kromo',
  'Manconi',
  'Meadow Creek',
  'Musso',
  'Nilfisk',
  'Omas',
  'Omcan',
  'Pacojet',
  'Potis',
  'Santos',
  'Southern Pride',
  'Stagionello',
  'Trento',
  'Turbovac',
  'Ugolini',
  'Unox',
  'Valoriani',
  'Zumoval',
]);

// Strict forbidden brand/advertiser patterns (must never appear anywhere)
const FORBIDDEN_PATTERNS = [
  /atosa/i,
  /cook[\s-]*rite/i,
  /econo[\s-]*lease/i,
];

function readZipEntry(zipBuffer, targetName) {
  // Locate End of Central Directory (0x06054b50)
  let eocdOffset = -1;
  for (let i = zipBuffer.length - 22; i >= Math.max(0, zipBuffer.length - 65557); i--) {
    if (zipBuffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error('Invalid ZIP: EOCD not found');

  const cdEntries = zipBuffer.readUInt16LE(eocdOffset + 10);
  let cdOffset = zipBuffer.readUInt32LE(eocdOffset + 16);

  for (let i = 0; i < cdEntries; i++) {
    if (zipBuffer.readUInt32LE(cdOffset) !== 0x02014b50) {
      throw new Error('Invalid Central Directory signature');
    }
    const compressionMethod = zipBuffer.readUInt16LE(cdOffset + 10);
    const compressedSize = zipBuffer.readUInt32LE(cdOffset + 20);
    const fileNameLen = zipBuffer.readUInt16LE(cdOffset + 28);
    const extraLen = zipBuffer.readUInt16LE(cdOffset + 30);
    const commentLen = zipBuffer.readUInt16LE(cdOffset + 32);
    const localHeaderOffset = zipBuffer.readUInt32LE(cdOffset + 42);
    const fileName = zipBuffer.slice(cdOffset + 46, cdOffset + 46 + fileNameLen).toString('utf8');

    if (fileName === targetName) {
      if (zipBuffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
        throw new Error('Invalid Local File Header');
      }
      const lfNameLen = zipBuffer.readUInt16LE(localHeaderOffset + 26);
      const lfExtraLen = zipBuffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + lfNameLen + lfExtraLen;
      const compressedData = zipBuffer.slice(dataStart, dataStart + compressedSize);
      if (compressionMethod === 0) return compressedData;
      if (compressionMethod === 8) return zlib.inflateRawSync(compressedData);
      throw new Error(`Unsupported compression method: ${compressionMethod}`);
    }

    cdOffset += 46 + fileNameLen + extraLen + commentLen;
  }
  return null;
}

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  reg: '®',
  trade: '™',
  copy: '©',
  deg: '°',
  times: '×',
  divide: '÷',
  plusmn: '±',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  prime: '′',
  Prime: '″',
  sup2: '²',
  sup3: '³',
  frac12: '½',
  frac14: '¼',
  frac34: '¾',
};

function decodeEntities(str) {
  if (!str) return '';
  let decoded = str;
  // Double-decode because XML may wrap HTML entities like &amp;#8211;
  for (let pass = 0; pass < 2; pass++) {
    decoded = decoded
      .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
      .replace(/&([a-zA-Z0-9]+);/g, (full, name) => NAMED_ENTITIES[name] ?? full);
  }
  return decoded.replace(/\s+/g, ' ').trim();
}

function colToIndex(colRef) {
  let idx = 0;
  for (let i = 0; i < colRef.length; i++) {
    idx = idx * 26 + (colRef.charCodeAt(i) - 64);
  }
  return idx - 1;
}

function parseSharedStrings(xmlBuf) {
  if (!xmlBuf) return [];
  const xml = xmlBuf.toString('utf8');
  const out = [];
  for (const siMatch of xml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    const parts = [];
    for (const tMatch of siMatch[1].matchAll(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/g)) {
      parts.push(decodeEntities(tMatch[1]));
    }
    out.push(parts.join(''));
  }
  return out;
}

function parseWorksheet(xmlBuf, sharedStrings) {
  const xml = xmlBuf.toString('utf8');
  const rows = [];
  for (const rowMatch of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row = [];
    for (const cellMatch of rowMatch[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)) {
      const attrs = cellMatch[1];
      const inner = cellMatch[2];
      const refM = attrs.match(/\br="([A-Z]+)\d+"/);
      const colIdx = refM ? colToIndex(refM[1]) : row.length;
      const typeM = attrs.match(/\bt="([^"]+)"/);
      const type = typeM ? typeM[1] : '';
      let val = '';
      if (type === 'inlineStr') {
        const tm = inner.match(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/);
        val = tm ? decodeEntities(tm[1]) : '';
      } else {
        const vm = inner.match(/<v>([\s\S]*?)<\/v>/);
        if (vm) {
          val = type === 's' ? (sharedStrings[Number(vm[1])] ?? '') : decodeEntities(vm[1]);
        }
      }
      row[colIdx] = val;
    }
    rows.push(row);
  }
  return rows;
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function cleanOptional(val) {
  const v = (val || '').trim();
  if (!v || v.toUpperCase() === 'N/A' || v === '-') return null;
  return v;
}

function extractTitleAndShortDesc(description, manufacturer, model, subcategory) {
  const clean = (description || '').trim();
  if (!clean) {
    return {
      title: [manufacturer, model, subcategory].filter(Boolean).join(' '),
      shortDescription: `${manufacturer} ${subcategory || 'commercial equipment'}`.trim(),
    };
  }

  // Split at structured markers like "Product Overview:", "Product Highlights:", "Key Features:"
  const markerSplit = clean.split(/\.\s+(?:Product Overview|Product Highlights|Key Features|Overview|Features|Specifications):/i);
  let candidate = markerSplit[0].trim();

  // If still very long, take first sentence
  if (candidate.length > 130) {
    const firstSentence = candidate.split(/\.\s+/)[0].trim();
    if (firstSentence.length >= 18 && firstSentence.length <= 140) {
      candidate = firstSentence;
    } else {
      candidate = candidate.slice(0, 125).replace(/\s+\S*$/, '') + '…';
    }
  }
  candidate = candidate.replace(/\.$/, '').trim();

  // Build concise short description from remainder or full clean description
  let rest = markerSplit.length > 1 ? markerSplit.slice(1).join(' ').trim() : clean;
  if (rest === candidate || rest.startsWith(candidate)) {
    rest = clean.slice(candidate.length).replace(/^[.\s:;–-]+/, '').trim() || clean;
  }
  rest = rest.replace(/^(?:Product Overview|Product Highlights|Key Features|Overview|Features):\s*/i, '').trim();
  const shortDescription =
    rest.length > 155 ? rest.slice(0, 152).replace(/\s+\S*$/, '') + '…' : rest;

  return { title: candidate, shortDescription };
}

function main() {
  if (!fs.existsSync(XLSX_PATH)) {
    throw new Error(`Catalog spreadsheet not found at ${XLSX_PATH}`);
  }

  console.log('Reading workbook:', XLSX_PATH);
  const zipBuf = fs.readFileSync(XLSX_PATH);
  const wbXml = readZipEntry(zipBuf, 'xl/workbook.xml').toString('utf8');
  const relsXml = readZipEntry(zipBuf, 'xl/_rels/workbook.xml.rels').toString('utf8');

  const relMap = new Map();
  for (const m of relsXml.matchAll(/<Relationship\s+[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g)) {
    relMap.set(m[1], m[2]);
  }

  let masterTarget = 'xl/worksheets/sheet2.xml';
  for (const m of wbXml.matchAll(/<sheet\s+[^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)) {
    if (m[1] === 'Master') {
      const t = relMap.get(m[2]);
      if (t) masterTarget = t.startsWith('/') ? t.slice(1) : `xl/${t.replace(/^xl\//, '')}`;
    }
  }

  const ssBuf = readZipEntry(zipBuf, 'xl/sharedStrings.xml');
  const sharedStrings = parseSharedStrings(ssBuf);
  const masterBuf = readZipEntry(zipBuf, masterTarget);
  const rows = parseWorksheet(masterBuf, sharedStrings);

  const headers = rows[0].map((h) => (h || '').trim());
  const col = Object.fromEntries(headers.map((h, i) => [h, i]));

  const products = [];
  const usedSlugs = new Set();
  const usedIds = new Set();
  let skippedUnauthorized = 0;

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || !r.some((c) => c && c.trim())) continue;

    const manufacturer = (r[col['Manufacturer']] || '').trim();
    if (!APPROVED_MANUFACTURERS.has(manufacturer)) {
      skippedUnauthorized++;
      continue;
    }

    const rawBlob = r.join(' ');
    if (FORBIDDEN_PATTERNS.some((rx) => rx.test(rawBlob))) {
      skippedUnauthorized++;
      continue;
    }

    const rawItem = (r[col['Item #']] || '').trim();
    const model = cleanOptional(r[col['Model']]);
    const category = (r[col['Category']] || 'Uncategorized').trim() || 'Uncategorized';
    const subcategory = (r[col['Subcategory']] || 'General').trim() || 'General';
    const description = (r[col['Description']] || '').trim();
    const size = cleanOptional(r[col['Size']]);
    const weight = cleanOptional(r[col['Weight']]);
    const powerRequirements = cleanOptional(r[col['Power Requirements']]);
    const btu = cleanOptional(r[col['BTU']]);
    const rawImg = cleanOptional(r[col['Product Image URL']]);
    const imageUrl = rawImg && /^https?:\/\//i.test(rawImg) ? rawImg : null;
    const source = cleanOptional(r[col['Source']]);
    const rawSourceUrl = cleanOptional(r[col['Source URL']]);
    const sourceUrl = rawSourceUrl && /^https?:\/\//i.test(rawSourceUrl) ? rawSourceUrl : null;

    const { title, shortDescription } = extractTitleAndShortDesc(
      description,
      manufacturer,
      model,
      subcategory
    );

    // Deterministic unique ID
    let id = rawItem && rawItem.toUpperCase() !== 'N/A' ? rawItem : `ITEM-${i + 1}`;
    if (usedIds.has(id)) {
      id = `${id}-${i + 1}`;
    }
    usedIds.add(id);

    // Deterministic unique SEO slug
    const baseSlug = slugify(`${manufacturer}-${id}-${title.slice(0, 55)}`) || slugify(`product-${i + 1}`);
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }
    usedSlugs.add(slug);

    const isEquipment =
      Boolean(powerRequirements || btu || weight) ||
      !['Smallwares', 'Cleaning Products', 'Food Products & Ingredients'].includes(category);

    products.push({
      id,
      slug,
      itemNumber: rawItem && rawItem.toUpperCase() !== 'N/A' ? rawItem : null,
      manufacturer,
      manufacturerSlug: slugify(manufacturer),
      model,
      category,
      categorySlug: slugify(category),
      subcategory,
      subcategorySlug: slugify(subcategory),
      title,
      shortDescription,
      description,
      size,
      weight,
      powerRequirements,
      btu,
      imageUrl,
      source,
      sourceUrl,
      isEquipment,
    });
  }

  // Build metadata (categories excluding Uncategorized, subcategories, manufacturers)
  const catMap = new Map();
  const mfgMap = new Map();
  let uncategorizedCount = 0;

  for (const p of products) {
    if (p.category === 'Uncategorized') {
      uncategorizedCount++;
    } else {
      if (!catMap.has(p.category)) {
        catMap.set(p.category, {
          name: p.category,
          slug: p.categorySlug,
          count: 0,
          imageUrl: null,
          subcategories: new Map(),
        });
      }
      const cat = catMap.get(p.category);
      cat.count++;
      if (!cat.imageUrl && p.imageUrl) {
        cat.imageUrl = p.imageUrl;
      }
      if (!cat.subcategories.has(p.subcategory)) {
        cat.subcategories.set(p.subcategory, {
          name: p.subcategory,
          slug: p.subcategorySlug,
          count: 0,
          imageUrl: p.imageUrl || null,
        });
      }
      const sub = cat.subcategories.get(p.subcategory);
      sub.count++;
      if (!sub.imageUrl && p.imageUrl) sub.imageUrl = p.imageUrl;
    }

    if (!mfgMap.has(p.manufacturer)) {
      mfgMap.set(p.manufacturer, {
        name: p.manufacturer,
        slug: p.manufacturerSlug,
        count: 0,
        categories: new Set(),
        sampleImageUrl: null,
      });
    }
    const mfg = mfgMap.get(p.manufacturer);
    mfg.count++;
    if (p.category !== 'Uncategorized') mfg.categories.add(p.category);
    if (!mfg.sampleImageUrl && p.imageUrl) mfg.sampleImageUrl = p.imageUrl;
  }

  const categories = [...catMap.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => ({
      name: c.name,
      slug: c.slug,
      count: c.count,
      imageUrl: c.imageUrl,
      subcategories: [...c.subcategories.values()].sort((a, b) => a.name.localeCompare(b.name)),
    }));

  const manufacturers = [...mfgMap.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((m) => ({
      name: m.name,
      slug: m.slug,
      count: m.count,
      categories: [...m.categories].sort(),
      sampleImageUrl: m.sampleImageUrl,
    }));

  // Pick diverse featured products (with images & specs across top manufacturers/categories)
  const featuredPreferredMfgs = [
    'Unox',
    'Valoriani',
    'Southern Pride',
    'Broaster',
    'Nilfisk',
    'Trento',
    'Stagionello',
    'Santos',
    'Pacojet',
    'Turbovac',
    'Alfa',
    'Omcan',
  ];
  const featuredIds = [];
  for (const mfgName of featuredPreferredMfgs) {
    const match = products.find(
      (p) =>
        p.manufacturer === mfgName &&
        p.imageUrl &&
        p.category !== 'Uncategorized' &&
        (p.powerRequirements || p.btu || p.size)
    );
    if (match) featuredIds.push(match.id);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'catalog.json'), JSON.stringify(products));
  fs.writeFileSync(
    path.join(OUT_DIR, 'catalog-meta.json'),
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        totalProducts: products.length,
        categorizedProducts: products.length - uncategorizedCount,
        uncategorizedCount,
        categories,
        manufacturers,
        featuredIds,
      },
      null,
      2
    )
  );

  console.log(`Built catalog.json: ${products.length} products (${uncategorizedCount} Uncategorized, skipped ${skippedUnauthorized})`);
  console.log(`Categories: ${categories.length}, Manufacturers: ${manufacturers.length}, Featured: ${featuredIds.length}`);
}

main();
