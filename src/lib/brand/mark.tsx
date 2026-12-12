import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/** The "RT" monogram: lime R, cream T on a dark tile. Used for the tab icon, home-screen icon and the exported logo. */
export async function markImage(px: number, rounded = true) {
  const anton = await readFile(path.join(process.cwd(), "src/assets/fonts/anton.ttf"));
  const f = px * 0.56;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0D0D0D", borderRadius: rounded ? px * 0.22 : 0 }}>
        <div style={{ display: "flex", fontFamily: "Anton", fontSize: f, lineHeight: 1, color: "#D7FF3A", marginRight: px * 0.015, marginTop: px * 0.02 }}>R</div>
        <div style={{ display: "flex", fontFamily: "Anton", fontSize: f, lineHeight: 1, color: "#F5F5F0", transform: "rotate(7deg)", marginTop: px * 0.02 }}>T</div>
      </div>
    ),
    { width: px, height: px, fonts: [{ name: "Anton", data: anton, weight: 400 }] },
  );
}
