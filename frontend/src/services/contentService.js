import {
  aboutPageContent,
  aboutWhyChooseContent,
  craftsmanshipContent,
  philosophyContent,
  processContent,
} from '../data/aboutContent.js'
import {
  fetchContactPage as fetchContactPageFromApi,
  fetchPublicSettings,
  fetchServicesPage as fetchServicesPageFromApi,
} from './siteContentApi.js'

export async function fetchServicesPage() {
  return fetchServicesPageFromApi()
}

export async function fetchAboutPage() {
  return {
    page: aboutPageContent,
    philosophy: philosophyContent,
    process: processContent,
    craftsmanship: craftsmanshipContent,
    whyChoose: aboutWhyChooseContent,
  }
}

export async function fetchContactPage() {
  const settings = await fetchPublicSettings()
  return fetchContactPageFromApi(settings)
}
