import Link from "next/link";
import { tripGuides, tripGuideSlugs, type TripGuideSlug } from "@/lib/trip-guides";

export function TripGuideLinks({ exclude }: { exclude?: TripGuideSlug }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tripGuideSlugs.filter((slug) => slug !== exclude).map((slug) => (
        <li key={slug}>
          <Link href={`/ski-trip/${slug}`} className="block h-full rounded-xl border bg-card p-4 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="font-semibold">{tripGuides[slug].label}</span>
            <span className="mt-1 block text-sm leading-6 text-muted-foreground">{tripGuides[slug].description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
