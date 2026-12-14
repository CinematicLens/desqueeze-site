import { promises as fs } from 'fs';
import path from 'path';
import { nanoid } from 'nanoid';
import type { RelayPost, RelayStore, SocialAccount } from './types';

const DATA_DIR = path.join(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'relay-store.json');

const emptyStore = (): RelayStore => ({ accounts: [], posts: [] });

async function ensureStore(): Promise<void> {
	await fs.mkdir(DATA_DIR, { recursive: true });
	try {
		await fs.access(STORE_PATH);
	} catch {
		await fs.writeFile(STORE_PATH, JSON.stringify(emptyStore(), null, 2), 'utf8');
	}
}

export async function readStore(): Promise<RelayStore> {
	await ensureStore();
	const raw = await fs.readFile(STORE_PATH, 'utf8');
	try {
		const parsed = JSON.parse(raw) as RelayStore;
		return {
			accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
			posts: Array.isArray(parsed.posts) ? parsed.posts : [],
		};
	} catch {
		return emptyStore();
	}
}

export async function writeStore(store: RelayStore): Promise<void> {
	await ensureStore();
	await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

export async function listPosts(): Promise<RelayPost[]> {
	const store = await readStore();
	return [...store.posts].sort((a, b) => {
		const aKey = a.scheduledFor || a.createdAt;
		const bKey = b.scheduledFor || b.createdAt;
		return aKey.localeCompare(bKey);
	});
}

export async function getPost(id: string): Promise<RelayPost | null> {
	const store = await readStore();
	return store.posts.find((p) => p.id === id) ?? null;
}

export async function upsertPost(input: Partial<RelayPost> & { content: string }): Promise<RelayPost> {
	const store = await readStore();
	const now = new Date().toISOString();
	if (input.id) {
		const idx = store.posts.findIndex((p) => p.id === input.id);
		if (idx >= 0) {
			const next: RelayPost = {
				...store.posts[idx],
				...input,
				updatedAt: now,
			};
			store.posts[idx] = next;
			await writeStore(store);
			return next;
		}
	}

	const post: RelayPost = {
		id: input.id || nanoid(12),
		content: input.content,
		platforms: input.platforms || [],
		accountIds: input.accountIds || [],
		status: input.status || 'draft',
		scheduledFor: input.scheduledFor ?? null,
		createdAt: now,
		updatedAt: now,
		publishedAt: input.publishedAt ?? null,
		mediaNames: input.mediaNames || [],
		error: input.error ?? null,
		results: input.results || [],
	};
	store.posts.push(post);
	await writeStore(store);
	return post;
}

export async function deletePost(id: string): Promise<boolean> {
	const store = await readStore();
	const before = store.posts.length;
	store.posts = store.posts.filter((p) => p.id !== id);
	await writeStore(store);
	return store.posts.length < before;
}

export async function listAccounts(): Promise<SocialAccount[]> {
	const store = await readStore();
	return store.accounts;
}

export async function connectAccount(
	account: Omit<SocialAccount, 'id' | 'connectedAt'> & { id?: string },
): Promise<SocialAccount> {
	const store = await readStore();
	const next: SocialAccount = {
		id: account.id || nanoid(10),
		platform: account.platform,
		handle: account.handle,
		displayName: account.displayName,
		mode: account.mode,
		connectedAt: new Date().toISOString(),
	};
	store.accounts = store.accounts.filter(
		(a) => !(a.platform === next.platform && a.handle.toLowerCase() === next.handle.toLowerCase()),
	);
	store.accounts.push(next);
	await writeStore(store);
	return next;
}

export async function disconnectAccount(id: string): Promise<boolean> {
	const store = await readStore();
	const before = store.accounts.length;
	store.accounts = store.accounts.filter((a) => a.id !== id);
	await writeStore(store);
	return store.accounts.length < before;
}
