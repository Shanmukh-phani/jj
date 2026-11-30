import { useEffect, useState } from 'react'
import ConfirmDialog from '../../components/admin/ui/ConfirmDialog.jsx'
import { FormField, TextArea, TextInput } from '../../components/admin/ui/FormField.jsx'
import PageHeader from '../../components/admin/ui/PageHeader.jsx'
import SingleImageField from '../../components/admin/ui/SingleImageField.jsx'
import { TableSkeleton } from '../../components/admin/ui/Skeleton.jsx'
import { PrimaryButton, SecondaryButton } from '../../components/admin/ui/Toolbar.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { adminSettingsApi } from '../../services/adminApi.js'

const emptyMedia = { src: '', alt: '', publicId: '', provider: '' }

const emptyForm = {
  brandName: '',
  tagline: '',
  email: '',
  phone: '',
  whatsappNumber: '',
  hours: '',
  locationLabel: '',
  googleBusinessUrl: '',
  googleReviewCount: '',
  directionsUrl: '',
  addressText: '',
  addressLines: '',
  socialText: '',
  logo: emptyMedia,
  favicon: emptyMedia,
  heroEyebrow: '',
  heroHeadline: '',
  heroDescription: '',
  heroPrimaryCta: '',
  heroSecondaryCta: '',
  heroImage: emptyMedia,
  footerTagline: '',
  footerNote: '',
  mapEmbedUrl: '',
  mapQuery: '',
  seoTitle: '',
  seoDescription: '',
  consultationEyebrow: '',
  consultationTitle: '',
  consultationBody: '',
  consultationImage: emptyMedia,
}

function mediaFrom(value) {
  return {
    src: value?.src || '',
    alt: value?.alt || '',
    publicId: value?.publicId || '',
    provider: value?.provider || '',
  }
}

function toForm(settings) {
  return {
    brandName: settings.brandName || '',
    tagline: settings.tagline || '',
    email: settings.email || '',
    phone: settings.phone || '',
    whatsappNumber: settings.whatsappNumber || '',
    hours: settings.hours || '',
    locationLabel: settings.locationLabel || '',
    googleBusinessUrl: settings.googleBusinessUrl || '',
    googleReviewCount:
      settings.googleReviewCount === 0 || settings.googleReviewCount
        ? String(settings.googleReviewCount)
        : '',
    directionsUrl: settings.directionsUrl || '',
    addressText: settings.addressText || '',
    addressLines: Array.isArray(settings.addressLines) ? settings.addressLines.join('\n') : '',
    socialText: Array.isArray(settings.social)
      ? settings.social.map((item) => `${item.label}|${item.href}`).join('\n')
      : '',
    logo: mediaFrom(settings.logo),
    favicon: mediaFrom(settings.favicon),
    heroEyebrow: settings.hero?.eyebrow || '',
    heroHeadline: settings.hero?.headline || '',
    heroDescription: settings.hero?.description || '',
    heroPrimaryCta: settings.hero?.primaryCtaLabel || '',
    heroSecondaryCta: settings.hero?.secondaryCtaLabel || '',
    heroImage: mediaFrom(settings.hero?.image),
    footerTagline: settings.footer?.tagline || settings.tagline || '',
    footerNote: settings.footer?.note || '',
    mapEmbedUrl: settings.map?.embedUrl || '',
    mapQuery: settings.map?.query || '',
    seoTitle: settings.seo?.title || '',
    seoDescription: settings.seo?.description || '',
    consultationEyebrow: settings.consultation?.eyebrow || '',
    consultationTitle: settings.consultation?.title || '',
    consultationBody: settings.consultation?.body || '',
    consultationImage: mediaFrom(settings.consultation?.image),
  }
}

function parseSocial(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split('|')
      return {
        label: (label || '').trim(),
        href: rest.join('|').trim(),
      }
    })
    .filter((item) => item.label && item.href)
}

