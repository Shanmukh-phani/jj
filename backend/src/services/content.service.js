import { listCategories } from './category.service.js';
import { listProjects } from './project.service.js';
import { listServices } from './service.service.js';
import { getSettings } from './settings.service.js';
import { listTestimonials } from './testimonial.service.js';

export async function getPublicWebsiteContent() {
  const [settings, categories, projects, services, testimonials] = await Promise.all([
    getSettings(),
    listCategories({ query: { limit: 50 }, publishedOnly: true }),
    listProjects({ query: { limit: 12, featured: 'true' }, publishedOnly: true }),
    listServices({ query: { limit: 20 }, publishedOnly: true }),
    listTestimonials({ query: { limit: 12 }, publishedOnly: true }),
  ]);

  return {
    settings,
    categories: categories.items,
    featuredProjects: projects.items,
    services: services.items,
    testimonials: testimonials.items,
  };
}
