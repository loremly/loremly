/**
 * Word banks ("flavors"). Every flavor is original, generic vocabulary.
 * The "english" flavor uses a tiny grammar for sentences that read naturally.
 */

export type FlavorId =
  | "latin"
  | "cicero"
  | "english"
  | "corporate"
  | "tech"
  | "foodie"
  | "space"
  | "custom";

export interface Flavor {
  id: FlavorId;
  name: string;
  description: string;
  /** Opening phrase used when "start with…" is enabled. */
  opener: string;
  words: readonly string[];
}

const LATIN = `lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor
incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation
ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit
voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non
proident sunt culpa qui officia deserunt mollit anim id est laborum a ac accumsan aenean
aliquam aliquet ante arcu at auctor augue bibendum blandit condimentum congue convallis
cras cursus dapibus diam dictum dignissim donec dui egestas eget eleifend elementum eros
etiam eu euismod facilisis faucibus felis fermentum feugiat fringilla fusce gravida
habitant hac hendrerit iaculis imperdiet integer interdum justo lacinia lacus laoreet
lectus leo libero ligula lobortis luctus maecenas massa mattis mauris metus mi molestie
morbi nam nec neque nibh nisl nunc odio orci ornare pellentesque pharetra phasellus
placerat porta porttitor posuere praesent pretium pulvinar purus quam quisque rhoncus
risus rutrum sagittis sapien scelerisque semper senectus sodales sollicitudin suscipit
suspendisse tellus tincidunt tortor tristique turpis ultrices ultricies urna varius vel
vestibulum vitae vivamus viverra volutpat vulputate`;

const CICERO = `sed ut perspiciatis unde omnis iste natus error voluptatem accusantium doloremque
laudantium totam rem aperiam eaque ipsa quae ab illo inventore veritatis et quasi architecto
beatae vitae dicta sunt explicabo nemo enim ipsam quia voluptas aspernatur aut odit fugit
consequuntur magni dolores eos qui ratione sequi nesciunt neque porro quisquam est dolorem
ipsum dolor sit amet consectetur adipisci velit non numquam eius modi tempora incidunt
labore dolore magnam aliquam quaerat minima veniam quis nostrum exercitationem ullam
corporis suscipit laboriosam nisi aliquid ex ea commodi consequatur autem vel eum iure
reprehenderit in voluptate esse quam nihil molestiae illum fugiat quo nulla pariatur at
vero accusamus iusto odio dignissimos ducimus blanditiis praesentium voluptatum deleniti
atque corrupti quos quas molestias excepturi sint occaecati cupiditate provident similique
culpa officia deserunt mollitia animi id laborum dolorum fuga harum quidem rerum facilis
expedita distinctio nam libero tempore cum soluta nobis eligendi optio cumque impedit
minus quod maxime placeat facere possimus assumenda repellendus temporibus quibusdam
officiis debitis necessitatibus saepe eveniet voluptates repudiandae recusandae itaque
earum hic tenetur sapiente delectus reiciendis voluptatibus maiores alias perferendis
doloribus asperiores repellat`;

const CORPORATE = `synergy leverage scalable alignment stakeholder roadmap deliverable bandwidth
holistic paradigm optimize streamline ecosystem value proposition empower actionable
insights core competency best practice benchmark circle back deep dive growth hacking
low-hanging fruit move the needle north star quarterly objectives key results mindshare
pivot proactive robust seamless strategic thought leadership touch base win-win visibility
cross-functional disruptive innovation omnichannel engagement customer journey KPI
onboarding offboarding alignment workstream framework initiative go-to-market headcount
runway margin revenue pipeline forecast transformation agile sprint retrospective
learnings takeaway granular holistic end-to-end best-in-class mission-critical enterprise
solution platform integration ownership accountability cadence`;

