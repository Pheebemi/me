const repo = (name) => `https://github.com/Pheebemi/${name}`;

// Each featured project has its own plot in the 3D farm; `id` matches a component in world/plots.
export const featured = [
  {
    id: "jenjo",
    name: "Jenjo AI",
    text: "I created Jenjo AI to teach Jenjo, the language of the Dza people of Taraba State. You learn the alphabet, words and phrases, or just ask how to say something and get the answer word by word. It answers from a custom Jenjo dataset.",
    stack: "Next.js, Django, Gemini",
    links: [
      { label: "Open Jenjo AI", href: "https://ai.pheedev.online" },
      { label: "Read the code", href: repo("dza-backend") },
    ],
  },
  {
    id: "agriscan",
    name: "AgriScan",
    text: "A farmer photographs a leaf. AgriScan names the crop, diagnoses the disease, grades how bad it is and returns a treatment plan. It tries several AI services in turn, and falls back to its own colour analysis when none of them answer.",
    stack: "Next.js, Django REST, Gemini, PlantNet, Hugging Face",
    links: [
      { label: "Open AgriScan", href: "https://agriscan.pheedev.online" },
      { label: "Read the code", href: repo("agri-backend") },
    ],
  },
  {
    id: "jamaa",
    name: "Jamaa",
    text: "Case management for humanitarian field workers in West Africa. Everything works with no signal: cases are saved on the phone, then sync when the network comes back and Gemini helps analyse them.",
    stack: "Expo, React Native, SQLite, Django REST, Gemini",
    links: [{ label: "Read the code", href: repo("jamaa-mobile") }],
  },
  {
    id: "weather",
    name: "Weather & Farmland",
    text: "Pick a state, a local government and a ward in Northern Nigeria, and see its recent weather from NASA POWER and whether satellite land-cover data marks it as cropland.",
    stack: "Django REST, Next.js, NASA POWER, ESA WorldCover",
    links: [{ label: "Read the code", href: repo("weather-backend") }],
  },
  {
    id: "agents",
    name: "Taraba Agent Tracker",
    text: "Registers field agents across every local government, ward and polling unit in Taraba State. Photograph a filled-in sheet and Gemini pulls out each agent’s name, phone number and passport photo in one pass.",
    stack: "Next.js, Django, Gemini",
    links: [{ label: "Read the code", href: repo("agent-backend") }],
  },
  {
    id: "scan",
    name: "Document Scan",
    text: "Built to turn 5,000 paper employment forms into clean records. An operator snaps a form, AI fills in the fields, the operator corrects them, and the finished set exports to Excel.",
    stack: "Next.js, Django REST, PostgreSQL",
    links: [{ label: "Read the code", href: repo("scan-backend") }],
  },
  {
    id: "laazeere",
    name: "Laazeere Academy",
    text: "The website and portal for a nursery, primary and secondary school in Jalingo. Families apply for admission online; students, parents and staff log in for results, attendance and fees.",
    stack: "Next.js, TypeScript, Django REST",
    links: [
      { label: "Visit the school site", href: "https://laazeereacademy.com" },
      { label: "Read the code", href: repo("raddai-lms") },
    ],
  },
  {
    id: "sms",
    name: "Bulk SMS",
    text: "Campaigns, contact lists, sender IDs and a prepaid wallet in one dashboard. Customers top up with Flutterwave and messages go out through Termii, Sendchamp or KudiSMS.",
    stack: "Django REST, Next.js, Flutterwave",
    links: [{ label: "Read the code", href: repo("bulk-backend") }],
  },
];

// Projects without `href` live in private repositories, so there is nothing public to link to.
export const more = [
  { name: "Election Portal, Taraba", what: "Results by local government, ward and polling unit", stack: "Django, Next.js", href: repo("election-backend") },
  { name: "Dannys Wellness Clinic", what: "Clinic records and appointments for doctors, nurses, pharmacists and lab staff", stack: "Django REST, Next.js", href: repo("dannys-backend") },
  { name: "Jhaytermax", what: "Online shop with order tracking and delivery fees by location", stack: "Django REST, Next.js, Flutterwave", href: repo("jhaytermax-backend") },
  { name: "SIT Technologies LMS", what: "Courses for students, tutors and admins", stack: "Django REST, Next.js", href: repo("lms_backend_sit") },
  { name: "Lake View College", what: "Course registration, records and fee payment", stack: "Django, Paystack", href: repo("lake-view-college") },
  { name: "Lake View College Pro", what: "Second version, with better student and staff portals", stack: "Django, Paystack" },
  { name: "Jalingo Local Government", what: "Official website", stack: "React, Tailwind", href: "https://jalingolga.tr.gov.ng/" },
  { name: "Darra", what: "Mobile app for iOS, Android and web", stack: "Expo, TypeScript, Python", href: repo("darra-backend") },
  { name: "Thrive Library", what: "Inventory and circulation for school libraries", stack: "Rails 8, RSpec" },
  { name: "Watermark Tool", what: "Adds a logo to a whole batch of photos", stack: "Astro, Django", href: repo("watermark-backend") },
  { name: "ShopDesk", what: "Point of sale for retail", stack: "JavaScript" },
  { name: "Menopause", what: "Health and wellness blog", stack: "React, Sanity" },
  { name: "Sam Blog", what: "Blogging platform", stack: "Python, JavaScript", href: repo("sam-blog") },
  { name: "Fly Drone", what: "Drone management", stack: "TypeScript" },
  { name: "Hausa Dev", what: "Localisation for Hausa speakers", stack: "JavaScript" },
  { name: "Flysmartt", what: "Frontend", stack: "TypeScript" },
  { name: "Coastj", what: "Web app", stack: "Next.js" },
  { name: "Algadaff", what: "Web app", stack: "Next.js" },
  { name: "Algaddaftech", what: "Web app", stack: "React, Vite" },
];
