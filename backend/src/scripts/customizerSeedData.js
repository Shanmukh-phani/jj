/** Photorealistic two-tone / material preview variants for interactive customizer. */

const local = (file, alt) => ({
  src: `/images/${file}`,
  alt,
  publicId: '',
  provider: 'local',
});

const remote = (id, alt, { w = 1200, h = 1500 } = {}) => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`,
  alt,
  publicId: '',
  provider: 'local',
});

function materialOption({ key, label, swatchColor, finish, materialType, preview }) {
  return {
    key,
    label,
    swatchColor,
    finish,
    materialType,
    previewImage: preview,
  };
}

function buildSceneCustomizer({ baseImage, materials, finishOptions, handleOptions, doorOptions }) {
  const materialGroup = {
    key: 'shutter-material',
    label: 'Shutter material',
    type: 'material',
    layerKey: 'base',
    defaultOptionKey: materials[0]?.key,
    options: materials,
  };

  const finishGroup = finishOptions?.length
    ? {
        key: 'finish',
        label: 'Finish',
        type: 'finish',
        layerKey: 'base',
        defaultOptionKey: finishOptions[0]?.key,
        options: finishOptions,
      }
    : null;

  const handleGroup = handleOptions?.length
    ? {
        key: 'handles',
        label: 'Handle design',
        type: 'handle',
        layerKey: 'handles',
        defaultOptionKey: handleOptions[0]?.key,
        options: handleOptions,
      }
    : null;

  const doorGroup = doorOptions?.length
    ? {
        key: 'door-style',
        label: 'Door / shutter style',
        type: 'door',
        layerKey: 'base',
        defaultOptionKey: doorOptions[0]?.key,
        options: doorOptions,
      }
    : null;

  return {
    enabled: true,
    canvasWidth: 1200,
    canvasHeight: 1500,
    baseImage,
    optionGroups: [materialGroup, finishGroup, doorGroup, handleGroup].filter(Boolean),
    layers: [
      {
        key: 'base',
        label: 'Furniture base',
        type: 'base',
        zIndex: 1,
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        image: baseImage,
        opacity: 1,
        variants: [],
      },
    ],
  };
}

/** Map design slug → customizer config */
export const customizerBySlug = {
  'floor-to-ceiling-bedroom-wardrobe-wall': buildSceneCustomizer({
    baseImage: remote('photo-1595428774223-ef52624120d2', 'Wardrobe base'),
    materials: [
      materialOption({
        key: 'walnut-matte',
        label: 'Walnut laminate',
        swatchColor: '#88745C',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1595428774223-ef52624120d2', 'Walnut wardrobe'),
      }),
      materialOption({
        key: 'ivory-matte',
        label: 'Ivory laminate',
        swatchColor: '#F8F6F1',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1505693416388-ac5ce068fe85', 'Ivory wardrobe'),
      }),
      materialOption({
        key: 'oak-grain',
        label: 'Oak wood grain',
        swatchColor: '#C4A574',
        finish: 'Textured',
        materialType: 'wood',
        preview: remote('photo-1595526114035-0d45ed16cfbf', 'Oak wardrobe'),
      }),
      materialOption({
        key: 'beige-handleless',
        label: 'Beige handleless',
        swatchColor: '#E9DFD0',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1616486338812-3dadae4b4ace', 'Beige wardrobe'),
      }),
      materialOption({
        key: 'charcoal-acrylic',
        label: 'Charcoal acrylic',
        swatchColor: '#374151',
        finish: 'Glossy',
        materialType: 'acrylic',
        preview: remote('photo-1631679706909-1844bbd07221', 'Charcoal wardrobe'),
      }),
    ],
    finishOptions: [
      materialOption({
        key: 'matte',
        label: 'Matte',
        swatchColor: '#E9DFD0',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1595428774223-ef52624120d2', 'Matte finish wardrobe'),
      }),
      materialOption({
        key: 'glossy',
        label: 'High gloss',
        swatchColor: '#FFFFFF',
        finish: 'Glossy',
        materialType: 'acrylic',
        preview: remote('photo-1556912172-45b7abe8b7e1', 'Gloss finish cabinets'),
      }),
    ],
    doorOptions: [
      materialOption({
        key: 'hinged',
        label: 'Hinged shutters',
        swatchColor: '#88745C',
        finish: 'Hinged',
        materialType: 'laminate',
        preview: remote('photo-1505693416388-ac5ce068fe85', 'Hinged wardrobe'),
      }),
      materialOption({
        key: 'handleless',
        label: 'Handleless',
        swatchColor: '#D9D2C5',
        finish: 'Handleless',
        materialType: 'laminate',
        preview: remote('photo-1616486338812-3dadae4b4ace', 'Handleless wardrobe'),
      }),
    ],
    handleOptions: [
      {
        key: 'none',
        label: 'No handles',
        swatchColor: '#F8F6F1',
        finish: 'Handleless',
        materialType: 'other',
      },
      {
        key: 'profile',
        label: 'Profile handles',
        swatchColor: '#C5A46E',
        finish: 'Metal profile',
        materialType: 'metal',
      },
      {
        key: 'knob',
        label: 'Brass knobs',
        swatchColor: '#B08A4F',
        finish: 'Brass',
        materialType: 'metal',
      },
    ],
  }),

  'soft-neutral-hinged-wardrobe-suite': buildSceneCustomizer({
    baseImage: remote('photo-1505693416388-ac5ce068fe85', 'Ivory wardrobe base'),
    materials: [
      materialOption({
        key: 'ivory',
        label: 'Warm ivory',
        swatchColor: '#F8F6F1',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1505693416388-ac5ce068fe85', 'Ivory suite'),
      }),
      materialOption({
        key: 'sage',
        label: 'Sage mist',
        swatchColor: '#C5CBB3',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1586023492125-27b2c045efd7', 'Sage wardrobe mood'),
      }),
      materialOption({
        key: 'walnut',
        label: 'Walnut',
        swatchColor: '#88745C',
        finish: 'Matte',
        materialType: 'wood',
        preview: remote('photo-1595428774223-ef52624120d2', 'Walnut suite'),
      }),
      materialOption({
        key: 'blush',
        label: 'Blush clay',
        swatchColor: '#D9B3A3',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1524758631624-e2822e304c36', 'Blush dressing cupboard'),
      }),
    ],
    finishOptions: [
      materialOption({
        key: 'matte',
        label: 'Matte laminate',
        swatchColor: '#E9DFD0',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1505693416388-ac5ce068fe85', 'Matte ivory'),
      }),
      materialOption({
        key: 'acrylic-gloss',
        label: 'Acrylic gloss',
        swatchColor: '#FFFFFF',
        finish: 'Glossy',
        materialType: 'acrylic',
        preview: remote('photo-1556912167-f556f1f39fdf', 'Acrylic gloss cabinets'),
      }),
    ],
  }),

  'handleless-modular-kitchen-in-walnut-ivory': null, // filled below with kitchen slug keys

  'complete-modular-kitchen-cabinet-set': buildSceneCustomizer({
    baseImage: remote('photo-1556909114-f6e7ad7d3136', 'Modular kitchen base'),
    materials: [
      materialOption({
        key: 'walnut-ivory',
        label: 'Walnut & ivory',
        swatchColor: '#88745C',
        finish: 'Mixed',
        materialType: 'laminate',
        preview: remote('photo-1556909114-f6e7ad7d3136', 'Walnut ivory kitchen'),
      }),
      materialOption({
        key: 'white-acrylic',
        label: 'White acrylic',
        swatchColor: '#FFFFFF',
        finish: 'Glossy',
        materialType: 'acrylic',
        preview: remote('photo-1556912172-45b7abe8b7e1', 'White acrylic kitchen'),
      }),
      materialOption({
        key: 'two-tone',
        label: 'Two-tone acrylic',
        swatchColor: '#D9D2C5',
        finish: 'Glossy',
        materialType: 'acrylic',
        preview: remote('photo-1600585154526-990dced4db0d', 'Two-tone kitchen'),
      }),
      materialOption({
        key: 'grey-matte',
        label: 'Warm grey matte',
        swatchColor: '#9CA3AF',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1565538810643-b5bdb714032a', 'Grey matte kitchen'),
      }),
      materialOption({
        key: 'island-gloss',
        label: 'Island gloss',
        swatchColor: '#F8F6F1',
        finish: 'Glossy',
        materialType: 'acrylic',
        preview: remote('photo-1600566753190-17f0baa2a6c3', 'Island kitchen'),
      }),
    ],
    finishOptions: [
      materialOption({
        key: 'matte',
        label: 'Matte laminate',
        swatchColor: '#E9DFD0',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1565538810643-b5bdb714032a', 'Matte kitchen'),
      }),
      materialOption({
        key: 'gloss',
        label: 'High-gloss acrylic',
        swatchColor: '#FFFFFF',
        finish: 'Glossy',
        materialType: 'acrylic',
        preview: remote('photo-1556912172-45b7abe8b7e1', 'Gloss kitchen'),
      }),
    ],
    doorOptions: [
      materialOption({
        key: 'shaker-free',
        label: 'Flat shutters',
        swatchColor: '#F8F6F1',
        finish: 'Flat',
        materialType: 'laminate',
        preview: remote('photo-1556909114-f6e7ad7d3136', 'Flat shutter kitchen'),
      }),
      materialOption({
        key: 'upper-lower',
        label: 'Upper & lower combo',
        swatchColor: '#88745C',
        finish: 'Mixed',
        materialType: 'laminate',
        preview: remote('photo-1600573472592-401b489a3cdc', 'Upper lower cabinets'),
      }),
    ],
    handleOptions: [
      { key: 'handleless', label: 'Handleless', swatchColor: '#F8F6F1', finish: 'Handleless', materialType: 'other' },
      { key: 'profile', label: 'G profile', swatchColor: '#C5A46E', finish: 'Profile', materialType: 'metal' },
      { key: 'bar', label: 'Bar handles', swatchColor: '#6B7280', finish: 'Metal bar', materialType: 'metal' },
    ],
  }),

  'minimal-tv-unit-with-mandir-niche': buildSceneCustomizer({
    baseImage: local('tv-unit-mandir.jpg', 'TV unit base'),
    materials: [
      materialOption({
        key: 'walnut-white',
        label: 'Walnut & white',
        swatchColor: '#88745C',
        finish: 'Matte',
        materialType: 'laminate',
        preview: local('tv-unit-mandir.jpg', 'Walnut white TV unit'),
      }),
      materialOption({
        key: 'media-wall',
        label: 'Media wall storage',
        swatchColor: '#E9DFD0',
        finish: 'Matte',
        materialType: 'laminate',
        preview: local('interior-05.jpeg', 'Media wall'),
      }),
      materialOption({
        key: 'living-modern',
        label: 'Modern living wall',
        swatchColor: '#5F5140',
        finish: 'Wood',
        materialType: 'wood',
        preview: local('living-modern.jpg', 'Modern TV wall'),
      }),
      materialOption({
        key: 'home-design',
        label: 'Warm media composition',
        swatchColor: '#C4A574',
        finish: 'Mixed',
        materialType: 'laminate',
        preview: local('home-design.jpg', 'Warm media wall'),
      }),
    ],
    finishOptions: [
      materialOption({
        key: 'matte',
        label: 'Matte laminate',
        swatchColor: '#E9DFD0',
        finish: 'Matte',
        materialType: 'laminate',
        preview: local('tv-unit-mandir.jpg', 'Matte TV unit'),
      }),
      materialOption({
        key: 'wood',
        label: 'Wood texture',
        swatchColor: '#88745C',
        finish: 'Wood grain',
        materialType: 'wood',
        preview: local('living-modern.jpg', 'Wood TV wall'),
      }),
    ],
  }),

  'four-door-matte-cupboard-elevation': buildSceneCustomizer({
    baseImage: remote('photo-1631679706909-1844bbd07221', 'Cupboard base'),
    materials: [
      materialOption({
        key: 'beige',
        label: 'Warm beige',
        swatchColor: '#E9DFD0',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1631679706909-1844bbd07221', 'Beige cupboard'),
      }),
      materialOption({
        key: 'walnut',
        label: 'Walnut panels',
        swatchColor: '#88745C',
        finish: 'Matte',
        materialType: 'wood',
        preview: remote('photo-1586023492125-27b2c045efd7', 'Walnut cupboard'),
      }),
      materialOption({
        key: 'ivory-oak',
        label: 'Ivory & oak',
        swatchColor: '#F8F6F1',
        finish: 'Mixed',
        materialType: 'laminate',
        preview: remote('photo-1524758631624-e2822e304c36', 'Ivory oak cupboard'),
      }),
      materialOption({
        key: 'handleless-beige',
        label: 'Handleless beige',
        swatchColor: '#D9D2C5',
        finish: 'Matte',
        materialType: 'laminate',
        preview: remote('photo-1616486338812-3dadae4b4ace', 'Handleless cupboard'),
      }),
    ],
    doorOptions: [
      materialOption({
        key: 'four-door',
        label: 'Four-door',
        swatchColor: '#E9DFD0',
        finish: 'Hinged',
        materialType: 'laminate',
        preview: remote('photo-1631679706909-1844bbd07221', 'Four door'),
      }),
      materialOption({
        key: 'handleless',
        label: 'Handleless elevation',
        swatchColor: '#F8F6F1',
        finish: 'Handleless',
        materialType: 'laminate',
        preview: remote('photo-1616486338812-3dadae4b4ace', 'Handleless elevation'),
      }),
    ],
  }),
};

customizerBySlug['island-kitchen-with-cabinet-bases'] =
  customizerBySlug['complete-modular-kitchen-cabinet-set'];

customizerBySlug['high-gloss-white-acrylic-kitchen-cabinets'] = buildSceneCustomizer({
  baseImage: remote('photo-1556912172-45b7abe8b7e1', 'Acrylic kitchen base'),
  materials: [
    materialOption({
      key: 'white-gloss',
      label: 'White high-gloss',
      swatchColor: '#FFFFFF',
      finish: 'Glossy',
      materialType: 'acrylic',
      preview: remote('photo-1556912172-45b7abe8b7e1', 'White acrylic'),
    }),
    materialOption({
      key: 'soft-grey',
      label: 'Soft grey gloss',
      swatchColor: '#E5E7EB',
      finish: 'Glossy',
      materialType: 'acrylic',
      preview: remote('photo-1556912167-f556f1f39fdf', 'Grey acrylic'),
    }),
    materialOption({
      key: 'two-tone',
      label: 'Two-tone acrylic',
      swatchColor: '#D9D2C5',
      finish: 'Glossy',
      materialType: 'acrylic',
      preview: remote('photo-1600585154526-990dced4db0d', 'Two-tone acrylic'),
    }),
    materialOption({
      key: 'walnut-mix',
      label: 'Walnut mix',
      swatchColor: '#88745C',
      finish: 'Mixed',
      materialType: 'laminate',
      preview: remote('photo-1556909114-f6e7ad7d3136', 'Walnut mix kitchen'),
    }),
  ],
  finishOptions: [
    materialOption({
      key: 'gloss',
      label: 'High gloss',
      swatchColor: '#FFFFFF',
      finish: 'Glossy',
      materialType: 'acrylic',
      preview: remote('photo-1556912172-45b7abe8b7e1', 'Gloss acrylic'),
    }),
    materialOption({
      key: 'matte',
      label: 'Matte acrylic',
      swatchColor: '#E9DFD0',
      finish: 'Matte',
      materialType: 'acrylic',
      preview: remote('photo-1565538810643-b5bdb714032a', 'Matte cabinets'),
    }),
  ],
  handleOptions: [
    { key: 'handleless', label: 'Handleless', swatchColor: '#F8F6F1', finish: 'Handleless', materialType: 'other' },
    { key: 'profile', label: 'Profile', swatchColor: '#C5A46E', finish: 'Profile', materialType: 'metal' },
  ],
});

customizerBySlug['two-tone-acrylic-laminate-kitchen'] =
  customizerBySlug['high-gloss-white-acrylic-kitchen-cabinets'];

customizerBySlug['contemporary-handleless-cupboard-wardrobe'] =
  customizerBySlug['floor-to-ceiling-bedroom-wardrobe-wall'];
