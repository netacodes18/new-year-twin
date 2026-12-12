import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { CardData } from "./data";

export const FORMATS = {
  story: { w: 1080, h: 1920 },
  post: { w: 1080, h: 1350 },
  square: { w: 1080, h: 1080 },
} as const;
export type Format = keyof typeof FORMATS;

const C = { bg: "#0D0D0D", lime: "#D7FF3A", text: "#F5F5F0" };
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 500 | 700 }[]> | null = null;
const loadFonts = () =>
  (fonts ??= Promise.all(
    [["Anton", "anton.ttf", 400], ["Grotesk", "grotesk-500.ttf", 500], ["Grotesk", "grotesk-700.ttf", 700]].map(async ([name, f, weight]) => ({
      name: name as string,
      data: await readFile(path.join(process.cwd(), "src/assets/fonts", f as string)),
      weight: weight as 400 | 500 | 700,
    })),
  ));

const fit = (len: number, big: number) => Math.round(big * (len <= 30 ? 1 : len <= 60 ? 0.8 : len <= 100 ? 0.64 : 0.54));
const anton = "Anton";

function Logo({ s }: { s: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", color: C.text, fontFamily: "Grotesk", fontWeight: 700, fontSize: 38 * s }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ width: 34 * s, height: 34 * s, background: C.lime, marginRight: 16 * s }} />
        resolution/twin
      </div>
    </div>
  );
}

function MultiCard({ d, f }: { d: CardData; f: Format }) {
  const list = d.all!;
  const story = f === "story";
  const square = f === "square";
  const name = d.mine.name.trim().toUpperCase();
  const head = name ? `${name}'S 2027 RESOLUTIONS:` : "MY 2027 RESOLUTIONS:";
  const base = (story ? 76 : square ? 44 : 56) * (list.length >= 3 ? 0.9 : 1);
  const tilt = [-2, 1.5, -1.5];
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.lime, padding: square ? 56 : 72, color: C.bg }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignSelf: "flex-start", background: C.bg, color: C.text, fontFamily: "Grotesk", fontWeight: 700, fontSize: 34, padding: "12px 24px", transform: "rotate(-3deg)", marginBottom: square ? 20 : 36 }}>TWINS DROP 31.12 · 9PM IST</div>
        <div style={{ display: "flex", fontFamily: anton, fontSize: (story ? 112 : square ? 68 : 88), lineHeight: 0.92, textTransform: "uppercase" }}>{head}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {list.map((b, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", background: C.text, borderRadius: 30, padding: square ? 24 : 36, marginBottom: i < list.length - 1 ? (square ? 24 : 40) : 0, boxShadow: "12px 12px 0 #0D0D0D", transform: `rotate(${tilt[i % 3]}deg)` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: base * 1.3, height: base * 1.3, borderRadius: base, background: C.bg, color: C.lime, fontFamily: anton, fontSize: base * 0.9, marginRight: 28 }}>{i + 1}</div>
            <div style={{ display: "flex", flex: 1, fontFamily: anton, textTransform: "uppercase", fontSize: fit(b.length, base), lineHeight: 0.95 }}>{b}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", border: "8px dashed #0D0D0D", borderRadius: 30, padding: square ? 20 : 28 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: square ? 80 : 110, height: square ? 80 : 110, background: C.bg, color: C.lime, borderRadius: 24, fontFamily: anton, fontSize: square ? 64 : 84, marginRight: 28 }}>?</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: anton, fontSize: story ? 78 : 56, lineHeight: 1 }}>{list.length} TWINS WAITING</div>
          <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 700, fontSize: story ? 34 : 26, marginTop: 8 }}>unlock 31.12 · 9 PM IST</div>
        </div>
      </div>
      <div style={{ display: "flex", background: C.bg, padding: 24, borderRadius: 4 }}><Logo s={0.9} /></div>
    </div>
  );
}

