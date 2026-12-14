import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";
import Image from "next/image";
import Link from "next/link";
import WebinarSlot from "@/components/WebinarSlot";
import ConsultPanel from "@/components/ConsultPanel";
import { hotelFontRootCss } from "@/lib/hotelFonts";
import fs from "fs";
import path from "path";
import {
  company,
  trevoModels,
  trevoSteps,
  trevoIntegrations,
  trevoResults,
  trevoGuides,
  trevoLogos,
  trevoRelationship,
  trevoUkNews,
  hotelsFaqGroups,
} from "@/lib/content";

// /hotels — British hospitality redesign (Dec 2026). Design and copy agreed by
// Claude (PM) and ChatGPT; fonts and colours are scoped to this page.
// No eyebrow labels, step numbers, captions, shadows or scroll animations.

const PAGE_URL = `${company.siteUrl}/hotels`;
const TITLE = "Hotel Self Check-in Kiosks UK | Trevo | MacroKinetic";
const DESCRIPTION =
  "Trevo hotel self check-in kiosks, app-free mobile check-in and AI concierge. UK installation and support from MacroKinetic MediaTech, London.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/hotels" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    type: "website",
    images: [{ url: "/og-hotels.jpg", width: 1200, height: 630, alt: "Guests checking in on a Trevo Mk2 kiosk in a hotel lobby" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og-hotels.jpg"] },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Trevo hotel self check-in kiosks — UK sales, installation and support",
      serviceType: "Hotel self check-in kiosk supply, installation and support",
      description:
        "MacroKinetic MediaTech Limited is Trevo's authorised UK and Europe partner and provides sales, installation and local support for UK hotels.",
      areaServed: [
        { "@type": "Country", name: "United Kingdom" },
        { "@type": "Place", name: "Europe" },
      ],
      audience: { "@type": "BusinessAudience", audienceType: "Hotels" },
      brand: { "@type": "Brand", name: "Trevo", url: company.domains.trevo },
      provider: {
        "@type": "Organization",
        "@id": `${company.siteUrl}/#organization`,
        name: company.ukEntity.name,
        url: company.siteUrl,
        email: company.salesEmail,
      },
      url: PAGE_URL,
    },
    {
      "@type": "FAQPage",
      "@id": `${PAGE_URL}#faq`,
      mainEntity: hotelsFaqGroups
        .flatMap((g) => g.items)
        .map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
    },
  ],
};

// ── Shared styles ──────────────────────────────────────────────────────────
const wrap = "mx-auto w-full max-w-[1200px] px-4 sm:px-6 md:px-10";
const section = "py-14";
const h2 = "font-hserif text-[27px] leading-[1.25] text-ht-char md:text-[32px]";
const h3 = "text-[18px] font-semibold leading-snug text-ht-char md:text-[19px]";
const body = "text-[16px] leading-[1.65] md:text-[17.5px]";
const small = "text-[15px] leading-[1.6] text-ht-muted";
const blockText = "text-[16px] leading-[1.6] text-ht-char md:text-[17px]";
const btnPrimary =
  "inline-flex min-h-[48px] items-center justify-center rounded-[3px] bg-ht-green px-6 py-3 text-[16px] font-semibold text-white transition-colors hover:bg-ht-green-dark";
const btnSecondary =
  "inline-flex min-h-[48px] items-center justify-center rounded-[3px] border border-ht-green px-6 py-3 text-[16px] font-semibold text-ht-green transition-colors hover:bg-ht-green hover:text-white";
const textLink = "font-semibold text-ht-green underline underline-offset-4 hover:text-ht-char";

// Real file size and page count, read from the PDFs at build time.
function pdfMeta(href: string) {
  try {
    const buf = fs.readFileSync(path.join(process.cwd(), "public", href));
    const pages = (buf.toString("latin1").match(/\/Type\s*\/Page(?!s)/g) || []).length;
    const mb = (buf.length / 1024 / 1024).toFixed(1);
    return `PDF, ${pages} pages, ${mb} MB`;
  } catch {
    return "PDF";
  }
}

const [waterloo, fullerton] = trevoResults;
const [newsLead, newsRest] = trevoUkNews.split(/:\s(.+)/);

