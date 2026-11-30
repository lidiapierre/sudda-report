import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: satirical news from Sri Lanka`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
        <div style={{ width: 140, height: 140, borderRadius: 70, background: "#e8a33d", display: "flex" }} />
        <div style={{ fontSize: 28, letterSpacing: 12, marginTop: 28 }}>THE</div>
        <div style={{ fontSize: 110, fontWeight: 800, display: "flex" }}>
          <span style={{ color: "#7a1f2b", fontStyle: "italic" }}>Sudda</span>&nbsp;Report
        </div>
        <div style={{ fontSize: 30, color: "#5f564f", marginTop: 12 }}>Satire. Every story is made up.</div>
      </div>
    ),
    size,
  );
}
