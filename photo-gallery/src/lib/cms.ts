export const CMS_ORIGIN = 'https://dev-cs-5513-week-11.pantheonsite.io';

export type CmsKind = 'recipe' | 'restaurant' | 'chef';

export const collections: Record<
  CmsKind,
  { title: string; singular: string; path: string; lede: string; sqlPath: string }
> = {
  recipe: {
    title: 'Recipes',
    singular: 'Recipe',
    path: 'recipes',
    lede: 'Cuisine, prep time, servings, difficulty, and a photo. Live from the recipe post type.',
    sqlPath: '/wp-json/twentytwentyone-child/v1/recipes',
  },
  restaurant: {
    title: 'Rooms',
    singular: 'Restaurant',
    path: 'restaurants',
    lede: 'Neighborhood, price, specialty, seating, and a photo from the restaurant post type.',
    sqlPath: '/wp-json/twentytwentyone-child/v1/restaurants',
  },
  chef: {
    title: 'Cooks',
    singular: 'Chef',
    path: 'chefs',
    lede: 'Specialty, experience, origin, signature dish, and a photo from the chef post type.',
    sqlPath: '/wp-json/twentytwentyone-child/v1/chefs',
  },
};

const FIELD_LABELS: Record<string, string> = {
  cuisine: 'Cuisine',
  prep_time: 'Prep Time',
  servings: 'Servings',
  difficulty: 'Difficulty',
  neighborhood: 'Neighborhood',
  price: 'Price',
  specialty: 'Specialty',
  seating: 'Seating',
  experience: 'Experience',
  origin: 'Origin',
  signature_dish: 'Signature Dish',
  photo: 'Photo',
};

const PLATES: Record<string, string> = {
  '41': '/plates/pasta.jpg',
  '42': '/plates/tacos.jpg',
  '43': '/plates/miso.jpg',
  '45': '/plates/harbor.jpg',
  '46': '/plates/mesa.jpg',
  '47': '/plates/noodles.jpg',
  '48': '/plates/amara.jpg',
  '49': '/plates/luis.jpg',
  '50': '/plates/hana.jpg',
};

export interface CmsField {
  key: string;
  label: string;
  value: string;
  imageUrl?: string;
}

export interface CmsEntry {
  id: string;
  kind: CmsKind;
  title: string;
  html: string;
  date: string;
  fields: CmsField[];
  imageUrl?: string;
}

interface AcfSource {
  label?: string;
  type?: string;
  value?: unknown;
  formatted_value?: unknown;
}

interface WpPost {
  id: number;
  date?: string;
  title?: { rendered?: string };
  content?: { rendered?: string };
  acf?: unknown;
}

interface SqlPost {
  ID: string | number;
  post_title?: string;
  post_content?: string;
  post_date?: string;
  acf_fields?: string;
}

const cache = new Map<CmsKind, CmsEntry[]>();

export function kindFromPath(path: string | undefined): CmsKind | undefined {
  if (path === 'recipes' || path === 'recipe') return 'recipe';
  if (path === 'restaurants' || path === 'restaurant') return 'restaurant';
  if (path === 'chefs' || path === 'chef') return 'chef';
  return undefined;
}

export function formatDate(value: string): string {
  if (!value) return '';
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function decodeHtml(value: string): string {
  if (typeof document === 'undefined') {
    return value
      .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'");
  }
  const el = document.createElement('textarea');
  el.innerHTML = value;
  return el.value;
}

export function readableHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '');
}

export function parseAcfFields(value: string): Record<string, string> {
  if (!value || typeof value !== 'string') return {};
  const wrapped = `{"${value}"}`;
  const jsonText = wrapped.replaceAll(',', '","').replaceAll(':', '":"');
  try {
    const parsed = JSON.parse(jsonText) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
  } catch {
    return {};
  }
  return {};
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return undefined;
}

function labelFromKey(key: string): string {
  return FIELD_LABELS[key] || key.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function urlFromUnknown(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const match = trimmed.match(/src=["']([^"']+)["']/i);
    return match?.[1];
  }
  const record = asRecord(value);
  if (!record) return undefined;
  for (const key of ['url', 'source_url', 'src']) {
    const found = urlFromUnknown(record[key]);
    if (found) return found;
  }
  const sizes = asRecord(record.sizes);
  if (sizes) {
    for (const key of ['large', 'medium_large', 'medium', 'thumbnail']) {
      const found = urlFromUnknown(sizes[key]);
      if (found) return found;
    }
  }
  return undefined;
}

function mediaIdFromUnknown(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return value;
  if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
  const record = asRecord(value);
  if (!record) return undefined;
  return mediaIdFromUnknown(record.id ?? record.ID);
}

function isImageField(key: string, type: string, raw: unknown): boolean {
  if (type === 'image' || type === 'file') return true;
  if (key === 'photo' || key === 'image' || key === 'picture') return true;
  const record = asRecord(raw);
  return record?.type === 'image' && typeof record.url === 'string';
}

