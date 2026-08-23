import { PARSE_SERVER_URL, PROJECT_CLASS, parseHeaders, slugify } from "./config";

export type Project = {
	id: string;
	title: string;
	slug: string;
	company: string;
	companySlug: string;
	description: string;
	website: string;
	imageUrl: string;
	status: string;
	createdAt: string;
	updatedAt: string;
};

export type ProjectInput = {
	title: string;
	company: string;
	description?: string;
	website?: string;
	imageUrl?: string;
	status?: string;
};

function mapProject(record: Record<string, unknown>): Project {
	const title = String(record.title ?? "");
	const company = String(record.company ?? "");
	return {
		id: String(record.objectId ?? ""),
		title,
		slug: String(record.slug ?? slugify(title)),
		company,
		companySlug: String(record.companySlug ?? slugify(company)),
		description: String(record.description ?? ""),
		website: String(record.website ?? ""),
		imageUrl: String(record.imageUrl ?? ""),
		status: String(record.status ?? "published"),
		createdAt: String(record.createdAt ?? ""),
		updatedAt: String(record.updatedAt ?? ""),
	};
}

export function projectCompanies(projects: Project[]) {
	const map = new Map<string, { name: string; slug: string; count: number; website: string }>();
	for (const project of projects) {
		const name = project.company.trim() || "Independent";
		const slug = project.companySlug || slugify(name);
		const existing = map.get(slug);
		if (existing) {
			existing.count += 1;
			if (!existing.website && project.website) existing.website = project.website;
		} else {
			map.set(slug, { name, slug, count: 1, website: project.website });
		}
	}
	return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getProjects(): Promise<Project[]> {
	const url = new URL(`${PARSE_SERVER_URL}/classes/${PROJECT_CLASS}`);
	url.searchParams.set("order", "-createdAt");
	url.searchParams.set("limit", "500");

	try {
		const response = await fetch(url.toString(), {
			headers: parseHeaders(),
			cache: "no-store",
		});
		if (!response.ok) return [];
		const body = await response.json();
		return ((body?.results as Record<string, unknown>[]) ?? []).map(mapProject);
	} catch {
		return [];
	}
}

export async function createProject(
	data: ProjectInput,
	sessionToken?: string
): Promise<string> {
	const title = data.title.trim();
	const company = data.company.trim();
	if (!title) throw new Error("Title is required.");
	if (!company) throw new Error("Company is required.");

	const payload = {
		title,
		slug: slugify(title),
		company,
		companySlug: slugify(company),
		description: data.description?.trim() ?? "",
		website: data.website?.trim() ?? "",
		imageUrl: data.imageUrl?.trim() ?? "",
		status: data.status ?? "published",
	};

	const response = await fetch(`${PARSE_SERVER_URL}/classes/${PROJECT_CLASS}`, {
		method: "POST",
		headers: parseHeaders(sessionToken),
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		const err = await response.json().catch(() => null);
		throw new Error(err?.error || "Could not create the project.");
	}

	return (await response.json()).objectId as string;
}

export async function updateProject(
	id: string,
	data: ProjectInput,
	sessionToken?: string
): Promise<void> {
	const title = data.title.trim();
	const company = data.company.trim();
	if (!title) throw new Error("Title is required.");
	if (!company) throw new Error("Company is required.");

	const payload = {
		title,
		slug: slugify(title),
		company,
		companySlug: slugify(company),
		description: data.description?.trim() ?? "",
		website: data.website?.trim() ?? "",
		imageUrl: data.imageUrl?.trim() ?? "",
		status: data.status ?? "published",
	};

	const response = await fetch(`${PARSE_SERVER_URL}/classes/${PROJECT_CLASS}/${id}`, {
		method: "PUT",
		headers: parseHeaders(sessionToken),
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		const err = await response.json().catch(() => null);
		throw new Error(err?.error || "Could not update the project.");
	}
}

export async function deleteProject(
	id: string,
	sessionToken?: string
): Promise<void> {
	const response = await fetch(`${PARSE_SERVER_URL}/classes/${PROJECT_CLASS}/${id}`, {
		method: "DELETE",
		headers: parseHeaders(sessionToken),
	});

	if (!response.ok) {
		const err = await response.json().catch(() => null);
		throw new Error(err?.error || "Could not delete the project.");
	}
}
