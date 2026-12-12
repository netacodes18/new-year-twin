import { markImage } from "@/lib/brand/mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home-screen icon (iOS rounds the corners itself, so no radius here).
export default function AppleIcon() {
  return markImage(180, false);
}
