import { z } from 'zod';

/**
 * The addresses at which the browsers hand an answer to our own published
 * extension (identity.getRedirectURL). A browser gives an address of this kind
 * to the one extension it is made for, so it says who receives the code. The
 * extension_id parameter says nothing: whoever opens the page writes it.
 */
export const VERIFIED_REDIRECT_ORIGINS: readonly string[] = [
  // Chrome Web Store: https://<store id>.chromiumapp.org (Brave installs from it too)
  'https://kpnklgbgjkihebbieiggfeokkddjbkfb.chromiumapp.org',
  // Microsoft Edge Add-ons: the same, with the id of its own listing
  'https://jegjndonglfogpmldpmokincfecdombi.chromiumapp.org',
  // Firefox Add-ons: https://<SHA-1 of the add-on's id>.extensions.allizom.org
  // (urnetwork@bringyour.com)
  'https://741e8705f20f99b8f51f0e4996a78eedd7b9b88c.extensions.allizom.org',
];

export const extensionParamsSchema = z.object({
  extension_id: z.string().optional(),
  extension_name: z.string().min(1, 'Extension name is required'),
  extension_version: z.string().min(1, 'Extension version is required'),
  state: z.string().min(8, 'State parameter must be at least 8 characters'),
  redirect_uri: z.string().url(),
});

export type ExtensionParams = z.infer<typeof extensionParamsSchema>;

export type VerifiedReason = 'verified-address' | 'unverified';

export type ExtensionValidationResult =
  | { success: true; data: ExtensionParams; isVerified: boolean; verifiedReason: VerifiedReason }
  | { success: false; error: string };

/**
 * Whether the code goes to our own published extension, by the address the
 * browser gave it. A Chromium build that is not from a store has an address of
 * its own, and is unverified.
 */
export function isVerifiedExtension(redirectUri: string): boolean {
  try {
    return VERIFIED_REDIRECT_ORIGINS.includes(new URL(redirectUri).origin);
  } catch {
    return false;
  }
}

const CHROME_IDENTITY_HOST_SUFFIX = '.chromiumapp.org';

/**
 * Validates that the redirect_uri supplied by the extension is a browser-managed
 * identity redirect URL. This prevents a malicious extension or web page from
 * convincing the website to send the auth code to an arbitrary location.
 */
export function isValidExtensionRedirectUri(redirectUri: string): boolean {
  try {
    const parsed = new URL(redirectUri);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();

    // Chrome identity redirect: https://<extension-id>.chromiumapp.org/...
    if (host.endsWith(CHROME_IDENTITY_HOST_SUFFIX)) return true;

    // Firefox identity redirect variants
    if (host.endsWith('.mozilla.com') || host.endsWith('.allizom.org')) return true;

    return false;
  } catch {
    return false;
  }
}

export function validateExtensionParams(
  searchParams: URLSearchParams
): ExtensionValidationResult {
  const raw = {
    extension_id: searchParams.get('extension_id') ?? undefined,
    extension_name: searchParams.get('extension_name') ?? '',
    extension_version: searchParams.get('extension_version') ?? '',
    state: searchParams.get('state') ?? '',
    redirect_uri: searchParams.get('redirect_uri') ?? '',
  };

  const result = extensionParamsSchema.safeParse(raw);

  if (!result.success) {
    return { success: false, error: result.error.issues[0]?.message ?? 'Invalid parameters' };
  }

  if (!isValidExtensionRedirectUri(result.data.redirect_uri)) {
    return { success: false, error: 'Invalid extension redirect URI' };
  }

  const isVerified = isVerifiedExtension(result.data.redirect_uri);
  const verifiedReason: VerifiedReason = isVerified ? 'verified-address' : 'unverified';

  return { success: true, data: result.data, isVerified, verifiedReason };
}

export function logExtensionAuthEvent(
  action: 'approve' | 'deny',
  extensionName: string,
  extensionVersion: string,
  isVerified: boolean
): void {
  console.warn(
    `[ExtensionAuth] action=${action} extension="${extensionName}" version="${extensionVersion}" verified=${isVerified} timestamp=${new Date().toISOString()}`
  );
}
