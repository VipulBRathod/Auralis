export const GENRES = [
  {
    name: "Pop",
    meaning: "Catchy and popular songs",
    colors: ["#FF4F91", "#B64CFF"],
  },
  {
    name: "Hip-Hop",
    meaning: "Rap and rhythmic music",
    colors: ["#F59E0B", "#EF4444"],
  },
  {
    name: "R&B",
    meaning: "Smooth and soulful music",
    colors: ["#EC4899", "#8B5CF6"],
  },
  {
    name: "Indie Rock",
    meaning: "Alternative guitar-based music",
    colors: ["#22D3EE", "#3B82F6"],
  },
  {
    name: "Rock",
    meaning: "Guitar, drums and powerful vocals",
    colors: ["#EF4444", "#7C2D12"],
  },
  {
    name: "Lo-fi",
    meaning: "Calm music for studying",
    colors: ["#22C55E", "#0EA5E9"],
  },
  {
    name: "Electronic",
    meaning: "Digital and dance music",
    colors: ["#06B6D4", "#6366F1"],
  },
  {
    name: "EDM",
    meaning: "High-energy dance music",
    colors: ["#A855F7", "#EC4899"],
  },
  {
    name: "Bollywood",
    meaning: "Hindi film music",
    colors: ["#F97316", "#E11D48"],
  },
  {
    name: "Punjabi",
    meaning: "Punjabi beats and songs",
    colors: ["#F59E0B", "#22C55E"],
  },
  {
    name: "Classical",
    meaning: "Traditional instrumental music",
    colors: ["#D97706", "#991B1B"],
  },
  {
    name: "Jazz",
    meaning: "Relaxing instrumental and vocal music",
    colors: ["#FACC15", "#7C3AED"],
  },
  {
    name: "Soul",
    meaning: "Emotional and expressive music",
    colors: ["#F97316", "#DB2777"],
  },
  {
    name: "Neo-Soul",
    meaning: "Modern soulful music",
    colors: ["#FB7185", "#7C3AED"],
  },
  {
    name: "Shoegaze",
    meaning: "Dreamy guitar-based music",
    colors: ["#38BDF8", "#A855F7"],
  },
  {
    name: "City Pop",
    meaning: "Japanese retro pop music",
    colors: ["#F472B6", "#22D3EE"],
  },
  {
    name: "K-Pop",
    meaning: "Korean popular music",
    colors: ["#C084FC", "#F472B6"],
  },
  {
    name: "Latin Pop",
    meaning: "Spanish-influenced pop music",
    colors: ["#F43F5E", "#F59E0B"],
  },
  {
    name: "Acoustic",
    meaning: "Music with natural instruments",
    colors: ["#84CC16", "#F59E0B"],
  },
  {
    name: "Phonk",
    meaning: "Bass-heavy electronic music",
    colors: ["#EF4444", "#111827"],
  },
];

export const INTERNATIONAL_ARTISTS = [
  "Arctic Monkeys",
  "Tame Impala",
  "The Weeknd",
  "Taylor Swift",
  "Billie Eilish",
  "Lana Del Rey",
  "Frank Ocean",
  "Kali Uchis",
  "Beach House",
  "Cigarettes After Sex",
  "Radiohead",
  "The Neighbourhood",
  "Chase Atlantic",
  "Sabrina Carpenter",
  "Bruno Mars",
];

export const INDIAN_ARTISTS = [
  "Arijit Singh",
  "Anuv Jain",
  "Prateek Kuhad",
  "The Local Train",
  "Ritviz",
  "King",
  "Diljit Dosanjh",
  "Shreya Ghoshal",
  "AP Dhillon",
  "Karan Aujla",
];

export const ARTISTS = [...INTERNATIONAL_ARTISTS, ...INDIAN_ARTISTS];

export const SONGS = [
  { title: "505", artist: "Arctic Monkeys" },
  { title: "Do I Wanna Know?", artist: "Arctic Monkeys" },
  { title: "Sweater Weather", artist: "The Neighbourhood" },
  { title: "The Less I Know The Better", artist: "Tame Impala" },
  { title: "Apocalypse", artist: "Cigarettes After Sex" },
  { title: "Sunsetz", artist: "Cigarettes After Sex" },
  { title: "Space Song", artist: "Beach House" },
  { title: "Show Me How", artist: "Men I Trust" },
  { title: "See You Again", artist: "Tyler, The Creator" },
  { title: "Japanese Denim", artist: "Daniel Caesar" },
  { title: "Snooze", artist: "SZA" },
  { title: "After Hours", artist: "The Weeknd" },
  { title: "Birds of a Feather", artist: "Billie Eilish" },
  { title: "Lovers Rock", artist: "TV Girl" },
  { title: "Reflections", artist: "The Neighbourhood" },
  { title: "Husn", artist: "Anuv Jain" },
  { title: "Baarishein", artist: "Anuv Jain" },
  { title: "Kasoor", artist: "Prateek Kuhad" },
  { title: "Choo Lo", artist: "The Local Train" },
  { title: "Heeriye", artist: "Jasleen Royal" },
];

export const LANGUAGES = [
  "English",
  "Hindi",
  "Spanish",
  "Korean",
  "Japanese",
  "Punjabi",
  "Tamil",
  "Telugu",
  "Marathi",
  "Urdu",
];

export function createGenreArtwork(name, colors) {
  const [start, end] = colors;
  const safeName = escapeXml(name);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${start}"/>
          <stop offset="1" stop-color="${end}"/>
        </linearGradient>
        <filter id="b"><feGaussianBlur stdDeviation="24"/></filter>
      </defs>
      <rect width="640" height="400" fill="#0B0B0F"/>
      <circle cx="470" cy="80" r="170" fill="url(#g)" opacity=".7" filter="url(#b)"/>
      <circle cx="105" cy="335" r="150" fill="${end}" opacity=".45" filter="url(#b)"/>
      <path d="M70 310 C160 170 270 290 360 150 C445 22 530 105 620 42" fill="none" stroke="#F4F0FA" stroke-width="8" opacity=".22"/>
      <circle cx="320" cy="205" r="92" fill="#0B0B0F" opacity=".72"/>
      <circle cx="320" cy="205" r="62" fill="none" stroke="url(#g)" stroke-width="16"/>
      <circle cx="320" cy="205" r="10" fill="#F4F0FA"/>
      <text x="40" y="360" fill="#F4F0FA" font-family="Arial,sans-serif" font-size="34" font-weight="700">${safeName}</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function createArtistAvatar(name) {
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hash = [...name].reduce((total, character) => {
    return total + character.charCodeAt(0);
  }, 0);
  const hue = hash % 360;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="hsl(${hue},75%,58%)"/>
          <stop offset="1" stop-color="hsl(${(hue + 58) % 360},78%,34%)"/>
        </linearGradient>
      </defs>
      <rect width="240" height="240" rx="120" fill="url(#g)"/>
      <circle cx="120" cy="96" r="52" fill="#0B0B0F" opacity=".7"/>
      <path d="M42 226 C55 160 84 140 120 140 C156 140 185 160 198 226 Z" fill="#0B0B0F" opacity=".72"/>
      <circle cx="120" cy="94" r="36" fill="#F4F0FA" opacity=".18"/>
      <text x="120" y="196" text-anchor="middle" fill="#F4F0FA" font-family="Arial,sans-serif" font-size="34" font-weight="700">${escapeXml(initials)}</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
