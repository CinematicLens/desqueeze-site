'use client';

import { useEffect, useState } from 'react';
import { Clapperboard, ExternalLink, LogOut, Upload } from 'lucide-react';
import {
	clearAccessToken,
	connectYouTube,
	fetchChannelLabel,
	getAccessToken,
	getSavedClientId,
	saveClientId,
	uploadToYouTubeStudio,
} from '@/lib/youtubeClient';

export function YouTubeStudioPanel() {
	const [clientId, setClientId] = useState('');
	const [connected, setConnected] = useState(false);
	const [channel, setChannel] = useState('');
	const [file, setFile] = useState<File | null>(null);
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [privacyStatus, setPrivacyStatus] = useState<'public' | 'unlisted' | 'private'>('private');
	const [publishAt, setPublishAt] = useState('');
	const [busy, setBusy] = useState(false);
	const [status, setStatus] = useState('');
	const [resultUrl, setResultUrl] = useState('');

	useEffect(() => {
		const saved = getSavedClientId();
		setClientId(saved);
		const token = getAccessToken();
		setConnected(Boolean(token));
		if (token) {
			void fetchChannelLabel(token)
				.then(setChannel)
				.catch(() => setChannel('Connected'));
		}
	}, []);

	async function onConnect() {
		setBusy(true);
		setStatus('');
		setResultUrl('');
		try {
			saveClientId(clientId);
			const token = await connectYouTube(clientId);
			setConnected(true);
			const label = await fetchChannelLabel(token);
			setChannel(label);
			setStatus('Connected. Uploads go straight into this channel’s YouTube Studio.');
		} catch (e) {
			setConnected(false);
			setStatus(e instanceof Error ? e.message : 'OAuth failed');
		} finally {
			setBusy(false);
		}
	}

	function onDisconnect() {
		clearAccessToken();
		setConnected(false);
		setChannel('');
		setStatus('Disconnected from YouTube.');
	}

	async function onUpload(e: React.FormEvent) {
		e.preventDefault();
		if (!file) return;
		setBusy(true);
		setStatus('Uploading to YouTube Studio…');
		setResultUrl('');
		try {
			const result = await uploadToYouTubeStudio({
				file,
				title: title || file.name.replace(/\.[^.]+$/, ''),
				description,
				privacyStatus,
				publishAt: publishAt ? new Date(publishAt).toISOString() : null,
			});
			setStatus(`Uploaded. Video id ${result.id}`);
			setResultUrl(result.studioUrl);
		} catch (err) {
			setStatus(err instanceof Error ? err.message : 'Upload failed');
		} finally {
			setBusy(false);
		}
	}

	return (
		<div className="space-y-6">
			<div>
				<p className="text-xs font-semibold tracking-[0.18em] text-red-300">YOUTUBE STUDIO</p>
				<h1 className="brand-font mt-2 text-3xl text-white sm:text-4xl">OAuth → push into Studio</h1>
				<p className="mt-2 max-w-2xl text-sm text-white/60">
					Sign in with Google in the browser, then upload a video directly to your YouTube channel. It appears in{' '}
					<span className="text-white/80">YouTube Studio</span>. Optional schedule uses YouTube’s own{' '}
					<code className="text-cyan-200">publishAt</code> (no Relay server required for the push).
				</p>
			</div>

			<div className="panel rounded-2xl p-5 sm:p-6">
				<label className="block text-sm font-semibold text-white">
					Google OAuth Client ID
					<input
						value={clientId}
						onChange={(e) => setClientId(e.target.value)}
						placeholder="123456789-abc.apps.googleusercontent.com"
						className="mt-2 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-300/30"
					/>
				</label>
				<p className="mt-2 text-xs text-white/45">
					Create an OAuth Web client in Google Cloud, enable YouTube Data API v3, add this site’s origin to Authorized JavaScript
					origins.
				</p>
				<div className="mt-4 flex flex-wrap gap-2">
					<button
						type="button"
						disabled={busy || !clientId.trim()}
						onClick={() => void onConnect()}
						className="inline-flex items-center gap-2 rounded-md bg-[#ff0033] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
					>
						<Clapperboard className="h-4 w-4" />
						{connected ? 'Re-authorize YouTube' : 'Connect YouTube (OAuth)'}
					</button>
					{connected ? (
						<button
							type="button"
							onClick={onDisconnect}
							className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-sm text-white/70 hover:bg-white/5"
						>
							<LogOut className="h-4 w-4" />
							Disconnect
						</button>
					) : null}
				</div>
				{connected ? (
					<p className="mt-3 text-sm text-emerald-300">Signed in as {channel || 'YouTube channel'}</p>
				) : null}
			</div>

			<form onSubmit={onUpload} className="panel grid gap-4 rounded-2xl p-5 sm:p-6 lg:grid-cols-2">
				<label className="text-sm text-white/70 lg:col-span-2">
					Video file
					<input
						required
						type="file"
						accept="video/*"
						onChange={(e) => setFile(e.target.files?.[0] || null)}
						className="mt-2 block w-full text-sm text-white/80 file:mr-3 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white"
					/>
				</label>
				<label className="text-sm text-white/70">
					Title
					<input
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						placeholder="Episode title"
						className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white"
					/>
				</label>
				<label className="text-sm text-white/70">
					Visibility
					<select
						value={privacyStatus}
						onChange={(e) => setPrivacyStatus(e.target.value as typeof privacyStatus)}
						disabled={Boolean(publishAt)}
						className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white disabled:opacity-60"
					>
						<option value="private">Private</option>
						<option value="unlisted">Unlisted</option>
						<option value="public">Public</option>
					</select>
				</label>
				<label className="text-sm text-white/70 lg:col-span-2">
					Description
					<textarea
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						rows={4}
						className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white"
					/>
				</label>
				<label className="text-sm text-white/70 lg:col-span-2">
					Schedule in YouTube Studio (optional)
					<input
						type="datetime-local"
						value={publishAt}
						onChange={(e) => setPublishAt(e.target.value)}
						className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white"
					/>
					<span className="mt-1 block text-xs text-white/45">
						Uses YouTube <code className="text-cyan-200">publishAt</code>. Video uploads now as private; Studio releases it at this
						time.
					</span>
				</label>
				<div className="lg:col-span-2">
					<button
						type="submit"
						disabled={busy || !connected || !file}
						className="inline-flex items-center gap-2 rounded-md bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-black disabled:opacity-40"
					>
						<Upload className="h-4 w-4" />
						Push to YouTube Studio
					</button>
				</div>
			</form>

			{status ? <p className="text-sm text-white/75">{status}</p> : null}
			{resultUrl ? (
				<a
					href={resultUrl}
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:underline"
				>
					Open in YouTube Studio
					<ExternalLink className="h-4 w-4" />
				</a>
			) : null}
		</div>
	);
}
