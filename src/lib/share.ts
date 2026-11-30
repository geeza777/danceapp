import { Platform } from 'react-native';

export function bookingUrl(slug: string) {
  const origin = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : 'https://ovila.io';
  return `${origin}/${slug}`;
}

export function embedCode(slug: string) {
  return `<iframe src="${bookingUrl(slug)}?embed=1" style="width:100%;min-height:760px;border:0;border-radius:24px" title="Book a lesson"></iframe>`;
}

export async function copy(text: string) {
  try {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  return false;
}
