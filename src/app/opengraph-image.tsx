import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: satirical news from Sri Lanka`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/brand/logo-stacked.svg"));
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#fbf7ef",
          color: "#1b1715",
          borderTop: "24px solid #7a1f2b",
        }}
      >
        <img src={logoSrc} width={399} height={324} alt="" />
        <div style={{ fontSize: 36, color: "#5f564f", marginTop: 32, fontStyle: "italic" }}>{site.tagline}</div>
        <div style={{ fontSize: 22, color: "#7a1f2b", marginTop: 14, letterSpacing: 4 }}>SATIRE · EVERY STORY IS MADE UP</div>
      </div>
    ),
    size,
  );
}
