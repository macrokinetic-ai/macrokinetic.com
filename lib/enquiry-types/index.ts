// Enquiry types: every form sends one fixed key; /api/contact routes by it.
// One config file per type; recipients come from the env var each type names.
import hotelConsultation from "./hotel-consultation";
import hotelDemo from "./hotel-demo";
import general from "./general";
import type { EnquiryTypeConfig } from "./types";

export const ENQUIRY_TYPES = {
  "hotel-consultation": hotelConsultation,
  "hotel-demo": hotelDemo,
  general,
} satisfies Record<string, EnquiryTypeConfig>;

export type EnquiryType = keyof typeof ENQUIRY_TYPES;

/** Missing or unknown keys fall back to the general type (accounts@ only). */
export function resolveEnquiryType(key: unknown): EnquiryType {
  return typeof key === "string" && Object.prototype.hasOwnProperty.call(ENQUIRY_TYPES, key)
    ? (key as EnquiryType)
    : "general";
}

export type { EnquiryTypeConfig };
