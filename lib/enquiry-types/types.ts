export type EnquiryTypeConfig = {
  /** Shown in brackets at the start of the notification subject and as the body's first line. */
  label: string;
  /**
   * Env var holding the comma-separated notification recipients (set in Vercel,
   * never in code). Missing or empty → ENQUIRY_FALLBACK_TO.
   */
  recipientsEnv: "ENQUIRY_TO_HOTEL" | "ENQUIRY_TO_GENERAL";
  /** Confirmation email to the visitor. No phone numbers; links written out in full. */
  confirmation: { greeting: string; subject: string; text: string; link: string };
  // greeting: "{name}" is replaced with the visitor's name.
};
