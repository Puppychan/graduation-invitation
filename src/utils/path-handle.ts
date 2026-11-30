// Capitalize one name word: "nguyễn" and "NGUYEN" -> "Nguyễn", "o'brien" -> "O'Brien".
// A word typed like "McDonald" (capital first, mixed after) is kept as written.
const capitalizeWord = (word: string) => {
  const letters = word.replace(/[^\p{L}]/gu, "");
  const untrusted = /^\p{Ll}/u.test(word) || (letters.length > 1 && letters === letters.toUpperCase());
  return (untrusted ? word.toLowerCase() : word)
    .replace(/^\p{L}/u, (c) => c.toUpperCase())
    .replace(/^(\p{L}['’])(\p{L})/u, (_, head: string, c: string) => head + c.toUpperCase());
};

// Capitalizes every word of a name; hyphens, underscores and spaces separate words
export const formatName = (name: string) => {
  const words = name.split(/[-_\s]+/).filter(Boolean);
  return words.length ? words.map(capitalizeWord).join(" ") : "friend";
};

// Greeting types and the URL prefix that selects each one.
export type GreetingType = "friend" | "lecturer" | "toho" | "capstone" | "best";
export const GREETING_TYPES: { type: GreetingType; label: string; prefix: string }[] = [
  { type: "friend", label: "Friend", prefix: "" },
  { type: "lecturer", label: "Lecturer", prefix: "lec_" },
  { type: "toho", label: "TOHO club", prefix: "toho_" },
  { type: "capstone", label: "Capstone team", prefix: "capstone_" },
  { type: "best", label: "Best friend", prefix: "best_" },
];
export const LECTURER_TITLES = ["Mr.", "Ms.", "Mrs.", "Dr.", "Prof."];

const TITLE_PATTERN = /^(mr|ms|mrs|dr|prof)(?:[.\-_\s]+(.*))?$/i;

// Reads the greeting type and name from one URL path segment.
export const parsePathSegment = (lastSegment: string) => {
  if (!lastSegment) {
    return { type: "generic", name: "friend" };
  }

  // Check for different prefixes
  if (lastSegment.startsWith("lec_")) {
    const name = lastSegment.substring(4);
    // A title (mr. / dr- / prof_ ...) is kept, the rest is formatted as a name
    const match = name.match(TITLE_PATTERN);
    if (match) {
      const title = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase() + ".";
      const rest = (match[2] ?? "").replace(/^[.\-_\s]+/, "");
      return { type: "lecturer", name: rest ? `${title} ${formatName(rest)}` : title };
    }
    return { type: "lecturer", name: formatName(name) };
  }

  if (lastSegment.startsWith("toho_")) {
    return { type: "toho", name: formatName(lastSegment.substring(5)) };
  }

  if (lastSegment.startsWith("capstone_")) {
    return { type: "capstone", name: formatName(lastSegment.substring(9)) };
  }

  if (lastSegment.startsWith("best_")) {
    return { type: "best", name: formatName(lastSegment.substring(5)) };
  }

  // If no prefix, it's just a friend's name
  return { type: "friend", name: formatName(lastSegment) };
};

// Last non-empty path segment, decoded so "Nguy%E1%BB%85n" reads as Nguyễn
export const lastSegmentFromPathname = (pathname: string) => {
  const segments = pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1] ?? "";
  try {
    return decodeURIComponent(last);
  } catch {
    return last; // malformed escape: use the raw segment
  }
};

export const getNameFromPath = () =>
  parsePathSegment(lastSegmentFromPathname(window.location.pathname));

// The invitation path for a type and name, e.g. lecturer + Mr. + "Nguyen" -> /lec_mr.nguyen
export const buildGreetingPath = (type: GreetingType, name: string, title = "") => {
  const slug = name
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .toLowerCase();
  const prefix = GREETING_TYPES.find((t) => t.type === type)?.prefix ?? "";
  if (!slug && !prefix) return "/";
  const titlePart = type === "lecturer" && slug && title ? title.toLowerCase() : "";
  return "/" + encodeURIComponent(`${prefix}${titlePart}${slug}`);
};

export const buildGreeting = (type: string, name: string) => {
  switch (type) {
    case "lecturer":
      return {
        type,
        name: `Dear ${name}`,
        message: `Thank you for your guidance and inspiration throughout my academic journey at RMIT.\nYour passion for teaching and dedication to students has made a tremendous impact on my education. As I celebrate my graduation, I'm grateful for the knowledge and wisdom you've shared.`,
      };

    case "toho":
      return {
        type,
        name: `Dear ${name}`,
        message: `The TOHO club wouldn't have been the same without you. Thanks for all the good times and support throughout our RMIT days. Really value the experiences we shared and how they've added to my university journey.\nAppreciate having you as part of this chapter!`,
      };

    case "capstone":
      return {
        type,
        name: `Hey ${name}`,
        message: `Really enjoyed working with you on our Capstone project! Your ideas and dedication made a big difference to our success.\nThanks for being such a great teammate - made the whole experience much more enjoyable.\nAppreciate all your contributions!`,
      };

    case "best":
      return {
        type,
        name: `Dear ${name}`,
        message: `As I prepare to graduate, I want to take a moment to express my heartfelt gratitude for your unwavering support and friendship. Your presence in my life has made this journey at RMIT truly special. Thank you for being there through the ups and downs, and for being an incredible friend.`,
      };
    case "friend":
    default:
      return {
        type,
        name: `Hey ${name}`,
        message: `Thanks for making uni more fun!\nAppreciate all the laughs and good times at RMIT.\nCatch up soon?`,
      };
  }
};

export const generateGraduationMessage = () => {
  const { type, name } = getNameFromPath();
  return buildGreeting(type, name);
};
