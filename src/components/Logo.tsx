// Brand logo (public/Brandfinal.png — white artwork on transparency).
// `tone="ink"` inverts it to black for yellow chrome; `tone="white"` keeps it.
export default function Logo({
  className = "",
  tone = "ink",
  tagline = true,
}: {
  className?: string;
  tone?: "ink" | "white";
  tagline?: boolean;
}) {
  return (
    <span dir="ltr" className={`inline-flex flex-col leading-none ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/Brandfinal.png"
        alt="I Love English — Eritt"
        className={`h-8 w-auto object-contain ${tone === "ink" ? "invert" : ""}`}
      />
      {tagline && (
        <span className={`mt-1.5 text-[8.5px] font-bold uppercase tracking-[0.24em] ${tone === "white" ? "text-white/65" : "text-ink/70"}`}>
          I love English
        </span>
      )}
    </span>
  );
}
