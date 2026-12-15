import type { EnquiryTypeConfig } from "./types";

// No form uses this yet: a future hotel demo form only has to send type "hotel-demo".
const hotelDemo: EnquiryTypeConfig = {
  label: "Hotel – Book a demo",
  recipientsEnv: "ENQUIRY_TO_HOTEL",
  confirmation: {
    greeting: "Hello {name},",
    subject: "We've received your demo request",
    text: "Thank you, we have received your demo request and will be in touch to arrange a time that suits you.",
    link: "https://www.macrokinetic.com/hotels",
  },
};

export default hotelDemo;
