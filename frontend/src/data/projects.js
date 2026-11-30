/**
 * Portfolio content shaped for future MongoDB / API integration.
 * Keep field names stable when wiring backend models.
 * Imagery uses local /public/images assets.
 */

import { studioImages } from './studioImages.js'

export const PROJECT_PAGE_SIZE = 6

export const projectCategories = [
  { slug: 'all', label: 'All Projects' },
  { slug: 'living-room', label: 'Living Room' },
  { slug: 'modular-kitchen', label: 'Modular Kitchen' },
  { slug: 'master-bedroom', label: 'Master Bedroom' },
  { slug: 'kids-bedroom', label: 'Kids Bedroom' },
  { slug: 'wardrobes', label: 'Wardrobes' },
  { slug: 'tv-units', label: 'TV Units' },
  { slug: 'pooja-room', label: 'Pooja Room' },
  { slug: 'dining-room', label: 'Dining Room' },
  { slug: 'complete-home-interiors', label: 'Complete Home Interiors' },
]

const img = (key, alt) => ({
  src: studioImages[key]?.src || studioImages.livingWarm.src,
  alt: alt || studioImages[key]?.alt || 'Interior project photograph',
})

export const projects = [
  {
    id: 'proj-rosewood-living',
    slug: 'rosewood-living-pavilion',
    title: 'Rosewood Living Pavilion',
    location: 'Jubilee Hills, Hyderabad',
    category: 'living-room',
    year: '2025',
    description:
      'A sunlit living pavilion composed around soft plaster, walnut millwork, and layered seating.',
    coverImage: img('livingWarm', 'Warm cream living room interior'),
    images: [
      img('livingWarm'),
      img('livingRefined'),
      img('sittingRoom'),
      img('livingOrganic'),
    ],
    featured: true,
  },
  {
    id: 'proj-cinema-wall',
    slug: 'cinema-wall-ameenpur',
    title: 'Cinema Wall Ameenpur',
    location: 'Ameenpur, Hyderabad',
    category: 'tv-units',
    year: '2025',
    description:
      'A living media wall with walnut paneling, cove lighting, and an integrated pooja niche.',
    coverImage: img('tvUnit', 'TV unit with mandir design'),
    images: [img('tvUnit'), img('tvUnitLiving'), img('mediaWall'), img('tvUnitCombined')],
    featured: true,
  },
  {
    id: 'proj-sanctum-pooja',
    slug: 'sanctum-pooja-unit',
    title: 'Sanctum Pooja Unit',
    location: 'Secunderabad',
    category: 'pooja-room',
    year: '2024',
    description:
      'A serene white pooja unit with marble finish, storage drawers, and warm cove lighting.',
    coverImage: img('poojaQuiet', 'White pooja unit with storage'),
    images: [img('poojaQuiet'), img('tvUnitWalnut'), img('tvUnitCombined')],
    featured: true,
  },
  {
    id: 'proj-casa-completa',
    slug: 'casa-completa-residence',
    title: 'Casa Completa Residence',
    location: 'Financial District, Hyderabad',
    category: 'complete-home-interiors',
    year: '2025',
    description:
      'A full-home interior language carried through living, foyer, media walls, and thresholds.',
    coverImage: img('openPlan', 'Complete home living interior'),
    images: [img('openPlan'), img('foyerMarble'), img('heroLiving'), img('livingModern')],
    featured: true,
  },
]

export function getCategoryLabel(slug) {
  return projectCategories.find((category) => category.slug === slug)?.label ?? slug
}
