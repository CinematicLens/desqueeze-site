/** Browser-only YouTube Studio upload via Google Identity Services + YouTube Data API. */

export const YT_CLIENT_ID_KEY = 'relay.youtube.clientId';
export const YT_TOKEN_KEY = 'relay.youtube.accessToken';
export const YT_TOKEN_EXP_KEY = 'relay.youtube.tokenExp';

const GIS_SRC = 'https://accounts.google.com/gsi/client';
const YT_UPLOAD_SCOPE = 'https://www.googleapis.com/auth/youtube.upload';
const YT_READONLY_SCOPE = 'https://www.googleapis.com/auth/youtube.readonly';

export type YouTubeUploadInput = {
	file: File;
	title: string;
	description: string;
	tags?: string[];
	privacyStatus: 'public' | 'unlisted' | 'private';
	/** ISO time — YouTube schedules go-live in Studio when set (requires private). */
	publishAt?: string | null;
	onProgress?: (pct: number) => void;
};

export type YouTubeUploadResult = {
	id: string;
	studioUrl: string;
	watchUrl: string;
};

declare global {
	interface Window {
		google?: {
			accounts: {
				oauth2: {
					initTokenClient: (config: {
						client_id: string;
						scope: string;
						callback: (resp: { access_token?: string; error?: string; expires_in?: number }) => void;
						error_callback?: (err: { type?: string; message?: string }) => void;
					}) => { requestAccessToken: (opts?: { prompt?: string }) => void };
					revoke: (token: string, done: () => void) => void;
				};
			};
		};
	}
}

export function getSavedClientId(): string {
	if (typeof window === 'undefined') return '';
	return (
		localStorage.getItem(YT_CLIENT_ID_KEY) ||
		process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
		''
	).trim();
}

export function saveClientId(clientId: string) {
	localStorage.setItem(YT_CLIENT_ID_KEY, clientId.trim());
}

export function getAccessToken(): string | null {
	if (typeof window === 'undefined') return null;
	const token = localStorage.getItem(YT_TOKEN_KEY);
	const exp = Number(localStorage.getItem(YT_TOKEN_EXP_KEY) || 0);
	if (!token) return null;
	if (exp && Date.now() > exp - 30_000) {
		clearAccessToken();
		return null;
	}
	return token;
}

export function clearAccessToken() {
	localStorage.removeItem(YT_TOKEN_KEY);
	localStorage.removeItem(YT_TOKEN_EXP_KEY);
}

function persistToken(accessToken: string, expiresIn = 3600) {
	localStorage.setItem(YT_TOKEN_KEY, accessToken);
	localStorage.setItem(YT_TOKEN_EXP_KEY, String(Date.now() + expiresIn * 1000));
}

export function loadGisScript(): Promise<void> {
	if (typeof window === 'undefined') return Promise.reject(new Error('Window required'));
	if (window.google?.accounts?.oauth2) return Promise.resolve();
	const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`);
	if (existing) {
		return new Promise((resolve, reject) => {
			existing.addEventListener('load', () => resolve());
			existing.addEventListener('error', () => reject(new Error('Failed to load Google Identity Services')));
			if (window.google?.accounts?.oauth2) resolve();
		});
	}
	return new Promise((resolve, reject) => {
		const script = document.createElement('script');
		script.src = GIS_SRC;
		script.async = true;
		script.onload = () => resolve();
		script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
		document.head.appendChild(script);
	});
}

/** Opens Google OAuth consent; token stays in the browser and is used to push into YouTube Studio. */
export async function connectYouTube(clientId: string): Promise<string> {
	if (!clientId.trim()) throw new Error('Google OAuth Client ID is required');
	await loadGisScript();
	if (!window.google?.accounts?.oauth2) throw new Error('Google Identity Services unavailable');

	return new Promise((resolve, reject) => {
		const client = window.google!.accounts.oauth2.initTokenClient({
			client_id: clientId.trim(),
			scope: `${YT_UPLOAD_SCOPE} ${YT_READONLY_SCOPE}`,
			callback: (resp) => {
				if (resp.error || !resp.access_token) {
					reject(new Error(resp.error || 'YouTube authorization failed'));
					return;
				}
				persistToken(resp.access_token, resp.expires_in || 3600);
				resolve(resp.access_token);
			},
			error_callback: (err) => reject(new Error(err.message || err.type || 'OAuth error')),
		});
		client.requestAccessToken({ prompt: 'consent' });
	});
}

export async function fetchChannelLabel(accessToken: string): Promise<string> {
	const res = await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', {
		headers: { Authorization: `Bearer ${accessToken}` },
	});
	if (!res.ok) {
		const text = await res.text();
		throw new Error(`Could not read YouTube channel (${res.status}): ${text.slice(0, 200)}`);
	}
	const data = (await res.json()) as { items?: Array<{ snippet?: { title?: string; customUrl?: string } }> };
	const item = data.items?.[0];
	if (!item) return 'YouTube channel';
	return item.snippet?.customUrl || item.snippet?.title || 'YouTube channel';
}

/**
 * Resumable upload straight into the signed-in channel (appears in YouTube Studio).
 * If publishAt is set, privacy is forced to private so Studio can release on schedule.
 */
export async function uploadToYouTubeStudio(input: YouTubeUploadInput): Promise<YouTubeUploadResult> {
	const token = getAccessToken();
	if (!token) throw new Error('Connect YouTube with Google OAuth first');

	const privacyStatus = input.publishAt ? 'private' : input.privacyStatus;
	const metadata = {
		snippet: {
			title: input.title.slice(0, 100),
			description: input.description.slice(0, 5000),
			tags: (input.tags || []).slice(0, 20),
			categoryId: '22',
		},
		status: {
			privacyStatus,
			selfDeclaredMadeForKids: false,
			...(input.publishAt
				? {
						publishAt: new Date(input.publishAt).toISOString(),
					}
				: {}),
		},
	};

	const initRes = await fetch(
		'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
		{
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json; charset=UTF-8',
				'X-Upload-Content-Length': String(input.file.size),
				'X-Upload-Content-Type': input.file.type || 'video/*',
			},
			body: JSON.stringify(metadata),
		},
	);

	if (!initRes.ok) {
		const text = await initRes.text();
		throw new Error(`YouTube upload init failed (${initRes.status}): ${text.slice(0, 400)}`);
	}

	const uploadUrl = initRes.headers.get('Location');
	if (!uploadUrl) throw new Error('YouTube did not return an upload URL');

	const putRes = await fetch(uploadUrl, {
		method: 'PUT',
		headers: {
			Authorization: `Bearer ${token}`,
			'Content-Type': input.file.type || 'video/*',
			'Content-Length': String(input.file.size),
		},
		body: input.file,
	});

	input.onProgress?.(100);

	if (!putRes.ok) {
		const text = await putRes.text();
		throw new Error(`YouTube upload failed (${putRes.status}): ${text.slice(0, 400)}`);
	}

	const video = (await putRes.json()) as { id?: string };
	if (!video.id) throw new Error('YouTube upload succeeded but no video id returned');

	return {
		id: video.id,
		studioUrl: `https://studio.youtube.com/video/${video.id}/edit`,
		watchUrl: `https://youtu.be/${video.id}`,
	};
}
