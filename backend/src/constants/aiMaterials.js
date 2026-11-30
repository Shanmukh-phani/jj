/** Material libraries + region presets for the AI Interior Design Studio. */

export const AI_TARGET_REGIONS = [
  { value: 'full-scene', label: 'Full scene', hint: 'Edit the whole furniture composition' },
  { value: 'full-wardrobe', label: 'Full wardrobe', hint: 'All wardrobe shutters and carcass' },
  { value: 'shutter-left', label: 'Left shutters', hint: 'Left wardrobe/cupboard doors' },
  { value: 'shutter-middle', label: 'Middle shutters', hint: 'Centre doors only' },
  { value: 'shutter-right', label: 'Right shutters', hint: 'Right wardrobe/cupboard doors' },
  { value: 'kitchen-uppers', label: 'Kitchen upper cabinets', hint: 'Wall cabinets only' },
  { value: 'kitchen-lowers', label: 'Kitchen base cabinets', hint: 'Lower units / island bases' },
  { value: 'tv-panels', label: 'TV unit panels', hint: 'Media wall shutters and panels' },
  { value: 'wall-panels', label: 'Wall panels', hint: 'Feature / fluted wall panels' },
  { value: 'handles', label: 'Handles only', hint: 'Hardware and profiles' },
  { value: 'custom-mask', label: 'Custom brush mask', hint: 'Paint the exact area to edit' },
];

