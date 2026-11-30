export const DESIGN_COLLECTIONS = [
  {
    value: 'wardrobes',
    label: 'Wardrobe Collection',
    shortLabel: 'Wardrobes',
    href: '/collections/wardrobes',
    description: 'Full-height wardrobes, hinged and sliding shutters, matte laminate and glossy acrylic finishes.',
  },
  {
    value: 'cupboards',
    label: 'Cupboard Designs',
    shortLabel: 'Cupboards',
    href: '/collections/cupboards',
    description: 'Four-door, six-door and handleless cupboard designs with premium shutter combinations.',
  },
  {
    value: 'laminates',
    label: 'Laminate Sheet Collection',
    shortLabel: 'Laminates',
    href: '/collections/laminates',
    description: 'Walnut, oak, teak, marble, matte solids, high-gloss and textured decorative laminates.',
  },
  {
    value: 'acrylic',
    label: 'Acrylic Finish Collection',
    shortLabel: 'Acrylic',
    href: '/collections/acrylic',
    description: 'High-gloss and matte acrylic boards for wardrobes, kitchens and reflective cabinet shutters.',
  },
  {
    value: 'modular-kitchens',
    label: 'Modular Kitchen Designs',
    shortLabel: 'Kitchens',
    href: '/collections/modular-kitchens',
    description: 'Upper and lower cabinets, tall pantry units, islands and modern kitchen storage systems.',
  },
  {
    value: 'tv-units',
    label: 'TV Unit Designs',
    shortLabel: 'TV Units',
    href: '/collections/tv-units',
    description: 'Wall-mounted and floor TV cabinets with storage, paneling and mandir combinations.',
  },
  {
    value: 'wall-panels',
    label: 'Wall Panel Designs',
    shortLabel: 'Wall Panels',
    href: '/collections/wall-panels',
    description: 'Fluted, embossed and decorative wall panel systems for feature walls and living spaces.',
  },
  {
    value: 'materials',
    label: 'Material & Finish Gallery',
    shortLabel: 'Materials',
    href: '/collections/materials',
    description: 'Curated material combinations — wood grains, acrylics, stones and soft textures.',
  },
]

export const DESIGN_FINISH_TYPES = [
  'laminate',
  'acrylic',
  'mixed',
  'wood',
  'glass',
  'veneer',
  'paint',
  'other',
]

export const DESIGN_COLLECTION_VALUES = DESIGN_COLLECTIONS.map((item) => item.value)

export function getCollectionMeta(value) {
  return DESIGN_COLLECTIONS.find((item) => item.value === value) || null
}

export function finishTypeLabel(value = '') {
  if (!value) return ''
  return String(value)
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
