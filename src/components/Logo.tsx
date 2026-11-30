import Image from "next/image";
import { site } from "@/lib/site";

/**
 * Brand: "The red box". A maroon block with the name in newsprint white, closed by a saffron
 * full stop that doubles as a setting sun. See docs/brand.md. Sources live in public/brand/:
 * logo-horizontal.svg (masthead), logo-stacked.svg (square spaces), mark.svg ("S." tile for favicons and avatars).
 * The SVGs have the type outlined to paths, so the box looks identical in light and dark mode.
 */
export function Wordmark({ size = "lg" }: { size?: "lg" | "sm" }) {
  const big = size === "lg";
  return (
    <Image
      src="/brand/logo-horizontal.svg"
      alt={site.name}
      width={817}
      height={125}
      unoptimized
      priority={big}
      className={big ? "h-12 w-auto sm:h-20" : "h-8 w-auto"}
    />
  );
}

export function Mark({ className = "h-10 w-10" }: { className?: string }) {
  return <Image src="/brand/mark.svg" alt="" width={128} height={128} unoptimized className={className} />;
}
