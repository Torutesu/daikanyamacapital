import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", background: "#10100f", borderRadius: 34 }}>
      <div style={{ width: 94, height: 116, display: "flex", alignItems: "center", border: "14px solid #f2efe8", borderRadius: "0 58px 58px 0", borderLeftWidth: 14 }}>
        <div style={{ width: 65, height: 10, marginLeft: -1, borderRadius: 8, background: "#9ec9d1" }} />
      </div>
      <div style={{ position: "absolute", top: 35, right: 35, width: 14, height: 14, borderRadius: 14, background: "#9ec9d1" }} />
    </div>,
    size,
  );
}
