/**
 * Local J&J Interiors photography from /public/images.
 * Served at /images/* — interior design only.
 */

const local = (file) => `/images/${file}`

export const studioImages = {
  heroLiving: {
    src: local('living-luxury.avif'),
    alt: 'Luxury living room with warm lighting and refined seating',
  },
  livingWarm: {
    src: local('living-portrait-cream.webp'),
    alt: 'Warm cream living room with layered textiles and soft daylight',
  },
  livingModern: {
    src: local('living-modern.jpg'),
    alt: 'Modern living corner with walnut slats, marble shelf, and soft seating',
  },
  livingRefined: {
    src: local('interior-01.jpeg'),
    alt: 'Refined living room with sage walls, marble table, and woven pendants',
  },
  livingMinimal: {
    src: local('interior-02.jpeg'),
    alt: 'Minimal living room with charcoal wall and ivory sofa',
  },
  livingOrganic: {
    src: local('interior-03.jpeg'),
    alt: 'Organic living room with arched niche and cream seating',
  },
  livingSectional: {
    src: local('contemporary-home.jpg'),
    alt: 'Contemporary living room with sectional sofa and teal accent wall',
  },
  livingPortraitWalnut: {
    src: local('living-portrait-walnut.webp'),
    alt: 'Portrait living interior with walnut finishes and quiet seating',
  },
  sittingRoom: {
    src: local('sitting-room.webp'),
    alt: 'Comfortable sitting room with warm residential atmosphere',
  },
  foyerMarble: {
    src: local('interior-00.jpeg'),
    alt: 'Marble foyer with walnut staircase and sculptural lounge chairs',
  },
  diningQuiet: {
    src: local('interior-03.jpeg'),
    alt: 'Quiet lounge and dining-adjacent seating with soft neutrals',
  },
  diningLiving: {
    src: local('living-sectional.avif'),
    alt: 'Living seating with wooden coffee table and indoor plants',
  },
  kitchenStone: {
    src: local('home-design.jpg'),
    alt: 'Living room TV wall with walnut panel and false ceiling cove light',
  },
  kitchenIsland: {
    src: local('living-modern.jpg'),
    alt: 'Warm timber feature wall and marble detailing',
  },
  kitchenWarm: {
    src: local('luxury-gold-white.webp'),
    alt: 'Luxury ivory and gold interior with marble finishes',
  },
  bedroomCalm: {
    src: local('living-portrait-cream.webp'),
    alt: 'Calm residential interior with soft cream palette',
  },
  bedroomSuite: {
    src: local('living-portrait-walnut.webp'),
    alt: 'Suite interior with walnut tones and layered comfort',
  },
  kidsBedroom: {
    src: local('interior-02.jpeg'),
    alt: 'Soft minimal room suited to a calm kids bedroom mood',
  },
  wardrobeJoinery: {
    src: local('interior-05.jpeg'),
    alt: 'Floor-to-ceiling walnut cabinetry with integrated storage',
  },
  dressingRoom: {
    src: local('interior-04.jpeg'),
    alt: 'Custom wall unit with storage niches and soft LED lighting',
  },
  bathroomSpa: {
    src: local('luxury-gold-white.webp'),
    alt: 'Spa-like luxury interior with marble and warm metal accents',
  },
  openPlan: {
    src: local('contemporary-home.jpg'),
    alt: 'Open living interior with balcony light and complete home finishes',
  },
  completeHome: {
    src: local('tv-unit-mandir.jpg'),
    alt: 'Complete apartment living wall with TV unit and pooja mandir',
  },
  mediaWall: {
    src: local('home-design.jpg'),
    alt: 'TV unit with walnut panel, arched niche, and cove lighting',
  },
  falseCeiling: {
    src: local('home-design.jpg'),
    alt: 'False ceiling cove lighting around a living media wall',
  },
  tvUnit: {
    src: local('tv-unit-mandir.jpg'),
    alt: 'Minimalist TV unit with integrated mandir niche',
  },
  tvUnitLiving: {
    src: local('interior-04.jpeg'),
    alt: 'Living room TV wall with marble panels and floating console',
  },
  tvUnitWalnut: {
    src: local('interior-05.jpeg'),
    alt: 'Walnut entertainment unit with open display and soft spotlights',
  },
  tvUnitCombined: {
    src: local('interior-06.jpeg'),
    alt: 'Combined TV and pooja wall with jali detailing and floating console',
  },
  poojaQuiet: {
    src: local('pooja-unit-white.jpg'),
    alt: 'White pooja unit with marble finish, storage, and warm cove light',
  },
  poojaMandir: {
    src: local('tv-unit-mandir.jpg'),
    alt: 'Pooja mandir integrated beside a living room TV unit',
  },
  emptyRoom: {
    src: local('interior-02.jpeg'),
    alt: 'Minimal room before fuller styling and layering',
  },
  datedLiving: {
    src: local('velvet-armchair.avif'),
    alt: 'Simple seating corner before a full living redesign',
  },
  consultationCorner: {
    src: local('living-modern.jpg'),
    alt: 'Quiet consultation corner with timber, marble, and soft seating',
  },
  materialDetail: {
    src: local('velvet-armchair.avif'),
    alt: 'Material vignette with velvet armchair and framed artwork',
  },
  timberWarm: {
    src: local('living-eclectic.avif'),
    alt: 'Warm living vignette with armchair, plants, and timber accents',
  },
  livingOrange: {
    src: local('living-orange-sofa.jpg'),
    alt: 'Modern apartment living room with orange sofa and colorful walls',
  },
}

