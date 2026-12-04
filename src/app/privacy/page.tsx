import type { Metadata } from 'next'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { siteUrl } from '@/lib/site'

const title = 'Privacy Policy'
const description =
  'How Play By Fingering uses website analytics, cookies, hosting services, and information sent to us by email.'
const contactEmail = 'dabaitang2@163.com'

export const metadata: Metadata = {
  title: `${title} | Play By Fingering`,
  description,
  alternates: { canonical: `${siteUrl}/privacy` },
  robots: { index: true, follow: true }
}

export default function PrivacyPage() {
  return (
    <main className="page-warm-shell">
      <div className="page-warm-container">
        <section className="page-warm-hero px-5 py-5 md:px-7 md:py-7">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700 underline-offset-4 hover:underline"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Back to Song Library
          </Link>
          <h1 className="mt-5 text-[2rem] font-black tracking-tight text-stone-900 md:text-[3rem]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-stone-600">Last updated: December 4, 2026</p>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-stone-700">
            Play By Fingering provides song pages, fingering charts, and practice guides. This page
            explains what information may be processed when you use the site and how to contact us
            about it.
          </p>
        </section>

        <div className="page-warm-panel mt-8 max-w-4xl space-y-8 p-6 text-sm leading-7 text-stone-700 md:p-7">
          <section>
            <h2 className="text-xl font-bold text-stone-900">Information we process</h2>
            <p className="mt-3">
              Our hosting provider processes the information needed to deliver pages and protect
              the service, which may include your IP address, browser and device information,
              requested URLs, and request times. When Google Analytics is enabled, it may collect
              page visits and interactions with site features, together with device, browser, and
              approximate location information. Google Analytics may use cookies or similar
              identifiers to measure visits. We do not ask you to create an account or provide
              payment details to use the current public site.
            </p>
            <p className="mt-3">
              If you email us, we receive the address, message, and any information you choose to
              include. Please do not send sensitive personal information in a general inquiry.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-stone-900">Why we use it</h2>
            <p className="mt-3">
              We use hosting data to serve and maintain the website, investigate technical issues,
              and protect it from misuse. Analytics helps us understand which songs and guides are
              useful and whether practice features work as expected. We use email messages to
              answer questions, correct content, and handle copyright or removal requests.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-stone-900">Services and sharing</h2>
            <p className="mt-3">
              The site is hosted by Vercel and may use Google Analytics. These providers process
              data to provide their services under their own terms and privacy practices. We do
              not sell personal information submitted through the site. Links to other websites
              have their own privacy practices, which we do not control.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-stone-900">Analytics choices and cookies</h2>
            <p className="mt-3">
              You can disable analytics for this browser using the link below. It sets a preference
              cookie so the site will stop sending its Google Analytics page-view and interaction
              events from this browser. You can re-enable analytics later, clear the preference by
              deleting browser cookies, or use your browser settings to restrict cookies generally.
              Your browser or extensions may offer additional tracking controls.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-semibold">
              <a href="/privacy?ga_opt_out=1" className="text-stone-900 underline underline-offset-4">
                Disable site analytics
              </a>
              <a href="/privacy?ga_opt_out=0" className="text-stone-900 underline underline-offset-4">
                Re-enable site analytics
              </a>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-stone-900">Advertising</h2>
            <p className="mt-3">
              The site does not currently display Google AdSense ads. If we introduce advertising,
              third-party vendors, including Google, may use cookies, web beacons, IP addresses,
              and other identifiers to serve and measure ads based on your prior visits to this
              site or other websites. Google&apos;s use of advertising cookies
              would enable it and its partners to serve ads based on those visits. You can opt out
              of personalized advertising in{' '}
              <a
                href="https://myadcenter.google.com/"
                className="font-semibold text-stone-900 underline underline-offset-4"
              >
                Google My Ad Center
              </a>
              . We will identify any additional ad vendors we use, update this policy, and provide
              required consent choices before enabling ads where those choices are required.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-stone-900">Retention and requests</h2>
            <p className="mt-3">
              Analytics and hosting records are subject to the settings and retention practices of
              the services above. We keep email correspondence as needed to respond and handle
              follow-up requests. To ask about information you sent us, request a correction or
              deletion, or raise a privacy concern, email{' '}
              <a href={`mailto:${contactEmail}`} className="font-semibold text-stone-900 underline underline-offset-4">
                {contactEmail}
              </a>
              . Requests may be subject to applicable law and technical limits.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-stone-900">Changes to this policy</h2>
            <p className="mt-3">
              We may update this page when the site, its service providers, or privacy requirements
              change. The date above shows when this version was last updated.
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
