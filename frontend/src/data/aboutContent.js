/**
 * About page content with curated residential interior imagery.
 */

import { studioImages } from './studioImages.js'

export const aboutPageContent = {
  eyebrow: 'The Studio',
  title: 'A practice devoted to quieter, more considered rooms.',
  intro: [
    'J&J Interiors is an interior design studio based in Ameenpur, Hyderabad, working with private clients who value restraint, warmth, and permanence over trend.',
    'We compose atmospheres—shaping light, proportion, and material so every room supports the life lived within it.',
  ],
  heroImage: studioImages.foyerMarble,
  stats: [
    { value: '120+', label: 'Spaces completed' },
    { value: '15', label: 'Years of practice' },
    { value: '40+', label: 'Private clients' },
  ],
}

export const philosophyContent = {
  eyebrow: 'Design Philosophy',
  title: 'Collected, not decorated.',
  body: [
    'We believe a room should feel inevitable—as if the finishes, furniture, and light had always belonged together.',
    'Our work favors natural materials that age with character, quiet color, and details that reward a second look without demanding the first.',
  ],
  image: studioImages.materialDetail,
}

export const processContent = {
  eyebrow: 'Our Process',
  title: 'A clear path from first conversation to final installation.',
  steps: [
    {
      id: 'step-listen',
      title: 'Listen',
      description:
        'We begin with how you live—morning light, evening rituals, storage needs, and the atmosphere you want to feel at home.',
    },
    {
      id: 'step-compose',
      title: 'Compose',
      description:
        'Concept boards, layouts, and material palettes establish a single language before drawings and detailing begin.',
    },
    {
      id: 'step-craft',
      title: 'Craft',
      description:
        'Joinery, finishes, and lighting are refined with makers and vendors until every detail holds to the concept.',
    },
    {
      id: 'step-settle',
      title: 'Settle',
      description:
        'Installation and styling complete the room. We stay present until the space feels lived-in from the first evening.',
    },
  ],
}

export const craftsmanshipContent = {
  eyebrow: 'Quality & Craftsmanship',
  title: 'Material honesty and exacting detail.',
  body: [
    'We specify finishes that perform as well as they photograph—stone, timber, metal, and textiles chosen for longevity.',
    'Site coordination and quality checks are part of the design, not an afterthought. A beautiful drawing only matters when the built room holds the same quiet.',
  ],
  image: studioImages.openPlan,
}

export const aboutWhyChooseContent = {
  eyebrow: 'Why J & J',
  title: 'Why choose J&J Interiors',
  items: [
    {
      id: 'why-listening',
      title: 'Listening first',
      description:
        'Every project begins with how a space should feel at seven in the morning and ten at night.',
    },
    {
      id: 'why-materials',
      title: 'Material honesty',
      description:
        'We favor natural finishes and craftsmanship that age with character, not trends that fade.',
    },
    {
      id: 'why-detail',
      title: 'Exacting detail',
      description: 'Joinery, lighting, and proportion are refined until the room feels inevitable.',
    },
    {
      id: 'why-partnership',
      title: 'Quiet partnership',
      description:
        'Clear communication and considered process, from first sketch to final installation.',
    },
  ],
}
