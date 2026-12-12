import { markImage } from "@/lib/brand/mark";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
  return markImage(192);
}
