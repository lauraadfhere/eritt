import Logo from "@/components/Logo";

// Route-transition loader — segmented ring spinner under the brand mark,
// shown while the server renders the next page.
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid min-h-[60dvh] place-items-center bg-white">
      <div className="flex flex-col items-center gap-6">
        <Logo />
        <svg viewBox="0 0 48 48" className="size-11 text-ink" aria-hidden>
          <g className="animate-spin" style={{ transformOrigin: "50% 50%" }}>
            {Array.from({ length: 12 }, (_, i) => (
              <line
                key={i}
                x1="24"
                y1="7"
                x2="24"
                y2="14"
                transform={`rotate(${i * 30} 24 24)`}
                stroke="currentColor"
                strokeWidth="4.5"
                strokeLinecap="round"
                opacity={0.12 + (i / 12) * 0.88}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