export function fieldsFromAcf(acf: unknown): {
  fields: CmsField[];
  imageUrl?: string;
  mediaIds: number[];
} {
  const record = asRecord(acf) ?? {};
  const fields: CmsField[] = [];
  let imageUrl: string | undefined;
  const mediaIds: number[] = [];

  for (const [key, raw] of Object.entries(record)) {
    if (key.endsWith('_source')) continue;
    const source = asRecord(record[`${key}_source`]) as AcfSource | undefined;
    const label = source?.label || labelFromKey(key);
    const type = source?.type || '';
    if (!isImageField(key, type, raw)) {
      if (typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean') {
        const value = String(raw).trim();
        if (value) fields.push({ key, label, value });
      }
      continue;
    }

    const direct = urlFromUnknown(raw) || urlFromUnknown(source?.value) || urlFromUnknown(source?.formatted_value);
    if (direct) {
      imageUrl = imageUrl ?? direct;
      fields.push({ key, label, value: label, imageUrl: direct });
      continue;
    }

    const mediaId = mediaIdFromUnknown(raw) || mediaIdFromUnknown(source?.value);
    if (mediaId) {
      mediaIds.push(mediaId);
      fields.push({ key, label, value: label });
    }
  }

  return { fields, imageUrl, mediaIds };
}

function plateFor(id: string, kind: CmsKind): string | undefined {
  return PLATES[id] || (kind === 'recipe' ? '/plates/pasta.jpg' : undefined);
}

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`WordPress returned ${response.status}`);
  }
  return response.json();
}

async function resolveMediaUrl(id: number): Promise<string | undefined> {
  try {
    const json = (await fetchJson(`${CMS_ORIGIN}/wp-json/wp/v2/media/${id}`)) as {
      source_url?: string;
    };
    return json.source_url;
  } catch {
    return undefined;
  }
}

function freshStamp(): number {
  return Math.floor(Date.now() / 60000);
}

async function loadFromRest(kind: CmsKind): Promise<CmsEntry[]> {
  const json = await fetchJson(`${CMS_ORIGIN}/wp-json/wp/v2/${kind}?per_page=20&fresh=${freshStamp()}`);
  if (!Array.isArray(json)) {
    throw new Error('WordPress did not return a list');
  }

  const entries = await Promise.all(
    (json as WpPost[]).map(async (post) => {
      const parsed = fieldsFromAcf(post.acf);
      let imageUrl = parsed.imageUrl;
      if (!imageUrl && parsed.mediaIds[0]) {
        imageUrl = await resolveMediaUrl(parsed.mediaIds[0]);
        const pending = parsed.fields.find((field) => field.key === 'photo' && !field.imageUrl);
        if (pending && imageUrl) pending.imageUrl = imageUrl;
      }
      const id = String(post.id);
      return {
        id,
        kind,
        title: decodeHtml(post.title?.rendered || 'Untitled'),
        html: readableHtml(post.content?.rendered || ''),
        date: post.date || '',
        fields: parsed.fields,
        imageUrl: imageUrl || plateFor(id, kind),
      } satisfies CmsEntry;
    }),
  );

  entries.sort((a, b) => a.title.localeCompare(b.title));
  return entries;
}

async function loadFromSql(kind: CmsKind): Promise<CmsEntry[]> {
  const json = await fetchJson(`${CMS_ORIGIN}${collections[kind].sqlPath}?fresh=${freshStamp()}`);
  if (!Array.isArray(json)) {
    throw new Error('The custom JSON route did not return a list');
  }

  const entries = await Promise.all(
    (json as SqlPost[]).map(async (post) => {
      const rawFields = parseAcfFields(post.acf_fields || '');
      const fields: CmsField[] = [];
      let imageUrl: string | undefined;
      for (const [key, value] of Object.entries(rawFields)) {
        if (key === 'photo' && /^\d+$/.test(value)) {
          imageUrl = await resolveMediaUrl(Number(value));
          fields.push({ key, label: 'Photo', value: 'Photo', imageUrl });
          continue;
        }
        if (key === 'photo' && /^https?:\/\//i.test(value)) {
          imageUrl = value;
          fields.push({ key, label: 'Photo', value: 'Photo', imageUrl });
          continue;
        }
        fields.push({ key, label: labelFromKey(key), value });
      }
      const id = String(post.ID);
      return {
        id,
        kind,
        title: decodeHtml(post.post_title || 'Untitled'),
        html: readableHtml(post.post_content || ''),
        date: post.post_date || '',
        fields,
        imageUrl: imageUrl || plateFor(id, kind),
      } satisfies CmsEntry;
    }),
  );

  entries.sort((a, b) => a.title.localeCompare(b.title));
  return entries;
}

export async function loadEntries(kind: CmsKind, force = false): Promise<CmsEntry[]> {
  if (!force && cache.has(kind)) {
    return cache.get(kind)!;
  }

  let entries: CmsEntry[];
  try {
    entries = await loadFromRest(kind);
  } catch {
    entries = await loadFromSql(kind);
  }
  cache.set(kind, entries);
  return entries;
}

export async function loadEntry(kind: CmsKind, id: string, force = false): Promise<CmsEntry | undefined> {
  const entries = await loadEntries(kind, force);
  return entries.find((entry) => entry.id === id);
}
