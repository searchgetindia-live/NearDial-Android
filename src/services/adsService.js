import { Alert, Linking } from 'react-native';
import config from '../../config';

const DEFAULT_ADS_URL = 'https://ads-api.31.97.233.94.nip.io';

/**
 * Resolves a Strapi 5 / Strapi 4 image field (string URL or media object) to an absolute URL.
 */
function resolveMediaUrl(media, baseUrl) {
  if (!media) {
    return null;
  }

  let rawUrl = null;
  if (typeof media === 'string') {
    rawUrl = media.trim();
  } else if (Array.isArray(media) && media.length > 0) {
    rawUrl = media[0]?.url || media[0]?.attributes?.url || null;
  } else if (typeof media === 'object') {
    rawUrl =
      media.url ||
      media?.data?.attributes?.url ||
      media?.data?.[0]?.attributes?.url ||
      null;
  }

  if (!rawUrl || rawUrl.toLowerCase() === 'url') {
    return null;
  }

  if (/^https?:\/\//i.test(rawUrl)) {
    return rawUrl;
  }

  const normalizedPath = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  return `${baseUrl}${normalizedPath}`;
}

/**
 * Returns today's local date formatted as YYYY-MM-DD for date-string comparisons.
 */
function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a Strapi ad record is active, unpaused, and not expired.
 */
function isAdActive(attrs) {
  const status = String(attrs?.AdsStatus ?? 'active').trim().toLowerCase();
  if (status !== 'active') {
    return false;
  }

  const paused = attrs?.IsPaused;
  if (paused === true || String(paused).trim().toLowerCase() === 'true') {
    return false;
  }

  if (attrs?.ExpiryDate) {
    const expiryStr = String(attrs.ExpiryDate).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(expiryStr) && expiryStr < getTodayDateString()) {
      return false;
    }
  }

  return true;
}

function normalizeOptionalString(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).trim();
}

/**
 * Fetches and normalizes active ad campaigns from the Strapi 5 ad-collections API.
 */
export async function fetchActiveAds() {
  const baseUrl = (config?.ADS_STRAPI_URL || DEFAULT_ADS_URL).replace(/\/+$/, '');
  const token = config?.ADS_API_TOKEN;

  const headers = {
    Accept: 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `${baseUrl}/api/ad-collections?populate=*&pagination[pageSize]=100`,
    { method: 'GET', headers }
  );

  if (!response.ok) {
    throw new Error(`Failed to load ads (HTTP ${response.status})`);
  }

  const json = await response.json();
  const items = Array.isArray(json?.data) ? json.data : [];

  return items
    .map(item => {
      const attrs = item?.attributes || item;
      return {
        id: item?.id ?? attrs?.id,
        documentId: item?.documentId || attrs?.documentId || String(item?.id ?? ''),
        businessName: String(attrs?.BusinessName || '').trim() || 'Promoted Business',
        adsownname: normalizeOptionalString(
          attrs?.adsownname ?? attrs?.AdsOwnName ?? attrs?.adsOwnName
        ),
        description: normalizeOptionalString(
          attrs?.description ?? attrs?.Description
        ),
        whatsappNumber: attrs?.WhatsAppNumber ? String(attrs.WhatsAppNumber).trim() : '',
        postBanner: resolveMediaUrl(attrs?.PostBanner, baseUrl),
        footerBanner: resolveMediaUrl(attrs?.FooterBanner, baseUrl),
        websiteUrl: String(attrs?.WebsiteUrl || '').trim(),
        state: String(attrs?.State || '').trim(),
        district: String(attrs?.District || '').trim(),
        subDistrict: String(attrs?.SubDistrict || '').trim(),
        area: String(attrs?.Area || '').trim(),
        adsStatus: attrs?.AdsStatus || 'active',
        isPaused: attrs?.IsPaused,
        expiryDate: attrs?.ExpiryDate || null,
      };
    })
    .filter(ad => isAdActive({ AdsStatus: ad.adsStatus, IsPaused: ad.isPaused, ExpiryDate: ad.expiryDate }));
}

/**
 * Opens WhatsApp chat for the promoted business, falling back to wa.me web link.
 */
export async function openWhatsAppChat(phoneNumber, businessName) {
  const digits = String(phoneNumber || '').replace(/\D/g, '');
  if (!digits) {
    Alert.alert('Unavailable', 'WhatsApp number is not available for this promotion.');
    return;
  }

  const fullNumber = digits.length === 10 ? `91${digits}` : digits;
  const message = businessName
    ? `Hi, I saw your promotion for ${businessName} on NearDial.`
    : 'Hi, I saw your promotion on NearDial.';
  const encodedText = encodeURIComponent(message);

  const appUrl = `whatsapp://send?phone=${fullNumber}&text=${encodedText}`;
  const webUrl = `https://wa.me/${fullNumber}?text=${encodedText}`;

  try {
    const canOpenApp = await Linking.canOpenURL(appUrl);
    if (canOpenApp) {
      await Linking.openURL(appUrl);
      return;
    }
  } catch (e) {
    // Fallback to wa.me below
  }

  try {
    await Linking.openURL(webUrl);
  } catch (error) {
    Alert.alert('WhatsApp Error', 'Could not open WhatsApp on this device.');
  }
}

/**
 * Opens the device phone dialer using the promoted business phone number.
 */
export async function openPhoneCall(phoneNumber) {
  const digits = String(phoneNumber || '').replace(/\D/g, '');
  if (!digits) {
    Alert.alert('Unavailable', 'Phone number is not available for this promotion.');
    return;
  }

  try {
    await Linking.openURL(`tel:${digits}`);
  } catch (error) {
    Alert.alert('Call Error', 'Could not open the phone dialer on this device.');
  }
}

/**
 * Filters and ranks active ads by selected location hierarchy (State -> District -> SubDistrict -> Area).
 * Ads targeting a broader parent level (empty sub-fields) still match child selections unless a different sibling is specified.
 */
export function matchAdsByLocation(ads, location = {}) {
  if (!Array.isArray(ads) || ads.length === 0) {
    return [];
  }

  const targetState = (location.state || '').trim().toUpperCase();
  const targetDistrict = (location.district || '').trim().toUpperCase();
  const targetSubDistrict = (location.subDistrict || '').trim().toUpperCase();
  const targetArea = (location.area || '').trim().toUpperCase();

  if (!targetState) {
    return ads;
  }

  const matched = [];

  for (const ad of ads) {
    const adState = (ad.state || '').trim().toUpperCase();
    const adDistrict = (ad.district || '').trim().toUpperCase();
    const adSubDistrict = (ad.subDistrict || '').trim().toUpperCase();
    const adArea = (ad.area || '').trim().toUpperCase();

    if (adState && adState !== targetState) {
      continue;
    }
    if (targetDistrict && adDistrict && adDistrict !== targetDistrict) {
      continue;
    }
    if (targetSubDistrict && adSubDistrict && adSubDistrict !== targetSubDistrict) {
      continue;
    }
    if (targetArea && adArea && adArea !== targetArea) {
      continue;
    }

    let score = 0;
    if (adState && adState === targetState) {
      score += 1;
    }
    if (targetDistrict && adDistrict === targetDistrict) {
      score += 2;
    }
    if (targetSubDistrict && adSubDistrict === targetSubDistrict) {
      score += 4;
    }
    if (targetArea && adArea === targetArea) {
      score += 8;
    }

    matched.push({ ad, score });
  }

  matched.sort((a, b) => b.score - a.score);
  return matched.map(entry => entry.ad);
}
