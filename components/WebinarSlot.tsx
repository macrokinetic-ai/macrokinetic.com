import Image from "next/image";
import Link from "next/link";
import UntilEventEnd from "@/components/UntilEventEnd";
import { webinar } from "@/lib/webinar";
import { company, hospitalityAiEvent as ev } from "@/lib/content";

// Permanent webinar slot. All states come from lib/webinar.ts; the switch at
// eventEnd happens before first paint (see UntilEventEnd), so no layout shift.

const EVENT_PATH = `/events/${ev.slug}`;

const btnDark =
  "inline-block rounded-full bg-ink px-6 py-3 text-[13px] font-medium tracking-editorial text-white transition-opacity hover:opacity-85";
const box =
  "mb-10 rounded-xl border-hair border-hairline-strong bg-paper p-5 md:mb-14 md:p-7";
const textLink = "text-[14px] font-medium text-ink underline underline-offset-4";

/** True once there is something to watch: a highlight clip or the full recording. */
export const hasRecording = Boolean(webinar.highlightVideo || webinar.fullRecordingUrl);

/** The full-recording link and the URL in full, under a video or poster. */
function FullRecordingLink({ label }: { label: string }) {
  if (!webinar.fullRecordingUrl) return null;
  return (
    <p className="mt-3 text-[14px]">
      <a
        href={webinar.fullRecordingUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={textLink}
      >
        {label} ↗
      </a>
      <span className="mt-1 block break-all text-[13px] text-muted">{webinar.fullRecordingUrl}</span>
    </p>
  );
}

/** Self-hosted highlight clip, once highlightVideo is set. */
function HighlightFigure() {
  return (
    <figure>
      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-ink">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          controls
          playsInline
          preload="none"
          poster={webinar.poster ?? undefined}
        >
          <source src={webinar.highlightVideo as string} type="video/mp4" />
        </video>
      </div>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-muted">
        {webinar.highlightCaption}
      </figcaption>
      <FullRecordingLink label="Watch the full recording" />
    </figure>
  );
}

/** Poster still that links out to the full recording. Nothing is embedded. */
function RecordingFigure() {
  return (
    <figure>
      <a
        href={webinar.fullRecordingUrl as string}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Watch the recording on YouTube"
        className="group relative block aspect-video w-full overflow-hidden rounded-lg bg-ink"
      >
        {webinar.poster && (
          <Image
            src={webinar.poster}
            alt={webinar.posterAlt}
            fill
            sizes="(max-width: 768px) 100vw, 680px"
            className="object-cover transition-opacity group-hover:opacity-90"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform group-hover:scale-105 md:h-16 md:w-16">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6 fill-ink md:h-7 md:w-7">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </span>
      </a>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-muted">
        {webinar.recordingCaption}
      </figcaption>
      <FullRecordingLink label="Watch the recording" />
    </figure>
  );
}

/** The highlight clip if there is one, otherwise the recording poster. Nothing until one exists. */
export function WebinarVideo() {
  if (webinar.highlightVideo) return <HighlightFigure />;
  if (webinar.fullRecordingUrl) return <RecordingFigure />;
  return null;
}

/** VideoObject JSON-LD for the highlight or the full recording, or null until one exists. */
export function webinarVideoSchema() {
  if (!hasRecording) return null;
  const abs = (p: string) => (p.startsWith("http") ? p : `${company.siteUrl}${p}`);
  const isHighlight = Boolean(webinar.highlightVideo);
  const url = abs((webinar.highlightVideo ?? webinar.fullRecordingUrl) as string);
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: isHighlight ? `${ev.shortTitle}: highlights` : ev.shortTitle,
    description: isHighlight ? webinar.highlightCaption : webinar.recordingCaption,
    contentUrl: url,
    embedUrl: url,
    ...(webinar.poster && { thumbnailUrl: [abs(webinar.poster)] }),
    uploadDate: webinar.highlightUploadDate ?? webinar.eventEnd.slice(0, 10),
    inLanguage: "en-GB",
    publisher: { "@type": "Organization", name: company.name, url: company.siteUrl },
  };
}

function RegistrationBanner() {
  return (
    <aside
      aria-label="Upcoming webinar"
      className={`${box} flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-10`}
    >
      <div>
        <p className="eyebrow">Upcoming event</p>
        <h2 className="mt-3 text-[22px] font-medium leading-tight tracking-editorial text-ink md:text-[26px]">
          Free webinar: {ev.shortTitle}
        </h2>
        <p className="mt-2 text-[14px] text-graphite">{ev.shortDateLabel} · 11:00–12:15 GMT · Online</p>
        <p className="mt-1 text-[14px] text-muted">
          With {ev.speaker.name} ({ev.speaker.role}) and guest speaker {ev.guestSpeaker.name} ({ev.guestSpeaker.role}).
        </p>
        <Link href={EVENT_PATH} className={`mt-3 inline-block ${textLink}`}>
          Event details and agenda →
        </Link>
      </div>
      <div className="min-w-0 shrink-0 md:max-w-[320px] md:text-right">
        <a href={webinar.eventbriteUrl} target="_blank" rel="noopener noreferrer" className={btnDark}>
          Register free
        </a>
        <p className="mt-2 break-all text-[12px] text-faint">{webinar.eventbriteUrl}</p>
      </div>
    </aside>
  );
}

/** One-line strip once the full recording is live and there is no highlight clip. */
function RecordingStrip() {
  return (
    <aside aria-label="Webinar recording" className="border-b border-ht-stone py-3 text-[15px] leading-snug text-ht-char md:text-[16px]">
      {ev.shortTitle} – our 10 December webinar is now available to watch.{" "}
      <a
        href={webinar.fullRecordingUrl as string}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[44px] items-center font-semibold text-ht-green underline underline-offset-4 hover:text-ht-char md:min-h-0"
      >
        Watch the recording<span className="sr-only"> (opens YouTube in a new tab)</span>
      </a>
    </aside>
  );
}

function AfterEvent() {
  if (webinar.fullRecordingUrl && !webinar.highlightVideo) return <RecordingStrip />;
  if (!hasRecording) {
    return (
      <aside aria-label="Webinar" className={box}>
        <p className="eyebrow">Webinar · {ev.shortDateLabel}</p>
        <h2 className="mt-3 text-[22px] font-medium leading-tight tracking-editorial text-ink md:text-[26px]">
          {ev.shortTitle} – recording coming soon
        </h2>
        <Link href={EVENT_PATH} className={`mt-3 inline-block ${textLink}`}>
          About the event →
        </Link>
      </aside>
    );
  }
  return (
    <aside aria-label="Webinar" className={`${box} grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-10`}>
      <div className="md:col-span-4">
        <p className="eyebrow">Webinar · {ev.shortDateLabel}</p>
        <h2 className="mt-3 text-[22px] font-medium leading-tight tracking-editorial text-ink md:text-[26px]">
          {webinar.highlightVideo ? `${ev.shortTitle}: highlights` : `${ev.shortTitle} – watch the recording`}
        </h2>
        <Link href={EVENT_PATH} className={`mt-3 inline-block ${textLink}`}>
          About the event →
        </Link>
      </div>
      <div className="md:col-span-8">
        <WebinarVideo />
      </div>
    </aside>
  );
}

/** The slot at the top of /hotels. */
export default function WebinarSlot() {
  return (
    <UntilEventEnd end={webinar.eventEnd} ended={<AfterEvent />}>
      <RegistrationBanner />
    </UntilEventEnd>
  );
}
