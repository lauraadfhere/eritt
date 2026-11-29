import Image from "next/image";

// Brand logo from public/logo.webp (transparent background).
export default function Logo({ className = "h-12 w-auto" }: { className?: string }) {
  return (
    <Image
      src="/logo.webp"
      alt="Eritt - I love English"
      width={1600}
      height={903}
      priority
      className={className}
    />
  );
}