export default function SettingsAdminPage() {
  const toast = useToast()
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [resetting, setResetting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const settings = await adminSettingsApi.get()
      setForm(toForm(settings || {}))
    } catch (error) {
      toast.error(error.message || 'Unable to load settings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const onSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const updated = await adminSettingsApi.update({
        brandName: form.brandName.trim(),
        tagline: form.tagline.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        whatsappNumber: form.whatsappNumber.trim(),
        hours: form.hours.trim(),
        locationLabel: form.locationLabel.trim(),
        googleBusinessUrl: form.googleBusinessUrl.trim(),
        googleReviewCount: Number(form.googleReviewCount) || 0,
        directionsUrl: form.directionsUrl.trim(),
        addressText: form.addressText.trim(),
        addressLines: form.addressLines
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        social: parseSocial(form.socialText),
        logo: form.logo,
        favicon: form.favicon,
        hero: {
          eyebrow: form.heroEyebrow.trim(),
          headline: form.heroHeadline.trim(),
          description: form.heroDescription.trim(),
          primaryCtaLabel: form.heroPrimaryCta.trim(),
          secondaryCtaLabel: form.heroSecondaryCta.trim(),
          image: form.heroImage,
        },
        footer: {
          tagline: form.footerTagline.trim(),
          note: form.footerNote.trim(),
        },
        map: {
          embedUrl: form.mapEmbedUrl.trim(),
          query: form.mapQuery.trim(),
        },
        seo: {
          title: form.seoTitle.trim(),
          description: form.seoDescription.trim(),
        },
        consultation: {
          eyebrow: form.consultationEyebrow.trim(),
          title: form.consultationTitle.trim(),
          body: form.consultationBody.trim(),
          image: form.consultationImage,
        },
      })
      setForm(toForm(updated || {}))
      toast.success('Website settings saved')
    } catch (error) {
      toast.error(error.message || 'Unable to save settings')
    } finally {
      setSaving(false)
    }
  }

  const onReset = async () => {
    setResetting(true)
    try {
      const settings = await adminSettingsApi.reset()
      setForm(toForm(settings || {}))
      setResetOpen(false)
      toast.success('Settings reset to defaults')
    } catch (error) {
      toast.error(error.message || 'Unable to reset settings')
    } finally {
      setResetting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website Settings"
        description="Update studio identity, homepage hero, contact details, and footer content. Changes appear on the live website immediately."
        actions={<SecondaryButton onClick={() => setResetOpen(true)}>Reset defaults</SecondaryButton>}
      />

      {loading ? (
        <TableSkeleton rows={10} />
      ) : (
        <form onSubmit={onSave} className="space-y-6">
          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-charcoal">Business identity</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormField id="settings-brand" label="Business name">
                <TextInput id="settings-brand" name="brandName" value={form.brandName} onChange={onChange} required />
              </FormField>
              <FormField id="settings-tagline" label="Tagline">
                <TextInput id="settings-tagline" name="tagline" value={form.tagline} onChange={onChange} />
              </FormField>
              <div className="sm:col-span-2 grid gap-4 lg:grid-cols-2">
                <SingleImageField label="Logo" value={form.logo} onChange={(logo) => setForm((c) => ({ ...c, logo }))} disabled={saving} />
                <SingleImageField label="Favicon" value={form.favicon} onChange={(favicon) => setForm((c) => ({ ...c, favicon }))} disabled={saving} />
              </div>
            </div>
          </section>

          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-charcoal">Contact details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormField id="settings-email" label="Email">
                <TextInput id="settings-email" name="email" type="email" value={form.email} onChange={onChange} />
              </FormField>
              <FormField id="settings-phone" label="Phone number">
                <TextInput id="settings-phone" name="phone" value={form.phone} onChange={onChange} />
              </FormField>
              <FormField id="settings-whatsapp" label="WhatsApp number">
                <TextInput id="settings-whatsapp" name="whatsappNumber" value={form.whatsappNumber} onChange={onChange} hint="Digits only preferred, e.g. 919876543210" />
              </FormField>
              <FormField id="settings-hours" label="Business hours">
                <TextInput id="settings-hours" name="hours" value={form.hours} onChange={onChange} hint="As shown on Google / storefront" />
              </FormField>
              <FormField id="settings-location" label="Location label">
                <TextInput id="settings-location" name="locationLabel" value={form.locationLabel} onChange={onChange} placeholder="Ameenpur, Hyderabad" />
              </FormField>
              <FormField id="settings-address-text" label="Business address" className="sm:col-span-2">
                <TextInput id="settings-address-text" name="addressText" value={form.addressText} onChange={onChange} />
              </FormField>
              <FormField id="settings-address-lines" label="Address lines (one per line)" className="sm:col-span-2">
                <TextArea id="settings-address-lines" name="addressLines" value={form.addressLines} onChange={onChange} rows={3} />
              </FormField>
              <FormField
                id="settings-social"
                label="Social media links"
                hint="One per line as Label|https://url"
                className="sm:col-span-2"
              >
                <TextArea id="settings-social" name="socialText" value={form.socialText} onChange={onChange} rows={4} />
              </FormField>
            </div>
          </section>

          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-charcoal">Google &amp; maps</h2>
            <p className="mt-2 text-sm text-muted">
              Use only verified listing details. Do not paste invented review quotes—link visitors to Google for accurate attribution.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormField id="settings-google-url" label="Google Business Profile URL" className="sm:col-span-2">
                <TextInput id="settings-google-url" name="googleBusinessUrl" value={form.googleBusinessUrl} onChange={onChange} />
              </FormField>
              <FormField id="settings-google-count" label="Google review count">
                <TextInput id="settings-google-count" name="googleReviewCount" type="number" min="0" value={form.googleReviewCount} onChange={onChange} />
              </FormField>
              <FormField id="settings-directions" label="Directions URL" className="sm:col-span-2">
                <TextInput id="settings-directions" name="directionsUrl" value={form.directionsUrl} onChange={onChange} />
              </FormField>
              <FormField id="settings-map-embed" label="Map embed URL" className="sm:col-span-2">
                <TextInput id="settings-map-embed" name="mapEmbedUrl" value={form.mapEmbedUrl} onChange={onChange} />
              </FormField>
              <FormField id="settings-map-query" label="Map search query" className="sm:col-span-2">
                <TextInput id="settings-map-query" name="mapQuery" value={form.mapQuery} onChange={onChange} />
              </FormField>
            </div>
          </section>

          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-charcoal">Homepage hero</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormField id="hero-eyebrow" label="Eyebrow">
                <TextInput id="hero-eyebrow" name="heroEyebrow" value={form.heroEyebrow} onChange={onChange} />
              </FormField>
              <FormField id="hero-headline" label="Hero heading" className="sm:col-span-2">
                <TextInput id="hero-headline" name="heroHeadline" value={form.heroHeadline} onChange={onChange} />
              </FormField>
              <FormField id="hero-description" label="Hero description" className="sm:col-span-2">
                <TextArea id="hero-description" name="heroDescription" value={form.heroDescription} onChange={onChange} rows={3} />
              </FormField>
              <FormField id="hero-primary" label="Primary button label">
                <TextInput id="hero-primary" name="heroPrimaryCta" value={form.heroPrimaryCta} onChange={onChange} />
              </FormField>
              <FormField id="hero-secondary" label="Secondary button label">
                <TextInput id="hero-secondary" name="heroSecondaryCta" value={form.heroSecondaryCta} onChange={onChange} />
              </FormField>
              <div className="sm:col-span-2">
                <SingleImageField
                  label="Homepage banner image"
                  value={form.heroImage}
                  onChange={(heroImage) => setForm((c) => ({ ...c, heroImage }))}
                  disabled={saving}
                />
              </div>
            </div>
          </section>

          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-charcoal">Footer content</h2>
            <div className="mt-5 grid gap-4">
              <FormField id="footer-tagline" label="Footer tagline">
                <TextInput id="footer-tagline" name="footerTagline" value={form.footerTagline} onChange={onChange} />
              </FormField>
              <FormField id="footer-note" label="Footer note">
                <TextInput id="footer-note" name="footerNote" value={form.footerNote} onChange={onChange} />
              </FormField>
            </div>
          </section>

          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-charcoal">SEO & consultation</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormField id="settings-seo-title" label="SEO title" className="sm:col-span-2">
                <TextInput id="settings-seo-title" name="seoTitle" value={form.seoTitle} onChange={onChange} />
              </FormField>
              <FormField id="settings-seo-description" label="SEO description" className="sm:col-span-2">
                <TextArea id="settings-seo-description" name="seoDescription" value={form.seoDescription} onChange={onChange} rows={3} />
              </FormField>
              <FormField id="settings-consult-eyebrow" label="Consultation eyebrow">
                <TextInput id="settings-consult-eyebrow" name="consultationEyebrow" value={form.consultationEyebrow} onChange={onChange} />
              </FormField>
              <FormField id="settings-consult-title" label="Consultation title" className="sm:col-span-2">
                <TextInput id="settings-consult-title" name="consultationTitle" value={form.consultationTitle} onChange={onChange} />
              </FormField>
              <FormField id="settings-consult-body" label="Consultation body" className="sm:col-span-2">
                <TextArea id="settings-consult-body" name="consultationBody" value={form.consultationBody} onChange={onChange} rows={3} />
              </FormField>
              <div className="sm:col-span-2">
                <SingleImageField
                  label="Consultation background image"
                  value={form.consultationImage}
                  onChange={(consultationImage) => setForm((c) => ({ ...c, consultationImage }))}
                  disabled={saving}
                />
              </div>
            </div>
          </section>

          <PrimaryButton type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </PrimaryButton>
        </form>
      )}

      <ConfirmDialog
        open={resetOpen}
        onClose={() => !resetting && setResetOpen(false)}
        onConfirm={onReset}
        loading={resetting}
        title="Reset website settings?"
        description="This restores default studio contact, hero, and footer content."
        confirmLabel="Reset settings"
        tone="default"
      />
    </div>
  )
}
