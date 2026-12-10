import type { Metadata } from 'next'
import { siteConfig } from '@/lib/config'
import { JsonLd } from '@/components/seo/JsonLd'
// Open Sans and Montserrat are self-hosted (scripts/self-host-google-fonts.mjs): the same
// @font-face rules Google serves, from our origin, so no page waits on two extra origins.
import './fonts.css'
import './globals.css'
import './design-human.css'
import './fonts-hand.css'
import './design-hand.css'
import './access.css'
import { ACCESS_SCRIPT } from '@/lib/accessPrefs'
import { designSwitchEnabled, humanIsDefault, DESIGN_SWITCH_SCRIPT, HOME_ARM_SCRIPT } from '@/lib/designSwitch'
import { ReviewSwitches, HandFilters } from '@/components/review/ReviewSwitches'

const FONT_STYLESHEETS = [`https://use.typekit.net/${siteConfig.typekitId}.css`]

// Review switches (the "human" design, the hand-drawn option): see src/lib/designSwitch.ts.
// They set attributes on <html> before first paint, so the server never reads a cookie
// (pages stay static) and nothing flashes. Off in production.

export const metadata: Metadata = {
  title: {
    default: 'GoInvo | Healthcare UX Design Studio',
    template: '%s | GoInvo',
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  // Google Search Console verification. Set GOOGLE_SITE_VERIFICATION to the
  // HTML-tag token from the GSC property; the <meta google-site-verification>
  // tag is emitted only when it's set, so this is a no-op until configured.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    siteName: siteConfig.title,
    title: 'GoInvo | Healthcare UX Design Studio',
    description: siteConfig.description,
    images: [
      {
        url: `${siteConfig.cloudfrontUrl}/images/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'GoInvo — Healthcare UX Design Studio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GoInvo | Healthcare UX Design Studio',
    description: siteConfig.description,
    images: [`${siteConfig.cloudfrontUrl}/images/og-image.jpg`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-design={humanIsDefault ? 'human' : undefined} suppressHydrationWarning>
      <head>
        {/* The visitor's accessibility settings, applied before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: ACCESS_SCRIPT }} />
        {!humanIsDefault && <script dangerouslySetInnerHTML={{ __html: HOME_ARM_SCRIPT }} />}
        {designSwitchEnabled && <script dangerouslySetInnerHTML={{ __html: DESIGN_SWITCH_SCRIPT }} />}
        {/* Preconnect to the font + image origins on the critical render path so
            the browser opens those TLS connections during HTML parse instead of
            discovering them late — recovers ~300ms of FCP/LCP. */}
        <link rel="preconnect" href="https://use.typekit.net" />
        <link rel="preconnect" href="https://p.typekit.net" crossOrigin="anonymous" />
        <link rel="preconnect" href={siteConfig.cloudfrontUrl} />
        {/* The Typekit stylesheet (adobe-jenson-pro, which its licence keeps on Adobe's
            servers) loads without blocking first paint: it is preloaded, then attached
            by script (a script-inserted stylesheet does not block rendering), with a
            <noscript> fallback. Text renders in the fallback stack until the font
            arrives (a brief swap, the trade-off in issue #24). */}
        {FONT_STYLESHEETS.map((href) => (
          <link key={href} rel="preload" as="style" href={href} />
        ))}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var h=${JSON.stringify(FONT_STYLESHEETS)};for(var i=0;i<h.length;i++){var l=document.createElement('link');l.rel='stylesheet';l.href=h[i];document.head.appendChild(l);}})();`,
          }}
        />
        <noscript>
          {FONT_STYLESHEETS.map((href) => (
            <link key={href} rel="stylesheet" href={href} />
          ))}
        </noscript>
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Organization',
            '@id': `${siteConfig.url}/#organization`,
            name: 'GoInvo',
            alternateName: 'Involution Studios',
            url: siteConfig.url,
            logo: {
              '@type': 'ImageObject',
              url: `${siteConfig.cloudfrontUrl}/images/goinvo-logo.png`,
            },
            description: siteConfig.description,
            slogan: 'Designing the future of healthcare.',
            foundingDate: '2004',
            // Expertise/topic entities — gives AI answer engines an explicit,
            // machine-readable picture of what GoInvo is authoritative about.
            knowsAbout: [
              'Healthcare user experience design',
              'Electronic health records',
              'Open source health design',
              'Social determinants of health',
              'Health data visualization',
              'Patient engagement',
              'Clinical decision support',
              'Genomics design',
              'Public health design',
              'Medical software design',
              'Artificial intelligence in healthcare',
            ],
            areaServed: 'Worldwide',
            address: {
              '@type': 'PostalAddress',
              streetAddress: '661 Massachusetts Ave, 3rd Floor',
              addressLocality: 'Arlington',
              addressRegion: 'MA',
              postalCode: '02476',
              addressCountry: 'US',
            },
            contactPoint: {
              '@type': 'ContactPoint',
              email: siteConfig.email.info,
              contactType: 'customer service',
            },
            sameAs: [
              siteConfig.social.linkedin,
              siteConfig.social.twitter,
              siteConfig.social.medium,
              siteConfig.social.flickr,
              siteConfig.social.soundcloud,
              'https://github.com/goinvo',
            ],
          }}
        />
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            '@id': `${siteConfig.url}/#website`,
            name: 'GoInvo',
            url: siteConfig.url,
            description: siteConfig.description,
            inLanguage: 'en-US',
            publisher: { '@id': `${siteConfig.url}/#organization` },
          }}
        />
      </head>
      {/* Sanity live-data hooks and Visual Editing are intentionally NOT
          mounted here — they live in the (main) route group. Mounting
          them globally would include the /studio route, where every
          user-typed character would fire a mutation → revalidate →
          re-render loop that either hangs the editor (Vercel) or
          triggers an HMR-style reload (dev). */}
      {/* suppressHydrationWarning silences mismatches caused by browser
          extensions that inject attributes onto <body> before React loads
          (e.g. ColorZilla's cz-shortcut-listen). */}
      <body className="font-sans text-black antialiased" suppressHydrationWarning>
        {children}
        {designSwitchEnabled && <><HandFilters /><ReviewSwitches /></>}
      </body>
    </html>
  )
}
