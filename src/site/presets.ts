import type { LoremOptions } from "./lorem/options";

/** One-click presets shown above the generator. */
export const QUICK_PRESETS: { id: string; label: string; options: Partial<LoremOptions> }[] = [
  {
    id: "blog",
    label: "Blog post",
    options: { unit: "paragraphs", count: 5, length: "medium", format: "html", elements: ["headings", "emphasis", "links", "ul", "blockquote"] },
  },
  { id: "meta", label: "Meta description", options: { unit: "characters", count: 155 } },
  { id: "headline", label: "Headline", options: { unit: "words", count: 7, startWith: false } },
  { id: "bullets", label: "Bullet list", options: { unit: "lists", count: 5, startWith: false } },
];

export interface Preset {
  slug: string;
  shortTitle: string;
  /** Short badge shown on generator cards. */
  icon: string;
  /** One-line summary for cards. */
  tagline: string;
  /** <title> */
  title: string;
  h1: string;
  description: string;
  intro: string;
  /** Short how-to/use-case bullets rendered under the tool. */
  uses: string[];
  options: Partial<LoremOptions>;
}

/** Long-tail landing pages. Each one is a fully working, pre-configured generator. */
export const PRESETS: Preset[] = [
  {
    slug: "lorem-ipsum-paragraphs",
    icon: "¶",
    tagline: "Paragraphs in short, medium or long lengths",
    shortTitle: "Paragraph Generator",
    title: "Lorem Ipsum Paragraph Generator",
    h1: "Lorem Ipsum Paragraph Generator",
    description: "Generate 1–100 paragraphs of lorem ipsum with short, medium, long or mixed lengths. Copy or download in one click.",
    intro: "Pick how many paragraphs you need and how long each should be. Mixed length gives the most realistic rhythm for article and landing-page mockups.",
    uses: ["Article and blog templates", "Landing page body copy", "Print layouts and brochures"],
    options: { unit: "paragraphs", count: 4 },
  },
  {
    slug: "lorem-ipsum-words",
    icon: "W",
    tagline: "An exact number of words, every time",
    shortTitle: "Word Generator",
    title: "Lorem Ipsum Word Generator",
    h1: "Lorem Ipsum Word Generator",
    description: "Generate an exact number of lorem ipsum words, from a 3-word button label to a 10,000-word document.",
    intro: "Need exactly 50 words? Loremly produces complete sentences and trims the last one so the total always matches the number you type.",
    uses: ["Headlines and button labels", "Card and tile descriptions", "Word-count limits in forms and CMS fields"],
    options: { unit: "words", count: 50 },
  },
  {
    slug: "lorem-ipsum-sentences",
    icon: "Aa",
    tagline: "Single sentences for captions and UI text",
    shortTitle: "Sentence Generator",
    title: "Lorem Ipsum Sentence Generator",
    h1: "Lorem Ipsum Sentence Generator",
    description: "Generate individual lorem ipsum sentences for captions, tooltips, notifications and UI microcopy.",
    intro: "Generate one sentence for a tooltip, or dozens for testing. Switch to JSON to get them as an array you can paste into fixtures.",
    uses: ["Captions and subtitles", "Toasts, tooltips and empty states", "Seed data for tests"],
    options: { unit: "sentences", count: 5 },
  },
  {
    slug: "lorem-ipsum-characters",
    icon: "#",
    tagline: "Exact length for meta tags and posts",
    shortTitle: "Character Count Generator",
    title: "Lorem Ipsum by Character Count",
    h1: "Lorem Ipsum by Character Count",
    description: "Generate placeholder text with an exact character count. Ideal for meta descriptions, social posts, SMS and input limits.",
    intro: "Test truncation and overflow with text that is exactly the length you set. The output always ends cleanly with a period.",
    uses: ["Meta descriptions (≈155 characters)", "Social posts (280 characters)", "Input max-length and truncation tests"],
    options: { unit: "characters", count: 155 },
  },
  {
    slug: "lorem-ipsum-list",
    icon: "1.",
    tagline: "Bulleted and numbered list items",
    shortTitle: "List Generator",
    title: "Lorem Ipsum List Generator",
    h1: "Lorem Ipsum List Generator",
    description: "Generate bulleted or numbered lists of placeholder items as plain text, HTML, Markdown or JSON.",
    intro: "Create list items for feature lists, navigation menus and pricing tables. Switch to Markdown or HTML for ready-to-paste lists.",
    uses: ["Feature and pricing lists", "Navigation and menu mockups", "Dropdown and select options"],
    options: { unit: "lists", count: 6, startWith: false },
  },
  {
    slug: "html-lorem-ipsum",
    icon: "</>",
    tagline: "Headings, lists, tables and more",
    shortTitle: "HTML Generator",
    title: "HTML Lorem Ipsum Generator",
    h1: "HTML Lorem Ipsum Generator",
    description: "Generate semantic HTML placeholder content with headings, bold, italic, links, lists, blockquotes, code blocks and tables.",
    intro: "Test your CSS against every common content element in one go. Toggle the elements you need and copy clean, semantic, escaped HTML.",
    uses: ["Styling rich-text and CMS templates", "Testing typography and prose CSS", "WordPress, Shopify and Webflow themes"],
    options: { unit: "paragraphs", count: 5, format: "html", elements: ["headings", "emphasis", "links", "ul", "ol", "blockquote", "code", "table"] },
  },
  {
    slug: "markdown-lorem-ipsum",
    icon: "MD",
    tagline: "Ready-to-paste Markdown content",
    shortTitle: "Markdown Generator",
    title: "Markdown Lorem Ipsum Generator",
    h1: "Markdown Lorem Ipsum Generator",
    description: "Generate Markdown dummy text with headings, emphasis, links, lists, quotes, fenced code blocks and tables.",
    intro: "Get valid, CommonMark-friendly Markdown for docs sites, static site generators, README files and MDX content.",
    uses: ["Docs sites and static site generators", "README and changelog mockups", "MDX and headless CMS content"],
    options: { unit: "paragraphs", count: 4, format: "markdown", elements: ["headings", "emphasis", "links", "ul", "code", "table"] },
  },
  {
    slug: "react-jsx-lorem-ipsum",
    icon: "JSX",
    tagline: "Paste straight into React components",
    shortTitle: "React / JSX Generator",
    title: "React JSX Lorem Ipsum",
    h1: "React JSX Lorem Ipsum",
    description: "Generate placeholder content as a ready-to-paste JSX fragment, with className attributes and safely escaped code blocks.",
    intro: "Paste the output straight into a React, Next.js or Remix component. Code blocks are wrapped in template literals so JSX braces never break.",
    uses: ["React and Next.js component mockups", "Storybook stories", "Design-system documentation"],
    options: { unit: "paragraphs", count: 3, format: "jsx", elements: ["headings", "emphasis", "ul"] },
  },
  {
    slug: "json-dummy-text",
    icon: "{ }",
    tagline: "Arrays for fixtures and mock data",
    shortTitle: "JSON Generator",
    title: "JSON Dummy Text Generator",
    h1: "JSON Dummy Text Generator",
    description: "Generate placeholder paragraphs, sentences, words or list items as a JSON array for fixtures, mocks and seed data.",
    intro: "Plain units return a JSON array of strings. Turn on rich elements and you get a structured block tree instead.",
    uses: ["API mocks and fixtures", "Database seed scripts", "Unit and snapshot tests"],
    options: { unit: "sentences", count: 10, format: "json", startWith: false },
  },
  {
    slug: "english-placeholder-text",
    icon: "En",
    tagline: "Readable English instead of Latin",
    shortTitle: "English Placeholder Text",
    title: "English Placeholder Text",
    h1: "English Placeholder Text",
    description: "Generate natural-sounding English dummy text, an easy-to-read alternative to Latin lorem ipsum for client reviews.",
    intro: "Latin can confuse clients during reviews. These sentences read like real English, so the layout gets judged and the language doesn't distract.",
    uses: ["Client presentations", "Usability tests", "Realistic UI mockups"],
    options: { flavor: "english", unit: "paragraphs", count: 3 },
  },
  {
    slug: "cicero-lorem-ipsum",
    icon: "Lat",
    tagline: "Words from Cicero's original text",
    shortTitle: "Original Cicero Text",
    title: "Cicero Lorem Ipsum",
    h1: "Cicero Lorem Ipsum",
    description: "Generate placeholder text from the vocabulary of Cicero's De Finibus Bonorum et Malorum, the 45 BC source of Lorem Ipsum.",
    intro: "Lorem Ipsum is a scrambled passage from Cicero. This mode draws on the original Latin vocabulary for a more classical texture.",
    uses: ["Editorial and print design", "Classical or academic themes", "Anyone tired of the same lorem words"],
    options: { flavor: "cicero", unit: "paragraphs", count: 3 },
  },
  {
    slug: "corporate-ipsum",
    icon: "Biz",
    tagline: "Business buzzwords for decks",
    shortTitle: "Corporate Ipsum",
    title: "Corporate Ipsum",
    h1: "Corporate Ipsum",
    description: "Generate buzzword-heavy business placeholder text for pitch decks, dashboards and SaaS mockups.",
    intro: "Synergy, leverage and a north-star roadmap, ready for your slide deck. Great for B2B mockups that need to look the part.",
    uses: ["Pitch decks", "B2B dashboards", "Internal tools and intranets"],
    options: { flavor: "corporate", unit: "paragraphs", count: 3 },
  },
  {
    slug: "tech-ipsum",
    icon: "Dev",
    tagline: "Startup and developer jargon",
    shortTitle: "Tech Ipsum",
    title: "Tech Ipsum",
    h1: "Tech Ipsum",
    description: "Generate developer and product jargon as placeholder text for SaaS, dev tools and startup landing pages.",
    intro: "Deploy to the edge, ship the MVP, iterate. Filler text that fits developer tools, changelogs and SaaS marketing pages.",
    uses: ["SaaS landing pages", "Changelogs and release notes", "Developer documentation mockups"],
    options: { flavor: "tech", unit: "paragraphs", count: 3 },
  },
  {
    slug: "food-ipsum",
    icon: "Eat",
    tagline: "Menu-style text for food sites",
    shortTitle: "Food Ipsum",
    title: "Food Ipsum",
    h1: "Food Ipsum",
    description: "Generate delicious food-themed placeholder text for restaurant menus, recipe blogs and delivery app mockups.",
    intro: "Sourdough, burrata and seasonal citrus. Menu-style filler text that makes food and hospitality mockups feel real.",
    uses: ["Restaurant menus", "Recipe blogs", "Food delivery app mockups"],
    options: { flavor: "foodie", unit: "lists", count: 6, startWith: false },
  },
  {
    slug: "space-ipsum",
    icon: "★",
    tagline: "Cosmic words for sci-fi projects",
    shortTitle: "Space Ipsum",
    title: "Space Ipsum",
    h1: "Space Ipsum",
    description: "Generate space and astronomy-themed placeholder text for sci-fi, aerospace and science projects.",
    intro: "Orbits, nebulae and launch countdowns. Cosmic filler text for science, aerospace and sci-fi design projects.",
    uses: ["Science and education sites", "Aerospace and tech brands", "Sci-fi game and film mockups"],
    options: { flavor: "space", unit: "paragraphs", count: 3 },
  },
  {
    slug: "custom-lorem-ipsum",
    icon: "Abc",
    tagline: "Generate from your own words",
    shortTitle: "Custom Word Generator",
    title: "Custom Lorem Ipsum",
    h1: "Custom Lorem Ipsum",
    description: "Paste your own vocabulary, such as brand terms, product names or another language, and generate placeholder text from it.",
    intro: "Paste any list of words: brand vocabulary, product names, or text in another language. Loremly builds sentences and paragraphs from them.",
    uses: ["On-brand mockups", "Non-English and non-Latin scripts", "Domain-specific prototypes"],
    options: {
      flavor: "custom",
      unit: "paragraphs",
      count: 3,
      customWords: "aurora canvas pixel orbit studio velvet harbor signal meadow lantern ember quartz",
    },
  },
];

export const getPreset = (slug: string) => PRESETS.find((p) => p.slug === slug);
