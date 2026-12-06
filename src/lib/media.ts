// Resolves a teacher-provided URL into something the readers can display.
export type Embed =
  | { type: "youtube" | "vimeo"; src: string }
  | { type: "video"; src: string }
  | { type: "pdf"; src: string }
  | { type: "office" | "gslides" | "frame"; src: string }
  | { type: "link"; src: string };

export function resolveMedia(url: string, kind: "video" | "pdf" | "slides" | "link"): Embed {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return { type: "link", src: "#" };
  }
  if (!/^https?:$/.test(u.protocol)) return { type: "link", src: "#" };
  const host = u.hostname.replace(/^www\./, "");
  const yt = host === "youtu.be" ? u.pathname.slice(1) : host.endsWith("youtube.com") ? (u.searchParams.get("v") ?? u.pathname.match(/\/(?:embed|shorts)\/([\w-]+)/)?.[1]) : null;
  if (yt && /^[\w-]{6,20}$/.test(yt)) return { type: "youtube", src: `https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1` };
  const vimeo = host.endsWith("vimeo.com") ? u.pathname.match(/\/(\d+)/)?.[1] : null;
  if (vimeo) return { type: "vimeo", src: `https://player.vimeo.com/video/${vimeo}` };
  const path = u.pathname.toLowerCase();
  if (kind === "video" || /\.(mp4|webm|ogg|mov)$/.test(path)) return { type: "video", src: u.toString() };
  if (kind === "pdf" || path.endsWith(".pdf")) return { type: "pdf", src: u.toString() };
  if (host === "docs.google.com" && path.includes("/presentation/")) return { type: "gslides", src: u.toString().replace(/\/(edit|view|pub)[^/]*$/, "/embed") };
  if (/\.(pptx?|ppsx?|docx?|xlsx?)$/.test(path)) return { type: "office", src: `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(u.toString())}` };
  if (kind === "slides") return { type: "frame", src: u.toString() };
  return { type: "link", src: u.toString() };
}
