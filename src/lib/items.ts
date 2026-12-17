export type ItemType = "object" | "animal";

export interface JourneyStep {
  title: string;
  emoji: string;
  description: string;
}

export interface DiscoveryItem {
  id: string;
  name: string;
  emoji: string;
  type: ItemType;
  aliases: string[];
  video: string;
  funFact: string;
  ecoTip: string;
  steps: JourneyStep[];
}

export interface DetectionMatch {
  item: DiscoveryItem;
  confidence: number;
}

export interface DetectionOutcome {
  matches: DetectionMatch[];
  best: DetectionMatch | null;
  reliable: boolean;
  confidence: number;
  error?: string;
}

// To swap a video, just change the `video` path (e.g. "/videos/chair.mp4").

export const itemsById = {
  chair: {
    id: "chair",
    name: "Chair",
    emoji: "🪑",
    type: "object",
    aliases: ["chair", "rocking chair", "office chair", "armchair", "folding chair", "barber chair"],
    video: "/videos/chair.mp4",
    funFact: "A wooden chair begins with wood that is cut, shaped, and assembled.",
    ecoTip: "Try repairing or reusing furniture instead of throwing it away.",
    steps: [
      { title: "Tree", emoji: "🌳", description: "The journey begins with wood from trees." },
      { title: "Sawing", emoji: "🪚", description: "The wood is cut into useful pieces." },
      { title: "Sanding", emoji: "✨", description: "The wood is made smooth." },
      { title: "Assembly", emoji: "🔧", description: "The pieces are joined together." },
      { title: "Chair", emoji: "🪑", description: "The finished chair is ready!" },
    ],
  },

  pencil: {
    id: "pencil",
    name: "Pencil",
    emoji: "✏️",
    type: "object",
    aliases: ["pencil", "writing pencil", "pencil sharpener", "ballpoint", "fountain pen"],
    video: "/videos/pencil.mp4",
    funFact: "A pencil combines wood and graphite to help us write and draw.",
    ecoTip: "Use pencils all the way down, and recycle the shavings in compost.",
    steps: [
      { title: "Tree", emoji: "🌳", description: "Wood from trees is harvested." },
      { title: "Wooden Slats", emoji: "📏", description: "The wood is cut into thin slats." },
      { title: "Graphite", emoji: "⚫", description: "Graphite cores are placed in grooves." },
      { title: "Assembly", emoji: "🔗", description: "Two slats are glued together and shaped." },
      { title: "Pencil", emoji: "✏️", description: "The finished pencil is ready to write!" },
    ],
  },

  notebook: {
    id: "notebook",
    name: "Notebook",
    emoji: "📓",
    type: "object",
    aliases: ["notebook", "notepad", "journal", "book", "binder", "envelope", "book jacket"],
    video: "/videos/book.mp4",
    funFact: "Paper begins with materials that are processed into thin sheets.",
    ecoTip: "Write on both sides of the page and recycle paper when you're done.",
    steps: [
      { title: "Tree", emoji: "🌳", description: "Wood fibers come from trees." },
      { title: "Pulp", emoji: "🧪", description: "The wood is turned into soft pulp." },
      { title: "Paper", emoji: "📄", description: "The pulp is pressed and dried into paper." },
      { title: "Binding", emoji: "📚", description: "Sheets are stacked and bound together." },
      { title: "Notebook", emoji: "📓", description: "The notebook is ready for your ideas!" },
    ],
  },

  chocolate: {
    id: "chocolate",
    name: "Chocolate",
    emoji: "🍫",
    type: "object",
    aliases: ["chocolate", "chocolate bar", "candy bar", "chocolate sauce", "confectionery", "dough"],
    video: "/videos/chocolate.mp4",
    funFact: "Chocolate starts with cocoa beans that grow inside cocoa pods.",
    ecoTip: "Look for fair-trade chocolate that protects farmers and rainforests.",
    steps: [
      { title: "Cocoa Tree", emoji: "🌿", description: "Cocoa pods grow on cocoa trees." },
      { title: "Cocoa Beans", emoji: "🫘", description: "Beans are taken out of the pods." },
      { title: "Fermentation", emoji: "🧪", description: "The beans rest and develop flavor." },
      { title: "Grinding", emoji: "⚙️", description: "Roasted beans are ground into a paste." },
      { title: "Chocolate", emoji: "🍫", description: "The chocolate is molded into bars!" },
    ],
  },

  shoes: {
    id: "shoes",
    name: "Shoes",
    emoji: "👟",
    type: "object",
    aliases: ["shoe", "shoes", "sneaker", "running shoe", "loafer", "sandal", "clog", "cowboy boot"],
    video: "/videos/shoe.mp4",
    funFact: "A pair of shoes is made by combining several different materials and parts.",
    ecoTip: "Donate shoes you've outgrown so someone else can wear them.",
    steps: [
      { title: "Materials", emoji: "🧵", description: "Fabric, rubber and thread are gathered." },
      { title: "Cutting", emoji: "✂️", description: "Pieces are cut to the right shapes." },
      { title: "Sewing", emoji: "🪡", description: "The upper parts are stitched together." },
      { title: "Assembly", emoji: "🔧", description: "The sole is attached to the upper." },
      { title: "Shoes", emoji: "👟", description: "A brand new pair, ready to run!" },
    ],
  },

  butterfly: {
    id: "butterfly",
    name: "Butterfly",
    emoji: "🦋",
    type: "animal",
    aliases: [
      "butterfly",
      "monarch",
      "admiral",
      "ringlet",
      "sulphur butterfly",
      "cabbage butterfly",
      "lycaenid",
    ],
    video: "/videos/butterfly.mp4",
    funFact: "A butterfly goes through an amazing transformation called metamorphosis.",
    ecoTip: "Plant flowers in your garden to give butterflies food and shelter.",
    steps: [
      { title: "Egg", emoji: "🥚", description: "A tiny egg is laid on a leaf." },
      { title: "Caterpillar", emoji: "🐛", description: "The caterpillar eats and grows fast." },
      { title: "Chrysalis", emoji: "🫙", description: "It forms a chrysalis and transforms." },
      { title: "Butterfly", emoji: "🦋", description: "A beautiful butterfly takes flight!" },
    ],
  },

  frog: {
    id: "frog",
    name: "Frog",
    emoji: "🐸",
    type: "animal",
    aliases: ["frog", "tree frog", "bullfrog", "tailed frog", "toad", "tadpole"],
    video: "/videos/frog.mp4",
    funFact: "Frogs begin life in water as tadpoles before growing legs.",
    ecoTip: "Keep ponds and streams clean — frogs breathe through their skin.",
    steps: [
      { title: "Egg", emoji: "🥚", description: "Frogspawn floats in the water." },
      { title: "Tadpole", emoji: "🐟", description: "A tadpole hatches and swims with a tail." },
      { title: "Tadpole with Legs", emoji: "🐸", description: "Legs grow and the tail shrinks." },
      { title: "Adult Frog", emoji: "🐸", description: "The frog hops onto land!" },
    ],
  },

  bee: {
    id: "bee",
    name: "Bee",
    emoji: "🐝",
    type: "animal",
    aliases: ["bee", "honey bee", "honeycomb", "bumblebee", "apiary", "wasp", "hornet"],
    video: "/videos/bee.mp4",
    funFact: "Bees are important pollinators that help many plants reproduce.",
    ecoTip: "Leave wildflowers growing — they are a bee buffet!",
    steps: [
      { title: "Egg", emoji: "🥚", description: "A tiny egg is placed in a honeycomb cell." },
      { title: "Larva", emoji: "🐛", description: "The larva is fed and grows quickly." },
      { title: "Pupa", emoji: "🫙", description: "The cell is capped while it changes." },
      { title: "Adult Bee", emoji: "🐝", description: "The bee emerges to gather nectar!" },
    ],
  },

  ladybug: {
    id: "ladybug",
    name: "Ladybug",
    emoji: "🐞",
    type: "animal",
    aliases: ["ladybug", "ladybird", "ladybeetle", "lady beetle", "leaf beetle", "beetle"],
    video: "/videos/ladybug.mp4",
    funFact: "Ladybugs go through several stages before becoming adult insects.",
    ecoTip: "Ladybugs eat garden pests, so let them stay in the garden.",
    steps: [
      { title: "Egg", emoji: "🥚", description: "Clusters of eggs are laid under a leaf." },
      { title: "Larva", emoji: "🐛", description: "Spiky larvae hatch and hunt aphids." },
      { title: "Pupa", emoji: "🫙", description: "The larva attaches and becomes a pupa." },
      { title: "Adult Ladybug", emoji: "🐞", description: "A spotted ladybug appears!" },
    ],
  },

  spider: {
    id: "spider",
    name: "Spider",
    emoji: "🕷️",
    type: "animal",
    aliases: [
      "spider",
      "tarantula",
      "garden spider",
      "barn spider",
      "black widow",
      "wolf spider",
      "spider web",
    ],
    video: "/videos/spider.mp4",
    funFact: "Baby spiders are called spiderlings.",
    ecoTip: "Spiders keep insects in balance — gently move them outside.",
    steps: [
      { title: "Egg", emoji: "🥚", description: "Eggs are wrapped in a silk sac." },
      { title: "Spiderling", emoji: "🕷️", description: "Tiny spiderlings hatch out." },
      { title: "Growing", emoji: "🕸️", description: "They molt and spin bigger webs." },
      { title: "Adult Spider", emoji: "🕷️", description: "A full-grown spider at work!" },
    ],
  },
} satisfies Record<string, DiscoveryItem>;

export type ItemId = keyof typeof itemsById;

export const discoveryItems = Object.values(itemsById);
export const objects = discoveryItems.filter((item) => item.type === "object");
export const animals = discoveryItems.filter((item) => item.type === "animal");
export const TOTAL_ITEMS = discoveryItems.length;

export function getItem(id: string): DiscoveryItem | null {
  return Object.prototype.hasOwnProperty.call(itemsById, id)
    ? itemsById[id as ItemId]
    : null;
}
