/**
 * Premium furniture / material catalogue seed.
 * Local showroom assets + verified product photography.
 */

const local = (file) => `/images/${file}`;

const remote = (id, alt, { w = 1600, h = 2000 } = {}) => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`,
  alt,
  publicId: '',
  provider: 'local',
});

const L = (file, alt) => ({
  src: local(file),
  alt,
  publicId: '',
  provider: 'local',
});

export const designSeed = [
  // —— Wardrobes ——
  {
    title: 'Floor-to-Ceiling Bedroom Wardrobe Wall',
    collection: 'wardrobes',
    finishType: 'laminate',
    finish: 'Matte wood laminate',
    color: 'Walnut / Ivory',
    materials: ['Wood laminate', 'Soft-close hinges', 'Internal shelving'],
    description:
      'Full-height wardrobe elevation with calm matte shutters, organised storage and a straight-on showroom composition for master bedrooms.',
    coverImage: remote('photo-1595428774223-ef52624120d2', 'Full-height bedroom wardrobe wall'),
    images: [
      remote('photo-1595428774223-ef52624120d2', 'Wardrobe front elevation'),
      remote('photo-1631889993959-41b4e9c6e3c5', 'Wardrobe storage interior', { w: 1600, h: 1200 }),
    ],
    featured: true,
    order: 1,
  },
  {
    title: 'Soft Neutral Hinged Wardrobe Suite',
    collection: 'wardrobes',
    finishType: 'laminate',
    finish: 'Ivory matte laminate',
    color: 'Warm Ivory',
    materials: ['Ivory laminate', 'Ambient lighting', 'Drawer banks'],
    description:
      'Hinged wardrobe suite in warm ivory laminate with soft lighting—clean shutter planes for a premium apartment bedroom.',
    coverImage: remote('photo-1505693416388-ac5ce068fe85', 'Ivory hinged wardrobe suite'),
    images: [remote('photo-1505693416388-ac5ce068fe85', 'Neutral wardrobe elevation')],
    featured: true,
    order: 2,
  },
  {
    title: 'Contemporary Handleless Cupboard Wardrobe',
    collection: 'wardrobes',
    finishType: 'mixed',
    finish: 'Matte laminate + soft accents',
    color: 'Beige / Charcoal',
    materials: ['Matte laminate', 'Push-to-open', 'LED pelmet'],
    description:
      'Handleless wardrobe cupboard with continuous shutter lines and a discreet LED pelmet for modern bedrooms.',
    coverImage: remote('photo-1616486338812-3dadae4b4ace', 'Handleless wardrobe cupboard'),
    images: [remote('photo-1616486338812-3dadae4b4ace', 'Handleless cupboard elevation')],
    featured: false,
    order: 3,
  },
  {
    title: 'Wooden Texture Wardrobe Shutters',
    collection: 'wardrobes',
    finishType: 'wood',
    finish: 'Natural oak grain',
    color: 'Natural Oak',
    materials: ['Oak grain laminate', 'Brass hardware'],
    description:
      'Wooden textured wardrobe shutters with realistic grain—ideal when clients want warmth without solid timber cost.',
    coverImage: remote('photo-1595526114035-0d45ed16cfbf', 'Wooden textured wardrobe shutters'),
    images: [remote('photo-1595526114035-0d45ed16cfbf', 'Oak wardrobe shutters')],
    featured: false,
    order: 4,
  },

  // —— Cupboards ——
  {
    title: 'Four-Door Matte Cupboard Elevation',
    collection: 'cupboards',
    finishType: 'laminate',
    finish: 'Matte beige laminate',
    color: 'Warm Beige',
    materials: ['Matte laminate', 'Soft-close', 'Internal drawers'],
    description:
      'Straight-on four-door cupboard elevation in warm beige laminate—clear shutter rhythm for residential storage walls.',
    coverImage: remote('photo-1631679706909-1844bbd07221', 'Four-door matte cupboard elevation'),
    images: [remote('photo-1631679706909-1844bbd07221', 'Matte cupboard design')],
    featured: true,
    order: 1,
  },
  {
    title: 'Living Storage Cupboard Composition',
    collection: 'cupboards',
    finishType: 'laminate',
    finish: 'Walnut laminate panels',
    color: 'Walnut',
    materials: ['Walnut laminate', 'Open niches'],
    description:
      'Living-room cupboard composition with walnut laminate panels and open niches for display and daily storage.',
    coverImage: remote('photo-1586023492125-27b2c045efd7', 'Living storage cupboard composition'),
    images: [remote('photo-1586023492125-27b2c045efd7', 'Walnut cupboard living wall')],
    featured: false,
    order: 2,
  },
  {
    title: 'Dressing Cupboard with Soft Neutrals',
    collection: 'cupboards',
    finishType: 'mixed',
    finish: 'Ivory + wood accents',
    color: 'Ivory / Oak',
    materials: ['Ivory laminate', 'Oak accents', 'Mirror panel'],
    description:
      'Dressing cupboard design balancing ivory shutters with oak accents and mirrored panels.',
    coverImage: remote('photo-1524758631624-e2822e304c36', 'Dressing cupboard soft neutrals'),
    images: [remote('photo-1524758631624-e2822e304c36', 'Dressing cupboard')],
    featured: false,
    order: 3,
  },

  // —— Laminates ——
  {
    title: 'Warm Timber Laminate Grain Study',
    collection: 'laminates',
    finishType: 'laminate',
    finish: 'Timber wood grain',
    color: 'Warm Timber',
    materials: ['Decorative wood laminate'],
    description:
      'Close study of warm timber-grain decorative laminate for wardrobe shutters, tall units and TV panels.',
    coverImage: remote('photo-1615873968403-89e068629265', 'Warm timber laminate grain', {
      w: 1600,
      h: 1600,
    }),
    images: [
      remote('photo-1615873968403-89e068629265', 'Timber laminate texture', { w: 1600, h: 1600 }),
    ],
    featured: true,
    order: 1,
  },
  {
    title: 'Olive Soft-Tone Laminate Surface',
    collection: 'laminates',
    finishType: 'laminate',
    finish: 'Matte solid olive',
    color: 'Olive',
    materials: ['Matte solid laminate'],
    description:
      'Soft olive matte laminate surface for calm shutter planes and modern cupboard combinations.',
    coverImage: remote('photo-1618220179428-22790b461013', 'Olive matte laminate surface', {
      w: 1600,
      h: 1600,
    }),
    images: [remote('photo-1618220179428-22790b461013', 'Olive laminate', { w: 1600, h: 1600 })],
    featured: false,
    order: 2,
  },
  {
    title: 'Charcoal Matte Laminate Board',
    collection: 'laminates',
    finishType: 'laminate',
    finish: 'Matte charcoal',
    color: 'Charcoal',
    materials: ['Matte laminate board'],
    description:
      'Deep charcoal matte laminate board for contemporary feature shutters and modular kitchen tall units.',
    coverImage: remote('photo-1615529328331-f8917597711f', 'Charcoal matte laminate board', {
      w: 1600,
      h: 1600,
    }),
    images: [remote('photo-1615529328331-f8917597711f', 'Charcoal laminate', { w: 1600, h: 1600 })],
    featured: true,
    order: 3,
  },
  {
    title: 'Beige Fabric-Feel Laminate Mood',
    collection: 'laminates',
    finishType: 'laminate',
    finish: 'Soft beige texture',
    color: 'Warm Beige',
    materials: ['Textured laminate'],
    description:
      'Soft beige textured laminate mood for quiet residential cabinetry and wardrobe combinations.',
    coverImage: remote('photo-1493666438817-866a91353ca9', 'Beige textured laminate mood', {
      w: 1600,
      h: 1600,
    }),
    images: [remote('photo-1493666438817-866a91353ca9', 'Beige laminate texture', { w: 1600, h: 1600 })],
    featured: false,
    order: 4,
  },

  // —— Acrylic ——
  {
    title: 'High-Gloss White Acrylic Kitchen Cabinets',
    collection: 'acrylic',
    finishType: 'acrylic',
    finish: 'High-gloss acrylic',
    color: 'Pure White',
    materials: ['High-gloss acrylic', 'Reflective shutters'],
    description:
      'Reflective white acrylic kitchen cabinets with crisp edges—premium glossy finish for modular kitchens.',
    coverImage: remote('photo-1556912172-45b7abe8b7e1', 'High-gloss white acrylic kitchen cabinets'),
    images: [remote('photo-1556912172-45b7abe8b7e1', 'Acrylic kitchen shutters')],
    featured: true,
    order: 1,
  },
  {
    title: 'Gloss Acrylic Modular Base Units',
    collection: 'acrylic',
    finishType: 'acrylic',
    finish: 'Gloss acrylic',
    color: 'Soft Grey',
    materials: ['Gloss acrylic', 'Handleless profile'],
    description:
      'Modular base units in gloss acrylic with handleless profiles and soft grey reflections.',
    coverImage: remote('photo-1556912167-f556f1f39fdf', 'Gloss acrylic modular base units'),
    images: [remote('photo-1556912167-f556f1f39fdf', 'Acrylic modular cabinets')],
    featured: false,
    order: 2,
  },
  {
    title: 'Two-Tone Acrylic & Laminate Kitchen',
    collection: 'acrylic',
    finishType: 'mixed',
    finish: 'Acrylic + laminate combination',
    color: 'White / Walnut',
    materials: ['White acrylic', 'Walnut laminate'],
    description:
      'Two-tone kitchen combining glossy acrylic uppers with warm laminate bases for balanced luxury.',
    coverImage: remote('photo-1600585154526-990dced4db0d', 'Two-tone acrylic laminate kitchen'),
    images: [remote('photo-1600585154526-990dced4db0d', 'Acrylic laminate kitchen')],
    featured: true,
    order: 3,
  },

  // —— Modular kitchens ——
  {
    title: 'Complete Modular Kitchen Cabinet Set',
    collection: 'modular-kitchens',
    finishType: 'mixed',
    finish: 'Laminate + acrylic shutters',
    color: 'Walnut / Ivory',
    materials: ['Walnut laminate', 'Ivory shutters', 'Tall pantry'],
    description:
      'Complete modular kitchen with upper and lower cabinets, tall storage and a warm walnut–ivory shutter combination.',
    coverImage: remote('photo-1556909114-f6e7ad7d3136', 'Complete modular kitchen cabinets'),
    images: [
      remote('photo-1556909114-f6e7ad7d3136', 'Modular kitchen elevation'),
      remote('photo-1565538810643-b5bdb714032a', 'Kitchen cabinet storage wall', { w: 1600, h: 1200 }),
    ],
    featured: true,
    order: 1,
  },
  {
    title: 'Tall Pantry & Cabinet Storage Wall',
    collection: 'modular-kitchens',
    finishType: 'laminate',
    finish: 'Matte laminate',
    color: 'Warm Grey',
    materials: ['Matte laminate', 'Pull-out pantry'],
    description:
      'Floor-to-ceiling pantry and cabinet storage wall with organised modular internals.',
    coverImage: remote('photo-1565538810643-b5bdb714032a', 'Tall pantry cabinet storage wall'),
    images: [remote('photo-1565538810643-b5bdb714032a', 'Tall pantry unit')],
    featured: false,
    order: 2,
  },
  {
    title: 'Island Kitchen with Cabinet Bases',
    collection: 'modular-kitchens',
    finishType: 'acrylic',
    finish: 'Gloss cabinet bases',
    color: 'Soft Neutral',
    materials: ['Gloss cabinets', 'Stone countertop'],
    description:
      'Island kitchen design focusing on cabinet base units, storage rhythm and premium showroom lighting.',
    coverImage: remote('photo-1600566753190-17f0baa2a6c3', 'Island kitchen cabinet bases'),
    images: [remote('photo-1600566753190-17f0baa2a6c3', 'Kitchen island cabinets')],
    featured: true,
    order: 3,
  },
  {
    title: 'Modern Upper & Lower Cabinet Pairing',
    collection: 'modular-kitchens',
    finishType: 'laminate',
    finish: 'Two-tone laminate',
    color: 'Ivory / Graphite',
    materials: ['Laminate shutters', 'Soft-close drawers'],
    description:
      'Modern upper and lower cabinet pairing with contrasting laminate tones for clear kitchen zoning.',
    coverImage: remote('photo-1600573472592-401b489a3cdc', 'Upper and lower kitchen cabinets'),
    images: [remote('photo-1600573472592-401b489a3cdc', 'Kitchen cabinet pairing')],
    featured: false,
    order: 4,
  },

  // —— TV units ——
  {
    title: 'Minimal TV Unit with Mandir Niche',
    collection: 'tv-units',
    finishType: 'laminate',
    finish: 'Warm wood laminate',
    color: 'Walnut / White',
    materials: ['Wood laminate', 'Backlit niche', 'Storage drawers'],
    description:
      'Minimalist TV unit with integrated mandir niche—balanced storage, clean shutters and warm lighting.',
    coverImage: L('tv-unit-mandir.jpg', 'TV unit with mandir design'),
    images: [
      L('tv-unit-mandir.jpg', 'TV unit elevation'),
      L('home-design.jpg', 'Media wall living composition'),
    ],
    featured: true,
    order: 1,
  },
  {
    title: 'Wall-Mounted Media Cabinet',
    collection: 'tv-units',
    finishType: 'laminate',
    finish: 'Matte laminate panels',
    color: 'Beige / Charcoal',
    materials: ['Matte laminate', 'Floating shelves'],
    description:
      'Wall-mounted media cabinet with floating shelves and soft matte laminate panels.',
    coverImage: L('interior-05.jpeg', 'Wall-mounted media storage'),
    images: [L('interior-05.jpeg', 'Media cabinet wall')],
    featured: false,
    order: 2,
  },
  {
    title: 'Living Media Wall Storage Unit',
    collection: 'tv-units',
    finishType: 'mixed',
    finish: 'Walnut + ivory panels',
    color: 'Walnut / Ivory',
    materials: ['Walnut panels', 'Ivory cabinets'],
    description:
      'Living media wall combining storage cabinets with warm walnut paneling.',
    coverImage: L('living-modern.jpg', 'Living media wall storage'),
    images: [L('living-modern.jpg', 'Media wall cabinets')],
    featured: false,
    order: 3,
  },

  // —— Wall panels ——
  {
    title: 'Walnut Slat Feature Wall Panel',
    collection: 'wall-panels',
    finishType: 'wood',
    finish: 'Walnut slats',
    color: 'Walnut',
    materials: ['Walnut slats', 'Feature lighting'],
    description:
      'Decorative walnut slat wall panel system for living-room feature walls and TV backdrops.',
    coverImage: L('living-portrait-walnut.webp', 'Walnut slat feature wall'),
    images: [L('living-portrait-walnut.webp', 'Walnut wall panel')],
    featured: true,
    order: 1,
  },
  {
    title: 'Ivory Decorative Wall Panel Composition',
    collection: 'wall-panels',
    finishType: 'paint',
    finish: 'Ivory panel moulding',
    color: 'Warm Ivory',
    materials: ['Panel moulding', 'Ivory finish'],
    description:
      'Elegant ivory wall panel composition for bedrooms and formal living spaces.',
    coverImage: L('living-portrait-cream.webp', 'Ivory decorative wall panels'),
    images: [L('living-portrait-cream.webp', 'Decorative wall panel')],
    featured: false,
    order: 2,
  },
  {
    title: 'Luxury Feature Wall with Soft Lighting',
    collection: 'wall-panels',
    finishType: 'mixed',
    finish: 'Gold accent panels',
    color: 'Ivory / Gold',
    materials: ['Decorative panels', 'Ambient lighting'],
    description:
      'Luxury feature wall using soft ivory planes and metallic accents for premium living rooms.',
    coverImage: L('luxury-gold-white.webp', 'Luxury feature wall panels'),
    images: [L('luxury-gold-white.webp', 'Gold ivory wall panel')],
    featured: false,
    order: 3,
  },

  // —— Materials ——
  {
    title: 'Warm Neutral Material Combination',
    collection: 'materials',
    finishType: 'mixed',
    finish: 'Walnut + ivory + brass',
    color: 'Warm Neutral',
    materials: ['Walnut', 'Ivory', 'Brass accents'],
    description:
      'Curated warm-neutral material combination for complete home interiors—wood, soft ivory and metal accents.',
    coverImage: L('luxury-gold-white.webp', 'Warm luxury material combination'),
    images: [
      L('living-portrait-walnut.webp', 'Walnut living materials'),
      L('interior-00.jpeg', 'Marble and warm finishes'),
    ],
    featured: true,
    order: 1,
  },
  {
    title: 'White Pooja Cabinet Finish Study',
    collection: 'materials',
    finishType: 'laminate',
    finish: 'White laminate with storage',
    color: 'White / Soft Gold',
    materials: ['White laminate', 'Ambient lighting'],
    description:
      'Pooja cabinet finish study in crisp white laminate with integrated storage and soft lighting.',
    coverImage: L('pooja-unit-white.jpg', 'White pooja unit with storage'),
    images: [L('pooja-unit-white.jpg', 'Pooja cabinet')],
    featured: false,
    order: 2,
  },
  {
    title: 'Beige & Olive Soft Texture Pairing',
    collection: 'materials',
    finishType: 'mixed',
    finish: 'Beige + olive textiles',
    color: 'Beige / Olive',
    materials: ['Beige surfaces', 'Olive soft furnishings'],
    description:
      'Soft beige and olive material pairing for calm residential interiors and furniture coordination.',
    coverImage: L('interior-01.jpeg', 'Beige and olive interior materials'),
    images: [L('interior-01.jpeg', 'Soft texture material pairing')],
    featured: false,
    order: 3,
  },
  {
    title: 'Contemporary Home Material Moodboard',
    collection: 'materials',
    finishType: 'mixed',
    finish: 'Timber + soft neutrals',
    color: 'Timber / Cream',
    materials: ['Timber tones', 'Cream upholstery'],
    description:
      'Contemporary material moodboard showing timber cabinetry tones against soft cream living finishes.',
    coverImage: L('contemporary-home.jpg', 'Contemporary home material moodboard'),
    images: [L('contemporary-home.jpg', 'Contemporary materials')],
    featured: false,
    order: 4,
  },
];
