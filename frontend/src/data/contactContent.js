/**
 * Contact page content — editable via future admin panel.
 */

import { studioDetails } from './siteContent.js'

export const contactPageContent = {
  eyebrow: 'Contact',
  title: 'Tell us about the space you want to shape.',
  subtitle:
    'Share a few details about your project. We respond within two business days with next steps for a private consultation.',
  successTitle: 'Enquiry received',
  successMessage:
    'Thank you. A member of the studio will be in touch shortly to continue the conversation.',
  errorMessage: 'We could not send your enquiry. Please try again or reach us by phone or WhatsApp.',
  consultation: {
    eyebrow: 'Studio Visit',
    title: 'Prefer to speak first?',
    body: 'Call or message us on WhatsApp for a brief conversation before scheduling a consultation.',
  },
  form: {
    submitLabel: 'Send enquiry',
    submittingLabel: 'Sending…',
    fields: {
      name: { label: 'Full name', placeholder: 'Your name' },
      phone: { label: 'Phone', placeholder: '+91 98666 51599' },
      email: { label: 'Email', placeholder: 'you@email.com' },
      propertyType: { label: 'Property type', placeholder: 'Select property type' },
      location: { label: 'Location', placeholder: 'City or neighbourhood' },
      requirements: {
        label: 'Requirements',
        placeholder: 'Tell us about rooms, timeline, and the atmosphere you want.',
      },
    },
  },
  studio: studioDetails,
}
