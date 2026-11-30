import { Footer } from "@/components/Footer";
import { Masthead } from "@/components/Masthead";
import { SatireBanner } from "@/components/SatireBanner";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SatireBanner />
      <Masthead />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <Footer />
    </>
  );
}