function PreCard({ d, f }: { d: CardData; f: Format }) {
  if (d.all) return <MultiCard d={d} f={f} />;
  const story = f === "story";
  const square = f === "square";
  const s = story ? 1 : 0.9;
  const name = d.mine.name.trim().toUpperCase();
  const head = name ? `${name}'S 2027 RESOLUTION:` : "MY 2027 RESOLUTION:";
  const n = d.similar ?? 0;
  const line = n > 0 ? `${n} other ${n === 1 ? "person has" : "people have"} written something like this.` : "Somewhere there's a stranger who wrote the same thing.";
  const slot = story ? 330 : square ? 150 : 190;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.lime, padding: square ? 60 : 72, color: C.bg }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignSelf: "flex-start", background: C.bg, color: C.text, fontFamily: "Grotesk", fontWeight: 700, fontSize: 36, padding: "14px 26px", transform: "rotate(-3deg)", marginBottom: square ? 28 : 44 }}>TWINS DROP 31.12 · 9PM IST</div>
        <div style={{ display: "flex", fontFamily: anton, fontSize: (story ? 128 : square ? 84 : 100) * s, lineHeight: 0.92, textTransform: "uppercase" }}>{head}</div>
      </div>
      <div style={{ display: "flex", background: C.text, borderRadius: 36, padding: square ? 40 : 56, boxShadow: "20px 20px 0 #0D0D0D", transform: "rotate(-2deg)", fontFamily: anton, textTransform: "uppercase", fontSize: fit(d.mine.body.length, story ? 124 : square ? 80 : 96), lineHeight: 0.95 }}>
        {d.mine.body}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", fontFamily: anton, fontSize: 44, letterSpacing: 4 }}>
        <div style={{ display: "flex", width: 120, height: 6, background: C.bg }} />
        <div style={{ display: "flex", padding: "0 28px" }}>MEETS</div>
        <div style={{ display: "flex", width: 120, height: 6, background: C.bg }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", height: slot, border: "8px dashed #0D0D0D", borderRadius: 36, padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: slot - 90, height: slot - 90, background: C.bg, color: C.lime, borderRadius: 28, fontFamily: anton, fontSize: slot - 100, marginRight: 36 }}>?</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: anton, fontSize: story ? 104 : 62, lineHeight: 1 }}>YOUR TWIN</div>
          <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 700, fontSize: story ? 40 : 28, marginTop: 10 }}>unlocks 31.12 · 9 PM IST</div>
        </div>
      </div>
      <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 500, fontSize: square ? 34 : story ? 48 : 42, lineHeight: 1.2 }}>{line}</div>
      <div style={{ display: "flex", background: C.bg, padding: 24, borderRadius: 4 }}><Logo s={0.9} /></div>
    </div>
  );
}

function TwinCard({ d, f }: { d: CardData; f: Format }) {
  const t = d.twin!;
  const story = f === "story";
  const size = (b: string) => fit(b.length, story ? 100 : f === "post" ? 64 : 54);
  const label = (n: string, fallback: string) => (n ? n : fallback).toUpperCase();
  const tag = { display: "flex", fontFamily: "Grotesk", fontWeight: 700, fontSize: 28, letterSpacing: 2, opacity: 0.7, marginBottom: 14 } as const;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.bg, padding: 72, color: C.text }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontFamily: anton, fontSize: story ? 150 : 110, lineHeight: 0.9, textTransform: "uppercase" }}>{t.weak ? "CLOSE" : "I FOUND MY"}</div>
        <div style={{ display: "flex", alignItems: "center", fontFamily: anton, fontSize: story ? 150 : 110, lineHeight: 0.9, textTransform: "uppercase" }}>
          {!t.weak && <div style={{ display: "flex", marginRight: 24 }}>2027</div>}
          <div style={{ display: "flex", background: C.lime, color: C.bg, padding: "0 20px" }}>{t.weak ? "ENOUGH." : "TWIN."}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", background: C.text, color: C.bg, borderRadius: 30, padding: 44, paddingRight: 150, transform: "rotate(-2deg)", marginBottom: 36 }}>
          <div style={tag}>{label(d.mine.name, "YOU")}</div>
          <div style={{ display: "flex", fontFamily: anton, textTransform: "uppercase", fontSize: size(d.mine.body), lineHeight: 0.95 }}>{d.mine.body}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", borderRadius: 30, padding: 44, paddingRight: 150, transform: "rotate(2deg)", ...(t.weak ? { border: `5px dashed ${C.lime}`, color: C.text } : { background: C.lime, color: C.bg }) }}>
          <div style={tag}>{label(t.name, "YOUR TWIN")}</div>
          <div style={{ display: "flex", fontFamily: anton, textTransform: "uppercase", fontSize: size(t.body), lineHeight: 0.95 }}>{t.body}</div>
        </div>
        <div style={{ position: "absolute", right: -10, top: "38%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 210, height: 210, borderRadius: 105, background: C.bg, color: C.lime, border: `7px ${t.weak ? "dashed" : "solid"} ${C.lime}`, transform: "rotate(12deg)" }}>
          <div style={{ display: "flex", fontFamily: anton, fontSize: 84, lineHeight: 1 }}>{t.score}%</div>
          <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 700, fontSize: 26, letterSpacing: 3 }}>{t.weak ? "SO FAR" : "MATCH"}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignSelf: "flex-start", background: C.lime, color: C.bg, fontFamily: anton, fontSize: 52, padding: "12px 30px", transform: "rotate(3deg)", marginBottom: 40 }}>FIND YOURS →</div>
        <Logo s={0.9} />
      </div>
    </div>
  );
}

