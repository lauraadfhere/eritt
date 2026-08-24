import { PARSE_SERVER_URL, parseHeaders } from './config';

export type ParseUser = {
  objectId: string;
  username: string;
  email: string;
  sessionToken: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  bio?: string;
  profilePicture?: string | { url?: string };
  [key: string]: unknown;
};

const ADMIN_EMAILS = ['belhachemiamohammed@inbox.eu'];
const ADMIN_USERNAMES = ['belhachemiamohammed', 'belhachemi_admin'];

export function isAdminUser(user: { email?: string; username?: string } | null): boolean {
  if (!user) return false;
  if (user.email && ADMIN_EMAILS.includes(user.email.toLowerCase())) return true;
  if (user.username && ADMIN_USERNAMES.includes(user.username.toLowerCase())) return true;
  return false;
}

export function userDisplayName(user: ParseUser | null): string {
  if (!user) return 'Guest';
  const full = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return full || user.displayName || user.username || 'Guest';
}

export function profilePictureUrl(user: ParseUser | null): string | undefined {
  const picture = user?.profilePicture;
  if (!picture) return undefined;
  if (typeof picture === 'string') return picture;
  return picture.url;
}

/** Parse only logs in by username, so an email attempt resolves the username first. */
export async function loginUser(emailOrUsername: string, password: string): Promise<ParseUser> {
  const attempt = async (username: string) => {
    const url = new URL(`${PARSE_SERVER_URL}/login`);
    url.searchParams.set('username', username);
    url.searchParams.set('password', password);
    return fetch(url.toString(), { method: 'GET', headers: parseHeaders() });
  };

  let response = await attempt(emailOrUsername);

  if (!response.ok && emailOrUsername.includes('@')) {
    const lookup = new URL(`${PARSE_SERVER_URL}/users`);
    lookup.searchParams.set('where', JSON.stringify({ email: emailOrUsername }));
    lookup.searchParams.set('limit', '1');

    const found = await fetch(lookup.toString(), { headers: parseHeaders() });
    const username = found.ok ? (await found.json())?.results?.[0]?.username : null;
    if (username) response = await attempt(username);
  }

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.error || 'Invalid email or password.');
  }

  return response.json();
}

export async function signupUser(
  username: string,
  password: string,
  email: string,
  role?: 'patient' | 'doctor'
): Promise<ParseUser> {
  const body: Record<string, unknown> = { username, password, email };
  if (role) {
    body.role = role;
  }

  const response = await fetch(`${PARSE_SERVER_URL}/users`, {
    method: 'POST',
    headers: parseHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.error || 'Could not create that account.');
  }

  const created = await response.json();
  return { username, email, ...created };
}

export type ProfileUpdates = {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  bio?: string;
  profilePictureUrl?: string;
};

function profilePicturePayload(url: string) {
  const name = url.split('/').pop()?.split('?')[0] || 'profile.png';
  return {
    __type: 'File',
    name,
    url,
  };
}

export async function updateUserProfile(
  user: ParseUser,
  updates: ProfileUpdates
): Promise<ParseUser> {
  const body: Record<string, unknown> = {
    firstName: updates.firstName?.trim() ?? '',
    lastName: updates.lastName?.trim() ?? '',
    displayName: updates.displayName?.trim() ?? '',
    bio: updates.bio?.trim() ?? '',
  };

  if (updates.profilePictureUrl) {
    body.profilePicture = profilePicturePayload(updates.profilePictureUrl);
  }

  const response = await fetch(`${PARSE_SERVER_URL}/users/${user.objectId}`, {
    method: 'PUT',
    headers: parseHeaders(user.sessionToken),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.error || 'Could not save your profile.');
  }

  const next: ParseUser = {
    ...user,
    firstName: updates.firstName?.trim(),
    lastName: updates.lastName?.trim(),
    displayName: updates.displayName?.trim(),
    bio: updates.bio?.trim(),
  };

  if (updates.profilePictureUrl) {
    next.profilePicture = updates.profilePictureUrl;
  }

  return next;
}

export async function fetchCurrentUser(sessionToken: string): Promise<ParseUser | null> {
  try {
    const response = await fetch(`${PARSE_SERVER_URL}/users/me`, {
      headers: parseHeaders(sessionToken),
      cache: 'no-store',
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
