export const STORAGE_KEY = 'mona-bookmarks';
export const COUNTER_KEY = 'mona-bookmarks-counter';

export type Bookmark = {
  url: string;
  slug: string;
};

export function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error('Enter a URL');
  }

  const withProtocol = /^[a-z][a-z\d+\-.]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  const url = new URL(withProtocol);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Enter an http or https URL');
  }

  return url.href;
}

export function toBase62(value: number): string {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (!Number.isSafeInteger(value) || value < 0) {
    return '0';
  }
  if (value === 0) {
    return '0';
  }

  let result = '';
  let remainder = value;
  while (remainder > 0) {
    result = alphabet[remainder % 62] + result;
    remainder = Math.floor(remainder / 62);
  }
  return result;
}

export function nextSlug(counter: number): string {
  return `mona-${toBase62(counter)}`;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

export function parseStoredBookmarks(value: string | null): Bookmark[] {
  if (!value) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item): item is Bookmark => {
      if (typeof item !== 'object' || item === null) {
        return false;
      }
      const candidate = item as Record<string, unknown>;
      return typeof candidate.url === 'string'
        && typeof candidate.slug === 'string'
        && candidate.url.length > 0
        && candidate.slug.length > 0;
    });
  } catch {
    return [];
  }
}
