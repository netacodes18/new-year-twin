// Google blocks OAuth in embedded webviews ("disallowed_useragent"), so these get email-code sign-in.
const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|WhatsApp|LinkedInApp|Snapchat|Line\/|musical_ly|BytedanceWebview|Twitter|; wv\)/i;

export const isInAppBrowser = (ua: string | null | undefined) => !!ua && IN_APP.test(ua);

export function normalizeEmail(email: string) {
  const [local0, domain0] = email.trim().toLowerCase().split("@");
  let local = local0.split("+")[0];
  let domain = domain0;
  if (domain === "googlemail.com") domain = "gmail.com";
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  return `${local}@${domain}`;
}
