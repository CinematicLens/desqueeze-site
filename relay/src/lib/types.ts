export type PlatformId =
	| 'x'
	| 'linkedin'
	| 'instagram'
	| 'facebook'
	| 'threads'
	| 'bluesky'
	| 'youtube'
	| 'tiktok';

export type PostStatus = 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed';

export type SocialAccount = {
	id: string;
	platform: PlatformId;
	handle: string;
	displayName: string;
	connectedAt: string;
	/** Demo connections do not call live APIs until real OAuth secrets are set. */
	mode: 'demo' | 'live';
};

export type RelayPost = {
	id: string;
	content: string;
	platforms: PlatformId[];
	accountIds: string[];
	status: PostStatus;
	scheduledFor: string | null;
	createdAt: string;
	updatedAt: string;
	publishedAt: string | null;
	mediaNames: string[];
	error: string | null;
	results: Array<{
		platform: PlatformId;
		ok: boolean;
		message: string;
		externalUrl?: string;
	}>;
};

export type RelayStore = {
	accounts: SocialAccount[];
	posts: RelayPost[];
};
