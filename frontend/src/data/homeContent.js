/**
 * Homepage marketing copy and curated studio imagery.
 * CMS-managed hero/settings still override live fields from the API.
 */

import { studioImages } from './studioImages.js'

export const siteNav = [
  { label: 'Home', href: '/' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Projects', href: '/projects' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Login', href: '/admin/login' },
]

export const heroContent = {
  eyebrow: 'Furniture & Finish Studio · Ameenpur, Hyderabad',
  headline: 'Wardrobes, kitchens, and finishes composed with quiet luxury.',
  subcopy:
    'Browse cupboards, laminates, acrylic shutters, modular kitchens, and TV units—crafted for residences across Hyderabad.',
  primaryCta: { label: 'View Gallery', href: '/gallery' },
  secondaryCta: { label: 'Book Consultation', href: '/contact' },
  image: {
    src: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fm=webp&fit=crop&w=2400&q=80',
    alt: 'Premium modular kitchen cabinets with walnut and ivory shutters',
  },
}

export const introContent = {
  id: 'about',
  eyebrow: 'The Studio',
  title: 'A furniture and materials showroom for complete home interiors.',
  body: [
    'J & J Interiors designs and executes wardrobes, cupboards, modular kitchens, TV units, and decorative finishes—laminate, acrylic, and wood textures composed for Indian apartments.',
    'Explore shutter designs, material combinations, and completed projects, then enquire for a consultation at our Ameenpur studio.',
  ],
  stats: [
    { value: '120+', label: 'Spaces completed' },
    { value: '15', label: 'Years of practice' },
    { value: '8', label: 'Design collections' },
  ],
  image: studioImages.livingRefined,
}

export const whyChooseContent = {
  eyebrow: 'Our Approach',
  title: 'Why clients choose J & J Interiors',
  items: [
    {
      id: 'why-listening',
      title: 'Listening first',
      description: 'Every project begins with how a space should feel at seven in the morning and ten at night.',
    },
    {
      id: 'why-materials',
      title: 'Material honesty',
      description: 'We favor natural finishes and craftsmanship that age with character, not trends that fade.',
    },
    {
      id: 'why-detail',
      title: 'Exacting detail',
      description: 'Joinery, lighting, and proportion are refined until the room feels inevitable.',
    },
    {
      id: 'why-partnership',
      title: 'Quiet partnership',
      description: 'Clear communication and considered process, from first sketch to final installation.',
    },
  ],
}

export const beforeAfterContent = {
  eyebrow: 'Transformation',
  title: 'Before and after',
  subtitle: 'Empty walls and plain rooms, finished as TV units, wardrobes, and living joinery.',
  projects: [
    {
      id: 'ba-tv-wall',
      title: 'TV Unit & Mandir Wall',
      location: 'Ameenpur',
      before: {
        src: '/images/interior-02.jpeg',
        alt: 'Plain minimal living wall before custom TV unit work',
      },
      after: {
        src: '/images/tv-unit-mandir.jpg',
        alt: 'Finished TV unit with integrated mandir niche and storage',
      },
    },
    {
      id: 'ba-storage-wall',
      title: 'Storage & Media Wall',
      location: 'Hyderabad',
      before: {
        src: '/images/sitting-room.webp',
        alt: 'Living room before custom wall storage and paneling',
      },
      after: {
        src: '/images/home-design.jpg',
        alt: 'Completed media wall with walnut paneling and cove lighting',
      },
    },
  ],
}

export const testimonialsContent = [
  {
    id: 't-1',
    quote:
      'J & J did not decorate our home—they composed it. Every morning the light feels intentional, and the rooms still surprise us with how calm they are.',
    name: 'Ananya Reddy',
    role: 'Rosewood Residence',
  },
  {
    id: 't-2',
    quote:
      'Their process was precise without being rigid. The suite now photographs beautifully, yet guests say it feels deeply restful.',
    name: 'Marcus Chen',
    role: 'Atelier Suite',
  },
  {
    id: 't-3',
    quote:
      'From the first material board to the final bronze handle, the attention never slipped. It feels like a true collaboration.',
    name: 'Priya & Arjun Mehta',
    role: 'Private Clients',
  },
]

export const consultationContent = {
  id: 'contact',
  eyebrow: 'Begin Here',
  title: 'Let’s shape a space that feels unmistakably yours.',
  body: 'Share a few details about your project. We respond within two business days with next steps for a private consultation.',
  cta: { label: 'Request a Consultation', href: '/contact' },
  image: studioImages.consultationCorner,
}

export const footerContent = {
  brand: 'J&J Interiors',
  tagline: 'Wardrobes, laminates, acrylic finishes, and modular furniture for complete home interiors.',
  address:
    'G8FW+RWR, Coca Cola Road\nSrivani Nagar, Ganesh Nagar, Ameenpur\nHyderabad, Telangana 502033',
  email: 'hello@jnjinteriors.com',
  phone: '+91 98666 51599',
  hours: 'Open daily · Closes at 7:00 PM',
  social: [
    { label: 'Instagram', href: 'https://www.instagram.com/jjinteriors_designs/' },
    { label: 'YouTube', href: 'https://www.youtube.com/channel/UC7SQrhCTo66lihAFHzrsmDQ' },
  ],
  links: [
    { label: 'Gallery', href: '/gallery' },
    { label: 'Projects', href: '/projects' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Login', href: '/admin/login' },
  ],
}
