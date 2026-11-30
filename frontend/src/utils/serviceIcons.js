import {
  Home,
  Lamp,
  LayoutGrid,
  Paintbrush,
  Ruler,
  Sofa,
  Sparkles,
  Warehouse,
} from 'lucide-react'

const ICONS = {
  Sparkles,
  Home,
  Sofa,
  Lamp,
  LayoutGrid,
  Paintbrush,
  Ruler,
  Warehouse,
}

export function getServiceIcon(name) {
  return ICONS[name] || Sparkles
}
