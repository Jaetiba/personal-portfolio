import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** The shared social card: name and role in the site's burgundy and cream. */
export function renderOg() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#5c1a2e",
          color: "#f7f3ea",
          padding: 80,
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 4, opacity: 0.8, display: "flex" }}>PORTFOLIO</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, lineHeight: 1.05, display: "flex" }}>Nifemi Adetiba</div>
          <div style={{ fontSize: 48, marginTop: 24, display: "flex" }}>Product designer</div>
        </div>
        <div style={{ height: 6, width: 160, background: "#f7f3ea", display: "flex" }} />
      </div>
    ),
    OG_SIZE,
  );
}
