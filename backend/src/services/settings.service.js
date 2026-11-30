import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { ApiError } from '../utils/ApiError.js';

const SETTINGS_KEY = 'default';

export async function getSettings() {
  let settings = await WebsiteSettings.findOne({ key: SETTINGS_KEY });
  if (!settings) {
    settings = await WebsiteSettings.create({ key: SETTINGS_KEY });
    return settings;
  }

  // Backfill nested CMS fields for documents created before schema expansions.
  let dirty = false;
  if (!settings.whatsappNumber) {
    settings.whatsappNumber = '919876543210';
    dirty = true;
  }
  if (!settings.hero?.headline) {
    settings.hero = settings.hero || {};
    settings.hero.eyebrow = settings.hero.eyebrow || 'Interior Architecture Studio';
    settings.hero.headline = settings.hero.headline || 'Designing Spaces. Creating Experiences.';
    settings.hero.description =
      settings.hero.description ||
      'Thoughtful interiors for residences and private retreats, composed with quiet luxury and lasting material honesty.';
    settings.hero.primaryCtaLabel = settings.hero.primaryCtaLabel || 'Explore Projects';
    settings.hero.secondaryCtaLabel = settings.hero.secondaryCtaLabel || 'Book a Consultation';
    dirty = true;
  }
  if (!settings.footer?.tagline) {
    settings.footer = settings.footer || {};
    settings.footer.tagline = settings.footer.tagline || settings.tagline || 'Spaces, composed with care.';
    settings.footer.note = settings.footer.note || 'Private consultations by appointment.';
    dirty = true;
  }
  if (dirty) await settings.save();
  return settings;
}

export async function updateSettings(payload) {
  const settings = await WebsiteSettings.findOneAndUpdate(
    { key: SETTINGS_KEY },
    { $set: payload },
    {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  if (!settings) throw new ApiError(500, 'Unable to update website settings');
  return settings;
}

export async function replaceSettings(payload) {
  const settings = await WebsiteSettings.findOneAndReplace(
    { key: SETTINGS_KEY },
    { ...payload, key: SETTINGS_KEY },
    {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
    },
  );

  if (!settings) throw new ApiError(500, 'Unable to replace website settings');
  return settings;
}

export async function resetSettings() {
  await WebsiteSettings.deleteOne({ key: SETTINGS_KEY });
  return getSettings();
}
