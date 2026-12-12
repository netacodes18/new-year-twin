// Own blocklist: abuse/slurs/sexual terms + first names of real people. Whole-word matching on normalised text
// (leetspeak folded, spaced-out letters joined). It is a first line of defence, not a guarantee: anything that slips
// through lands in the admin flagged queue via the OpenAI check, or is removed by hand.
const ABUSE = [
  "fuck", "fucker", "fucking", "shit", "bitch", "bastard", "asshole", "dick", "cock", "pussy", "cunt", "whore", "slut",
  "porn", "nude", "nudes", "sex", "rape", "rapist", "molest", "nigger", "nigga", "faggot", "fag", "retard", "tranny", "chink", "paki",
  "murder", "suicide", "terrorist", "nazi", "hitler", "kys",
  "madarchod", "behenchod", "bhenchod", "bhosdi", "bhosdike", "chutiya", "chutiye", "gandu", "lund", "randi", "harami", "kutta", "kamina",
  "casino", "forex",
];

const NAMES = [
  "rahul", "rohit", "amit", "ankit", "aman", "arjun", "aarav", "aryan", "vikram", "vijay", "suresh", "ramesh", "mahesh", "ajay", "sanjay", "sachin", "virat", "dhoni", "kohli", "modi", "rahul", "karan", "varun", "nikhil", "akash", "ashish", "deepak", "manish", "pankaj", "prateek", "shubham", "siddharth", "vivek", "yash", "harsh", "kunal", "gaurav", "mohit", "naveen", "pranav", "raj", "ravi", "sahil", "tushar", "uday",
  "priya", "pooja", "neha", "riya", "anjali", "kavya", "ananya", "sneha", "shreya", "divya", "isha", "kiran", "meera", "nisha", "pallavi", "rashmi", "sakshi", "swati", "tanvi", "aditi", "alia", "deepika", "katrina", "shraddha", "simran", "sonam", "sunita", "komal", "radha", "sita",
  "john", "james", "michael", "david", "daniel", "robert", "william", "joseph", "thomas", "chris", "matthew", "andrew", "ryan", "jason", "kevin", "brian", "emma", "olivia", "sophia", "emily", "sarah", "jessica", "jennifer", "ashley", "amanda", "taylor", "swift", "elon", "musk", "trump", "biden", "messi", "ronaldo", "beyonce", "drake",
];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "$": "s", "!": "i", "@": "a" };

function normalise(text: string) {
  let t = text.toLowerCase().replace(/[01345 7$!@]/g, (c) => (c === " " ? " " : LEET[c] ?? c));
  // "f u c k" / "f.u.c.k" -> "fuck"
  t = t.replace(/\b(?:[a-z][\s.\-_*]){2,}[a-z]\b/g, (m) => m.replace(/[\s.\-_*]/g, ""));
  return t.replace(/[^a-z\s]/g, "").replace(/(.)\1{2,}/g, "$1$1");
}

const wordSet = (list: string[]) => new Set(list);
const abuse = wordSet(ABUSE);
const names = wordSet(NAMES);

export function checkBlocklist(text: string): "abuse" | "names" | null {
  const words = normalise(text).split(/\s+/).filter(Boolean);
  if (words.some((w) => abuse.has(w))) return "abuse";
  if (words.some((w) => names.has(w))) return "names";
  return null;
}
