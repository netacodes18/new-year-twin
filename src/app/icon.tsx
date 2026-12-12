import { markImage } from "@/lib/brand/mark";

export const size = { width: 256, height: 256 };
export const contentType = "image/png";

export default function Icon() {
  return markImage(256);
}
