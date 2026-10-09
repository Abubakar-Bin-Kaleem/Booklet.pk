import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Booklet.pk — Your Digital Book Platform";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #faf6ee 0%, #f3ebda 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#4a3322",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#faf6ee",
              fontSize: 36,
            }}
          >
            📖
          </div>
          <div style={{ fontSize: 40, fontWeight: 700, color: "#4a3322" }}>
            Booklet<span style={{ color: "#d4824a" }}>.pk</span>
          </div>
        </div>
        <div style={{ fontSize: 76, fontWeight: 800, color: "#2a1d12", lineHeight: 1.05 }}>
          Your Digital
        </div>
        <div style={{ fontSize: 76, fontWeight: 800, color: "#d4824a", lineHeight: 1.05 }}>
          Book Platform
        </div>
        <div style={{ fontSize: 30, color: "#6b5544", marginTop: 24 }}>
          Books · Newspapers · Magazines · Comics — read instantly.
        </div>
      </div>
    ),
    { ...size }
  );
}
