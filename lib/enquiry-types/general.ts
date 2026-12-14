import type { EnquiryTypeConfig } from "./types";

// Every other form on the site, and the fallback for a missing or unknown type.
const general: EnquiryTypeConfig = {
  label: "MacroKinetic – General enquiry",
  recipients: ["accounts@macrokinetic.com"],
  confirmation: {
    greeting: "Thank you, {name}.",
    subject: "We've received your MacroKinetic enquiry",
    text: "We have received your enquiry and will follow up as soon as possible.",
    link: "https://www.macrokinetic.com",
  },
};

export default general;
