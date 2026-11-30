import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Masthead } from "@/components/Masthead";
import { SatireBanner } from "@/components/SatireBanner";

export default function NotFound() {
  return (
    <>
    <SatireBanner />
    <Masthead />
    <main className="flex-1 py-20 text-center">
      <h1 className="font-display text-4xl">Page Missing, Presumed On Visa Run</h1>
      <p className="mt-4 font-ui text-muted">
        We couldn&apos;t find that page. <Link href="/" className="underline">Back to the front page</Link>.
      </p>
    </main>
    <Footer />
    </>
  );
}
