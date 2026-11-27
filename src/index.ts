// Universal entry: works in Node, browsers, Deno, Bun and edge runtimes. No dependencies.
// For PNG/JPG/WebP files and photo downloads, use "loremly/node".

// Text
export {
  lorem,
  loremDetailed,
  resolveOptions,
  paragraphs,
  sentences,
  words,
  listItems,
  characters,
  TEXT_PRESETS,
  getTextPreset,
  shareUrl,
  loremApiUrl,
  type LoremInput,
  type LoremDetailed,
  type TextPreset,
} from "./text";

// Images
export {
  placeholder,
  placeholderUrl,
  resolvePlaceholder,
  illustration,
  illustrationUrl,
  resolveIllustration,
  photoUrl,
  resolvePhoto,
  parseSize,
  imgTag,
  markdownImage,
  svgDataUri,
  defaultAlt,
  type SizeInput,
  type PlaceholderInput,
  type IllustrationInput,
  type IllustrationStyle,
  type ResolvedIllustration,
  type PhotoInput,
  type PictureEffects,
} from "./images";
export {
  SIZE_PRESETS,
  PHOTO_CATEGORIES,
  IMAGE_LIMITS,
  type PhotoCategory,
  type PhotoOptions,
  type PlaceholderOptions,
} from "./site/images";
export { SCENE_STYLES, type SceneStyle } from "./site/scenes";

// Full text engine (generateLorem, render, stats, parseOptions, serializeOptions, FLAVORS, LIMITS, types…)
export * from "./site/lorem/index";

export { DEFAULT_BASE_URL } from "./util";

export { lorem as default } from "./text";