export const AI_MATERIAL_LIBRARIES = [
  {
    id: 'laminate',
    label: 'Laminate',
    items: [
      { id: 'lam-walnut-matte', label: 'Walnut matte', family: 'laminate', finish: 'Matte', swatch: '#88745C', prompt: 'matte walnut wood-grain laminate shutters' },
      { id: 'lam-oak', label: 'Natural oak', family: 'laminate', finish: 'Textured', swatch: '#C4A574', prompt: 'natural oak wood-grain laminate' },
      { id: 'lam-teak', label: 'Teak', family: 'laminate', finish: 'Textured', swatch: '#A67C52', prompt: 'warm teak wood-grain laminate' },
      { id: 'lam-marble', label: 'Marble print', family: 'laminate', finish: 'High gloss', swatch: '#E8E4DF', prompt: 'white marble-print high-gloss laminate' },
      { id: 'lam-ivory-matte', label: 'Ivory solid', family: 'laminate', finish: 'Matte', swatch: '#F8F6F1', prompt: 'matte ivory solid laminate' },
      { id: 'lam-beige', label: 'Warm beige', family: 'laminate', finish: 'Matte', swatch: '#E9DFD0', prompt: 'warm beige matte laminate' },
      { id: 'lam-charcoal', label: 'Charcoal solid', family: 'laminate', finish: 'Matte', swatch: '#374151', prompt: 'matte charcoal solid laminate' },
      { id: 'lam-olive', label: 'Olive solid', family: 'laminate', finish: 'Matte', swatch: '#73765C', prompt: 'soft olive matte laminate' },
      { id: 'lam-gloss-white', label: 'High-gloss white', family: 'laminate', finish: 'High gloss', swatch: '#FFFFFF', prompt: 'high-gloss white laminate' },
      { id: 'lam-fluted', label: 'Fluted texture', family: 'laminate', finish: 'Textured', swatch: '#D9D2C5', prompt: 'fluted embossed laminate panels' },
    ],
  },
  {
    id: 'acrylic',
    label: 'Acrylic',
    items: [
      { id: 'acr-white-gloss', label: 'White high-gloss', family: 'acrylic', finish: 'High gloss', swatch: '#FFFFFF', prompt: 'high-gloss reflective white acrylic shutters' },
      { id: 'acr-cream-gloss', label: 'Cream high-gloss', family: 'acrylic', finish: 'High gloss', swatch: '#F5EDE0', prompt: 'high-gloss cream acrylic' },
      { id: 'acr-grey-gloss', label: 'Soft grey gloss', family: 'acrylic', finish: 'High gloss', swatch: '#D1D5DB', prompt: 'soft grey high-gloss acrylic' },
      { id: 'acr-matte-white', label: 'Matte white', family: 'acrylic', finish: 'Matte', swatch: '#F8FAFC', prompt: 'matte white acrylic boards' },
      { id: 'acr-matte-charcoal', label: 'Matte charcoal', family: 'acrylic', finish: 'Matte', swatch: '#1F2937', prompt: 'matte charcoal acrylic' },
      { id: 'acr-navy', label: 'Ink navy gloss', family: 'acrylic', finish: 'High gloss', swatch: '#1F2A44', prompt: 'ink navy high-gloss acrylic' },
    ],
  },
  {
    id: 'glass',
    label: 'Glass',
    items: [
      { id: 'glass-clear', label: 'Clear glass', family: 'glass', finish: 'Glass', swatch: '#DBEAFE', prompt: 'clear glass shutter panels with slim profiles' },
      { id: 'glass-frosted', label: 'Frosted glass', family: 'glass', finish: 'Frosted', swatch: '#E5E7EB', prompt: 'frosted glass wardrobe shutters' },
      { id: 'glass-smoked', label: 'Smoked glass', family: 'glass', finish: 'Tinted', swatch: '#6B7280', prompt: 'smoked tinted glass panels' },
      { id: 'glass-fluted', label: 'Fluted glass', family: 'glass', finish: 'Textured', swatch: '#CBD5E1', prompt: 'fluted reeded glass shutters' },
    ],
  },
  {
    id: 'details',
    label: 'Profiles & handles',
    items: [
      { id: 'handle-none', label: 'Handleless', family: 'hardware', finish: 'Handleless', swatch: '#F8F6F1', prompt: 'handleless push-to-open shutters' },
      { id: 'handle-brushed-gold', label: 'Brushed gold', family: 'hardware', finish: 'Metal', swatch: '#C5A46E', prompt: 'brushed gold bar handles' },
      { id: 'handle-black', label: 'Matte black', family: 'hardware', finish: 'Metal', swatch: '#111827', prompt: 'matte black slim handles' },
      { id: 'profile-g', label: 'G-profile', family: 'hardware', finish: 'Profile', swatch: '#A8A29E', prompt: 'aluminium G-profile handle strips' },
      { id: 'groove-vertical', label: 'Vertical grooves', family: 'detail', finish: 'Groove', swatch: '#D6D3D1', prompt: 'subtle vertical groove detailing on shutters' },
      { id: 'groove-horizontal', label: 'Horizontal grooves', family: 'detail', finish: 'Groove', swatch: '#D6D3D1', prompt: 'subtle horizontal groove detailing' },
    ],
  },
];

export const AI_SUGGESTED_CHIPS = [
  { id: 'change-colour', label: 'Change Colour', prompt: 'Change the selected furniture colour while keeping the same structure and camera angle.' },
  { id: 'change-laminate', label: 'Change Laminate', prompt: 'Apply a premium matte laminate finish to the selected shutters only.' },
  { id: 'apply-acrylic', label: 'Apply Acrylic', prompt: 'Apply high-gloss acrylic finish to the selected shutters only.' },
  { id: 'change-shutters', label: 'Change Shutters', prompt: 'Update only the selected shutter doors; keep all other furniture unchanged.' },
  { id: 'change-handles', label: 'Change Handles', prompt: 'Change only the handles/hardware to brushed gold; keep shutters and layout identical.' },
  { id: 'add-glass', label: 'Add Glass', prompt: 'Replace only the selected doors with frosted glass panels; preserve everything else.' },
  { id: 'more-luxury', label: 'More Luxurious', prompt: 'Make the selected furniture look more premium and luxurious without changing room layout.' },
  { id: 'try-new', label: 'Try New Design', prompt: 'Propose a refined alternative finish composition for the selected area while preserving geometry.' },
];