/** Full gallery-ready set used by seed + public fallbacks */
export const galleryLocalImages = [
  { file: 'living-luxury.avif', title: 'Luxury living lounge', category: 'Living Room', caption: 'Warm lighting and refined residential seating.', alt: 'Luxury living room interior' },
  { file: 'living-portrait-cream.webp', title: 'Cream living pavilion', category: 'Living Room', caption: 'Soft neutrals and layered comfort.', alt: 'Cream living room interior' },
  { file: 'living-portrait-walnut.webp', title: 'Walnut living portrait', category: 'Living Room', caption: 'Walnut finishes with quiet seating.', alt: 'Walnut-toned living interior' },
  { file: 'living-modern.jpg', title: 'Timber feature lounge', category: 'Living Room', caption: 'Walnut slats, marble shelf, soft chairs.', alt: 'Modern living corner with walnut slats' },
  { file: 'contemporary-home.jpg', title: 'Contemporary gathering room', category: 'Living Room', caption: 'Sectional seating and balcony light.', alt: 'Contemporary living room interior' },
  { file: 'sitting-room.webp', title: 'Family sitting room', category: 'Living Room', caption: 'Everyday comfort with warm atmosphere.', alt: 'Residential sitting room' },
  { file: 'interior-01.jpeg', title: 'Sage living composition', category: 'Living Room', caption: 'Woven pendants and marble table.', alt: 'Sage green living room' },
  { file: 'interior-03.jpeg', title: 'Arched niche lounge', category: 'Living Room', caption: 'Organic neutrals and soft daylight.', alt: 'Organic living room with arched niche' },
  { file: 'interior-00.jpeg', title: 'Marble foyer', category: 'Complete Home Interiors', caption: 'Walnut stair and sculptural lounge chairs.', alt: 'Marble foyer interior' },
  { file: 'home-design.jpg', title: 'Media wall with cove light', category: 'TV Units', caption: 'Walnut TV panel and false ceiling glow.', alt: 'TV unit with false ceiling lighting' },
  { file: 'tv-unit-mandir.jpg', title: 'TV unit with mandir', category: 'TV Units', caption: 'Minimal TV wall with integrated pooja niche.', alt: 'TV unit with mandir design' },
  { file: 'interior-04.jpeg', title: 'Marble media elevation', category: 'TV Units', caption: 'Floating console and warm LED framing.', alt: 'Living room TV wall with marble panels' },
  { file: 'interior-05.jpeg', title: 'Walnut entertainment wall', category: 'TV Units', caption: 'Full-height joinery with display niches.', alt: 'Walnut entertainment unit' },
  { file: 'interior-06.jpeg', title: 'TV and pooja wall', category: 'TV Units', caption: 'Combined living elevation with jali detail.', alt: 'Combined TV and pooja wall' },
  { file: 'pooja-unit-white.jpg', title: 'White pooja unit', category: 'Pooja Room', caption: 'Marble finish, storage, and serene light.', alt: 'White pooja unit with storage' },
  { file: 'luxury-gold-white.webp', title: 'Ivory and gold lobby lounge', category: 'Complete Home Interiors', caption: 'Marble, gold accents, and soft seating.', alt: 'Luxury ivory and gold interior' },
  { file: 'living-sectional.avif', title: 'Sectional with timber table', category: 'Living Room', caption: 'Modular sofa and indoor planting.', alt: 'Living room sectional with wooden table' },
  { file: 'living-eclectic.avif', title: 'Eclectic armchair vignette', category: 'Living Room', caption: 'Furniture finishes and plant styling.', alt: 'Eclectic living room furniture vignette' },
  { file: 'velvet-armchair.avif', title: 'Velvet armchair detail', category: 'Living Room', caption: 'Textile and artwork material story.', alt: 'Velvet armchair and picture frame' },
  { file: 'living-orange-sofa.jpg', title: 'Colourful apartment lounge', category: 'Living Room', caption: 'Bold sofa against modern apartment walls.', alt: 'Modern apartment with orange sofa' },
  { file: 'interior-02.jpeg', title: 'Charcoal wall lounge', category: 'Living Room', caption: 'Minimal sofa against a dark feature wall.', alt: 'Minimal living room with charcoal wall' },
]
