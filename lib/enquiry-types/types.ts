export type EnquiryTypeConfig = {
  /** Shown in brackets at the start of the notification subject and as the body's first line. */
  label: string;
  /** Who gets the notification email. */
  recipients: string[];
  /** Confirmation email to the visitor. No phone numbers; links written out in full. */
  confirmation: { greeting: string; subject: string; text: string; link: string };
  // greeting: "{name}" is replaced with the visitor's name.
};