export default function HotelsPage() {
  const [featured, ...guides] = trevoGuides;
  return (
    <div className="bg-white font-hsans text-ht-char">
      <style dangerouslySetInnerHTML={{ __html: hotelFontRootCss }} />

      {/* 1–2. Webinar strip + hero */}
      <section className="bg-ht-lime pt-[72px] md:pt-24">
        <div className={wrap}>
          <WebinarSlot />
        </div>
        <div className={`${wrap} grid grid-cols-1 items-center gap-10 pb-14 pt-10 md:pt-12 lg:grid-cols-[45fr_55fr] lg:gap-14`}>
          <div>
            <h1 className="font-hserif text-[33px] leading-[1.2] text-ht-char md:text-[46px] md:leading-[1.15] lg:text-[42px] xl:text-[48px]">
              Less time queuing. More time for hospitality.
            </h1>
            <p className={`mt-6 max-w-[34rem] ${body}`}>
              Trevo hotel self check-in kiosks help reduce pressure on reception at peak times, giving your team more
              time to look after guests.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#contact" className={btnPrimary}>
                Discuss your hotel
              </a>
              <a href="#m-hotel" className={btnSecondary}>
                See Trevo in action
              </a>
            </div>
            <p className="mt-5 text-[15px] text-ht-muted">Trevo&rsquo;s authorised partner for the UK and Europe.</p>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-[2px] bg-ht-stone">
            <Image
              src="/hotels/hero-m-hotel.jpg"
              alt="A guest checking in on a Trevo Mk2 self check-in kiosk at M Hotel Singapore"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 640px"
              className="object-cover"
            />
          </div>
        </div>
        {/* UK news line (wording fixed in lib/content.ts) */}
        <div className={wrap}>
          <p className="flex items-start gap-3 border-t border-ht-stone py-5 text-[16px] leading-[1.55] md:text-[17px]">
            <span aria-hidden className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-ht-brass" />
            <span>
              <strong className="font-semibold">{newsLead}:</strong> {newsRest}
            </span>
          </p>
        </div>
      </section>

      {/* 3. Logos */}
      <section className={`bg-white ${section}`}>
        <div className={wrap}>
          <h2 className={h2}>Used by hotels across eight countries</h2>
          <p className={`mt-4 max-w-2xl ${body}`}>
            Trevo technology is used by international hotel brands and independent hotels.
          </p>
          <ul className="mt-10 grid grid-cols-2 items-center gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-10">
            {trevoLogos.map((l) => (
              <li key={l.name} className="flex h-[52px] items-center justify-center">
                {/* Plain <img>: small pre-sized webp/SVG files, nothing for next/image to optimise. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={l.src}
                  alt={l.name}
                  width={l.w}
                  height={l.h}
                  loading="lazy"
                  decoding="async"
                  className={`w-auto max-w-full object-contain ${l.tile ? "box-content rounded-[2px] bg-ht-char px-3 py-1.5" : ""}`}
                  style={{ height: `min(${l.height}px, ${(l.height * 0.85).toFixed(0)}px + 0.4vw)` }}
                />
              </li>
            ))}
          </ul>
          <p className={`mt-12 max-w-3xl border-t border-ht-stone pt-8 font-hserif text-[19px] leading-[1.5] md:text-[22px]`}>
            {trevoRelationship}
          </p>
        </div>
      </section>

      {/* 4. Guest experience */}
      <section className={`bg-ht-sage ${section}`}>
        <div className={`${wrap} grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <h2 className={h2}>Your team, with more time for guests.</h2>
            <p className={`mt-5 max-w-xl ${body}`}>
              Trevo helps reduce queues during busy arrival periods, not replace your reception team. Give guests the
              choice of self check-in whilst keeping staff available for a personal welcome.
            </p>
            <div className="mt-10 grid grid-cols-1 gap-8 border-t border-ht-stone pt-8 sm:grid-cols-2">
              <div>
                <h3 className={h3}>Your hotel. Your brand.</h3>
                <p className={`mt-3 ${blockText}`}>
                  The guest-facing platform carries your hotel&rsquo;s own branding, from online registration to kiosk
                  check-in. Guests interact with your hotel, not Trevo.
                </p>
              </div>
              <div>
                <h3 className="font-hserif text-[40px] leading-none text-ht-green md:text-[44px]">52 languages</h3>
                <p className={`mt-3 ${blockText}`}>
                  A welcome in their own language. With 52 supported languages, Trevo makes self check-in easier for
                  international guests.
                </p>
              </div>
            </div>
          </div>
          <div>
            <ul className="border-b border-ht-stone">
              {trevoSteps.map((st) => (
                <li key={st.title} className="border-t border-ht-stone py-5">
                  <h3 className={h3}>{st.title}</h3>
                  <p className={`mt-1.5 ${blockText}`}>{st.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5. M Hotel Singapore */}
      <section id="m-hotel" className={`scroll-mt-24 bg-white ${section}`}>
        <div className={`${wrap} grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16`}>
          <video
            src="/hotels/m-hotel-mk2.mp4"
            poster="/hotels/m-hotel-mk2-poster.jpg"
            muted
            playsInline
            controls
            preload="metadata"
            width={544}
            height={960}
            className="mx-auto h-auto w-full max-w-[260px] rounded-[2px] bg-ht-stone"
            aria-label="Trevo at M Hotel Singapore: pre-arrival registration on a phone, check-in at a Trevo Mk2 kiosk and key-card collection"
          />
          <div>
            <h2 className={h2}>See Trevo in a working hotel.</h2>
            <p className={`mt-5 max-w-xl ${body}`}>
              At M Hotel Singapore, guests register on their phone before arrival, check in at a Trevo Mk2 kiosk and
              collect their key card.
            </p>
            <div className="mt-8 grid max-w-xl grid-cols-1 gap-6 border-t border-ht-stone pt-8 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              <p className={body}>
                <span className="block font-hserif text-[30px] leading-none text-ht-green">{waterloo.value}</span>
                <span className="mt-3 block">Hotel Waterloo Singapore reports 100% self check-in adoption.</span>
                <span className={`mt-1 block ${small}`}>2026, as featured on CNA.</span>
              </p>
              <p className={body}>
                <span className="block font-hserif text-[30px] leading-none text-ht-green">{fullerton.value}</span>
                <span className="mt-3 block">
                  of guests at The Fullerton Hotel Singapore chose mobile check-in on a peak weekend.
                </span>
                <span className={`mt-1 block ${small}`}>2024, as cited by the Singapore Tourism Board.</span>
              </p>
            </div>
            <p className={`mt-6 ${small}`}>Results vary by hotel.</p>
          </div>
        </div>
      </section>

      {/* 6. The four kiosks */}
      <section className={`border-t border-ht-stone bg-white ${section}`}>
        <div className={wrap}>
          <h2 className={h2}>Four kiosks. Different ways to welcome guests.</h2>
          <ul className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {trevoModels.map((m) => (
              <li key={m.name}>
                <div className="relative aspect-[16/10] overflow-hidden rounded-[2px] bg-ht-stone">
                  <Image src={m.image.src} alt={m.image.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px" className="object-cover" />
                </div>
                <h3 className={`mt-4 ${h3}`}>
                  Trevo {m.name}: {m.title.charAt(0).toLowerCase() + m.title.slice(1)}
                </h3>
                <p className={`mt-2 ${blockText}`}>{m.description}</p>
              </li>
            ))}
          </ul>
          <p className={`mt-10 ${body}`}>
            Not sure which fits your reception?{" "}
            <a href="#contact" className={textLink}>
              We&rsquo;ll talk you through the options.
            </a>
          </p>
        </div>
      </section>

      {/* 7. Technology, security and updates */}
      <section className={`border-t border-ht-stone bg-white ${section}`}>
        <div className={wrap}>
          <h2 className={h2}>Designed for the hotel you already run.</h2>
          <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-10">
            <div>
              <h3 className={h3}>Works with your systems</h3>
              <p className={`mt-3 ${blockText}`}>
                Your hotel already has a property management system, room locks and payment arrangements.
                Trevo&rsquo;s integration partners include {trevoIntegrations.slice(0, -1).join(", ")} and{" "}
                {trevoIntegrations[trevoIntegrations.length - 1]}.
              </p>
              <p className={`mt-3 ${small}`}>
                Tell us which systems you use and we&rsquo;ll review compatibility before recommending a
                configuration.
              </p>
            </div>
            <div>
              <h3 className={h3}>A system that continues to evolve.</h3>
              <p className={`mt-3 ${blockText}`}>
                Trevo continues to develop and update its software after installation. Your hotel benefits from an
                actively maintained platform, supported locally by MacroKinetic.
              </p>
            </div>
            <div>
              <h3 className={h3}>Guest privacy, built into the system.</h3>
              <p className={`mt-3 ${blockText}`}>
                Each guest&rsquo;s record is isolated and protected by encryption and strict access controls. Trevo
                holds ISO 27001 certification, with dedicated cloud environments for UK deployments.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. UK technology partner */}
      <section className={`bg-ht-lime ${section}`}>
        <div className={`${wrap} grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16`}>
          <h2 className={h2}>Your UK technology partner.</h2>
          <div className={`max-w-2xl space-y-4 ${body}`}>
            <p>{trevoRelationship}</p>
            <p>
              We help UK hotels choose the right kiosk, plan the reception layout, install the equipment and look after
              it afterwards, whether you run a boutique hotel or several properties.
            </p>
            <p className={small}>
              Our Hong Kong company has engineered self-service kiosks since 2008, including the customer service
              counters at Hong Kong International Airport.{" "}
              <Link href="/references/hkia" className={textLink}>
                The airport project
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* 9. Brochures */}
      <section id="downloads" className={`scroll-mt-24 bg-white ${section}`}>
        <div className={`${wrap} grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16`}>
          <div>
            <h2 className={h2}>Find the right introduction for your property.</h2>
            <a href={featured.href} target="_blank" rel="noopener" className={`mt-6 ${btnSecondary}`}>
              Download {featured.title}
            </a>
            <p className={`mt-3 ${small}`}>{pdfMeta(featured.href)}</p>
          </div>
          <ul className="border-b border-ht-stone">
            {guides.map((g) => (
              <li key={g.href} className="border-t border-ht-stone">
                <a
                  href={g.href}
                  target="_blank"
                  rel="noopener"
                  className="group flex min-h-[56px] items-center justify-between gap-6 py-3"
                >
                  <span>
                    <span className="block text-[17px] font-semibold text-ht-char group-hover:text-ht-green group-hover:underline group-hover:underline-offset-4">
                      {g.title}
                    </span>
                    <span className="block text-[15px] text-ht-muted">{g.text}</span>
                  </span>
                  <span className="shrink-0 text-[14px] text-ht-muted">{pdfMeta(g.href)}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10. FAQ — four groups, each an accordion of questions */}
      <section className={`border-t border-ht-stone bg-white ${section}`}>
        <div className={`${wrap} grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16`}>
          <h2 className={h2}>Questions hotels ask.</h2>
          <div className="border-b border-ht-stone">
            {hotelsFaqGroups.map((g) => (
              <details key={g.heading} className="group/g border-t border-ht-stone">
                <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-6 py-4 hover:text-ht-green [&::-webkit-details-marker]:hidden">
                  <h3 className="font-hserif text-[20px] leading-snug md:text-[21px]">{g.heading}</h3>
                  <span aria-hidden className="text-[22px] leading-none text-ht-brass transition-transform group-open/g:rotate-45">
                    +
                  </span>
                </summary>
                <div className="pb-4">
                  {g.items.map(({ q, a }) => (
                    <details key={q} className="group/q border-t border-ht-stone/70 first:border-t-0">
                      <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-6 py-3 text-[17px] font-semibold hover:text-ht-green [&::-webkit-details-marker]:hidden">
                        <h4 className="font-semibold">{q}</h4>
                        <span aria-hidden className="text-[18px] leading-none text-ht-muted transition-transform group-open/q:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className={`pb-5 pr-8 ${body}`}>{a}</p>
                    </details>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ConsultPanel />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <JsonLd data={breadcrumbSchema([{ name: "Hotels", path: "/hotels" }])} />
    </div>
  );
}
