import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home-screen icon: the same two overlapping "twin" squares as icon.svg.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0D0D0D" }}>
        <div style={{ position: "absolute", left: 25, top: 25, width: 85, height: 85, background: "#D7FF3A", display: "flex" }} />
        <div style={{ position: "absolute", left: 70, top: 70, width: 85, height: 85, background: "#F5F5F0", border: "11px solid #0D0D0D", display: "flex" }} />
      </div>
    ),
    size,
  );
}
