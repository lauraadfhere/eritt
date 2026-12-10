import { notFound } from "next/navigation";

// Dynamic so unmatched paths produce a real 404 status (not a prerendered
// not-found page served with 200).
export const dynamic = "force-dynamic";

export default function CatchAllPage() {
  notFound();
}
