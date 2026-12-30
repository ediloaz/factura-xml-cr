import type { Faq } from "@/components/home/faq";
import { AUTHOR_NAME, AUTHOR_URL, SITE_NAME, SITE_URL } from "@/site";

export function webApplication(description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Cualquiera con un navegador web",
    browserRequirements: "Requiere JavaScript",
    inLanguage: "es-CR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "CRC" },
    author: { "@type": "Person", name: AUTHOR_NAME, url: AUTHOR_URL },
  };
}

/** Built from the visible questions, so the structured data can never drift from the page. */
export function faqPage(faqs: readonly Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "es-CR",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}
