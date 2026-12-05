import { avatarUrl } from "@/lib/avatar";

// Clean circle avatar — the uploaded image when present, otherwise the
// platform's default pattern tile (/avatar-default.png).
export function Avatar({
  name,
  fileId,
  size = "md",
  className = "",
}: {
  name: string;
  fileId?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const dims = { sm: "size-8", md: "size-11", lg: "size-16", xl: "size-24" }[size];
  const src = avatarUrl(fileId) ?? "/avatar-default.png";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      className={`${dims} shrink-0 rounded-full bg-ink/10 object-cover ring-2 ring-white/70 ${className}`}
    />
  );
}