const TECH = `deploy serverless edge cache latency throughput microservice container cluster
kubernetes pipeline CI/CD commit branch merge refactor endpoint payload schema query
index shard replica database API SDK runtime compiler bundle module dependency package
async await promise stream buffer socket webhook event queue worker cron lambda function
component state hook render hydrate prefetch route middleware token session auth OAuth
encryption hash checksum observability telemetry tracing logging metric alert rollback
canary feature flag release version semver patch hotfix build artifact registry image
scale autoscale load balancer gateway proxy CDN region zone failover uptime SLA backlog
ticket standup sprint ship iterate prototype MVP open-source fork repository`;

const FOODIE = `sourdough brioche croissant espresso cortado matcha latte cold brew avocado
toast heirloom tomato burrata basil pesto truffle risotto gnocchi ramen miso umami broth
kimchi bao dumpling taco salsa verde chipotle lime cilantro brisket smoked slow-roasted
caramelized roasted garlic rosemary thyme sea salt olive oil balsamic glaze honey
pistachio cardamom cinnamon vanilla bean dark chocolate ganache meringue tart crumble
sorbet gelato seasonal farm-to-table artisanal small-batch fermented pickled charred
crispy tender flaky buttery zesty savory sweet tangy spiced brunch tasting menu chef
pantry market harvest orchard citrus berries peach fig pomegranate`;

const SPACE = `orbit galaxy nebula comet asteroid meteor planet moon satellite rocket booster
payload launch pad countdown ignition thrust trajectory gravity vacuum cosmos universe
star cluster supernova pulsar quasar black hole event horizon light-year parsec telescope
observatory lunar solar eclipse aurora atmosphere exoplanet habitable zone rover lander
module capsule docking station crew astronaut mission control telemetry signal antenna
spectrum infrared ultraviolet radiation magnetosphere stellar interstellar celestial
cosmic dust ring system orbital velocity escape velocity apogee perigee constellation
horizon frontier voyage discovery expedition`;

const split = (s: string) => s.trim().split(/\s+/);

export const FLAVORS: Record<Exclude<FlavorId, "custom">, Flavor> = {
  latin: {
    id: "latin",
    name: "Classic Lorem Ipsum",
    description: "The industry-standard pseudo-Latin filler text.",
    opener: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    words: split(LATIN),
  },
  cicero: {
    id: "cicero",
    name: "Cicero (original)",
    description: "Vocabulary from Cicero's De Finibus, the source of Lorem Ipsum.",
    opener: "Sed ut perspiciatis unde omnis iste natus error sit voluptatem.",
    words: split(CICERO),
  },
  english: {
    id: "english",
    name: "Readable English",
    description: "Natural-sounding English sentences for realistic copy reviews.",
    opener: "This is placeholder text for your next great idea.",
    words: [], // grammar-based, see english.ts
  },
  corporate: {
    id: "corporate",
    name: "Corporate",
    description: "Buzzword-heavy business speak for decks and dashboards.",
    opener: "Let's leverage synergy to move the needle this quarter.",
    words: split(CORPORATE),
  },
  tech: {
    id: "tech",
    name: "Tech & Startup",
    description: "Developer and product jargon for SaaS mockups.",
    opener: "Ship the MVP, deploy to the edge, iterate fast.",
    words: split(TECH),
  },
  foodie: {
    id: "foodie",
    name: "Foodie",
    description: "Delicious menu-style filler for restaurants and recipes.",
    opener: "Freshly baked sourdough with whipped honey butter.",
    words: split(FOODIE),
  },
  space: {
    id: "space",
    name: "Space",
    description: "Cosmic vocabulary for sci-fi and aerospace projects.",
    opener: "Ignition sequence started, the rocket clears the tower.",
    words: split(SPACE),
  },
};

export const FLAVOR_LIST: { id: FlavorId; name: string; description: string }[] = [
  ...Object.values(FLAVORS).map(({ id, name, description }) => ({ id, name, description })),
  { id: "custom", name: "Custom words", description: "Generate from your own vocabulary." },
];

/** Turn arbitrary user text into a clean word bank. */
export function parseCustomWords(input: string): string[] {
  return input
    .split(/[\s,;]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}'’-]/gu, ""))
    .filter((w) => w.length > 0)
    .slice(0, 2000);
}
