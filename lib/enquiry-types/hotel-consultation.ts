import type { EnquiryTypeConfig } from "./types";

// /hotels floating panel and /hotels bottom form.
const hotelConsultation: EnquiryTypeConfig = {
  label: "Hotel – Free consultation",
  recipients: ["accounts@macrokinetic.com", "jd@trevo.ai", "benny@trevo.ai"],
  confirmation: {
    greeting: "Hello {name},",
    subject: "We've received your free consultation request",
    text: "Thank you, we have received your free consultation request and will be in touch to arrange a time that suits you.",
    link: "https://www.macrokinetic.com/hotels",
  },
};

export default hotelConsultation;