export async function renderCard(d: CardData, f: Format) {
  const { w, h } = FORMATS[f];
  return new ImageResponse(d.twin ? <TwinCard d={d} f={f} /> : <PreCard d={d} f={f} />, { width: w, height: h, fonts: await loadFonts() });
}

// ---------- 1200x630 link preview ----------
export type OgData = { name?: string; mine: string; twin: string; score: number; weak?: boolean };
const SAMPLE: OgData = { mine: "run a half marathon", twin: "get fit enough to run 10k", score: 94 };

function Og({ d, named }: { d: OgData; named: boolean }) {
  const who = (d.name || "someone").toUpperCase();
  const h = { display: "flex", fontFamily: anton, fontSize: 88, lineHeight: 1, height: 96, width: 560, flexShrink: 0, textTransform: "uppercase" } as const;
  const size = (t: string) => (t.length <= 28 ? 38 : t.length <= 60 ? 30 : 24);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: C.bg, color: C.text, padding: 56 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560 }}>
        <div style={{ display: "flex", alignItems: "center", fontFamily: "Grotesk", fontWeight: 700, fontSize: 28 }}>
          <div style={{ width: 24, height: 24, background: C.lime, marginRight: 12 }} />resolution/twin
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: 560, height: 192, flexShrink: 0 }}>
          <div style={h}>{named ? `${who} FOUND` : "FIND YOUR"}</div>
          <div style={{ ...h, alignItems: "center" }}><div style={{ display: "flex", marginRight: 16 }}>{named ? "A 2027" : "2027"}</div><div style={{ display: "flex", background: C.lime, color: C.bg, padding: "0 14px" }}>TWIN.</div></div>
        </div>
        <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 700, fontSize: 28, color: C.lime }}>Twins revealed 31.12 · 9 PM IST</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, position: "relative", paddingLeft: 24 }}>
        <div style={{ display: "flex", background: C.text, color: C.bg, borderRadius: 22, padding: 30, paddingRight: 120, transform: "rotate(-3deg)", marginBottom: 26, fontFamily: anton, textTransform: "uppercase", fontSize: size(d.mine), lineHeight: 0.95 }}>{d.mine}</div>
        <div style={{ display: "flex", borderRadius: 22, padding: 30, paddingRight: 120, transform: "rotate(2deg)", fontFamily: anton, textTransform: "uppercase", fontSize: size(d.twin), lineHeight: 0.95, ...(d.weak ? { border: `4px dashed ${C.lime}`, color: C.text } : { background: C.lime, color: C.bg }) }}>{d.twin}</div>
        <div style={{ position: "absolute", right: -14, top: 150, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 150, height: 150, borderRadius: 75, background: C.bg, color: C.lime, border: `5px ${d.weak ? "dashed" : "solid"} ${C.lime}`, transform: "rotate(12deg)" }}>
          <div style={{ display: "flex", fontFamily: anton, fontSize: 58, lineHeight: 1 }}>{d.score}%</div>
          <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 700, fontSize: 18, letterSpacing: 2 }}>{d.weak ? "SO FAR" : "MATCH"}</div>
        </div>
      </div>
    </div>
  );
}

export async function renderOg(d?: OgData) {
  return new ImageResponse(<Og d={d ?? SAMPLE} named={!!d} />, { width: 1200, height: 630, fonts: await loadFonts() });
}
