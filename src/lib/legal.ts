// The contact placeholder stays visible until set. An empty deletion date just omits that sentence.
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "[CONTACT EMAIL]";
export const DELETION_DATE = process.env.NEXT_PUBLIC_DELETION_DATE?.trim() ?? "";
export const LEGAL_UPDATED = "12 Dec 2026";
