import Logo from "@/components/Logo";

// Route-transition loader — branded, lightweight, shown while the server
// renders the next page.
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid min-h-[60dvh] place-items-center bg-white">
      <div className="flex flex-col items-center gap-5">
        <span className="animate-pulse">
          <Logo />
        </span>
        <span className="relative h-1.5 w-44 overflow-hidden rounded-full bg-ink/10" aria-hidden>
          <span className="absolute inset-y-0 w-1/3 animate-[loading-slide_1.1s_ease-in-out_infinite] rounded-full bg-sun" />
        </span>
        <style>{`@keyframes loading-slide { 0% { inset-inline-start: -33%; } 50% { inset-inline-start: 33%; } 100% { inset-inline-start: 100%; } }`}</style>
      </div>
    </div>
  );
}
