export type ArticleHeading = {
	id: string;
	text: string;
	level: number;
};

export type ArticleSource = {
	href: string;
	label: string;
};

function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60);
}

function decode(text: string): string {
	return text
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Assigns stable anchor ids to article headings and returns them for the
 * jump-link nav. Both outputs come from one pass so the TOC ids always match
 * the ids rendered in the body.
 */
export function processHeadings(html: string): { html: string; headings: ArticleHeading[] } {
	const headings: ArticleHeading[] = [];
	const used = new Set<string>();

	const output = html.replace(
		/<(h[1-4])([^>]*)>([\s\S]*?)<\/\1>/gi,
		(match, tag: string, attrs: string, inner: string) => {
			const text = decode(inner);
			if (!text) return match;

			const existingId = /\sid\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1];
			let id = existingId || slugify(text) || `section-${headings.length + 1}`;

			if (used.has(id)) {
				let suffix = 2;
				while (used.has(`${id}-${suffix}`)) suffix += 1;
				id = `${id}-${suffix}`;
			}
			used.add(id);

			headings.push({ id, text, level: Number(tag[1]) });

			const nextAttrs = existingId
				? attrs.replace(/\sid\s*=\s*["'][^"']+["']/i, ` id="${id}"`)
				: `${attrs} id="${id}"`;

			return `<${tag}${nextAttrs}>${inner}</${tag}>`;
		},
	);

	return { html: output, headings };
}

export function extractSources(html: string): ArticleSource[] {
	const heading = /<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/gi;
	let match: RegExpExecArray | null;

	while ((match = heading.exec(html))) {
		const title = decode(match[1]);
		if (!/(sources|references|bibliography)/i.test(title)) continue;

		const start = heading.lastIndex;
		const nextHeading = /<h[1-4]\b/i.exec(html.slice(start));
		const section = html.slice(start, nextHeading ? start + nextHeading.index : undefined);
		const links = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
		const sources: ArticleSource[] = [];
		const seen = new Set<string>();
		let link: RegExpExecArray | null;

		while ((link = links.exec(section))) {
			const href = decode(link[1]);
			const label = decode(link[2]);
			if (!/^https?:\/\//i.test(href) || !label || seen.has(href)) continue;
			seen.add(href);
			sources.push({ href, label });
		}

		return sources;
	}

	return [];
}

