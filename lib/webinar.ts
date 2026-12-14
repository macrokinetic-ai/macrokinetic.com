// ── Webinar slot (top of /hotels and the event page) ───────────────────────
// The single place to update the webinar. The slot is permanent; what it shows
// depends on this config and the current time:
//   1. Before eventEnd:                            registration banner (Eventbrite).
//   2. After eventEnd, no video and no recording:  "recording coming soon".
//   3. After eventEnd, fullRecordingUrl set and no highlightVideo: a compact
//      one-line strip on /hotels linking out to the recording (the event page
//      shows the poster still linking out to it).
//   4. After eventEnd, highlightVideo set:         self-hosted MP4 highlight + caption,
//      and a "Watch the full recording" link if fullRecordingUrl is set.
//
// Video files go in public/videos/ (e.g. highlightVideo: "/videos/hospitality-ai-highlights.mp4").
// The poster is a 16:9 still used by both states. The full recording (for example
// YouTube) is only linked to, never embedded.
// Rules: exact Eventbrite URL, no tracking parameters; no prices; no "exclusive".

export type WebinarConfig = {
  /** End of the live event, ISO 8601 UTC. */
  eventEnd: string;
  eventbriteUrl: string;
  /** Path under /public, e.g. "/videos/....mp4". null until the highlight exists. */
  highlightVideo: string | null;
  /** Poster image path under /public. 16:9. Poster for the highlight video and for the recording link. */
  poster: string | null;
  /** Alt text for the poster image. */
  posterAlt: string;
  /** External link to the full recording (e.g. YouTube). Linked, not embedded. */
  fullRecordingUrl: string | null;
  /** Caption shown under the highlight video. */
  highlightCaption: string;
  /** Caption shown under the poster when only the full recording is available. */
  recordingCaption: string;
  /** Date the recording/highlight was published (YYYY-MM-DD), for VideoObject JSON-LD. Defaults to the event date. */
  highlightUploadDate: string | null;
};

export const webinar: WebinarConfig = {
  eventEnd: "2026-12-10T12:15:00Z",
  eventbriteUrl: "https://www.eventbrite.co.uk/e/2004670110264",
  highlightVideo: null,
  poster: "/images/webinar/2026-12-10-cover.jpg",
  posterAlt: "Maxim Tint, founder and CEO of Trevo, presenting at Hospitality in the Age of AI, 10 December 2026",
  fullRecordingUrl: "https://youtu.be/nci-IJrWK-Q",
  highlightCaption:
    "Highlights from Hospitality in the Age of AI, a free online session hosted by Trevo on 10 December 2026.",
  recordingCaption:
    "The full recording of Hospitality in the Age of AI, a free online session hosted by Trevo on 10 December 2026. Opens on YouTube.",
  highlightUploadDate: "2026-12-13",
};
