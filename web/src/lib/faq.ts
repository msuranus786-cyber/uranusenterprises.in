// FAQ content — rendered on /faq and emitted as FAQPage structured data.
// Keep answers concise and concrete (prices, timelines, warranty terms):
// answer engines extract the first sentences, so lead with the direct answer.

import { inr, type Package, type Service } from "./data";

/** `service` also shows the question on that service's own page. */
export type Faq = { q: string; a: string; service?: string };

// Prices are written as {service-slug} or {pkg:Package name} and filled in from
// the database, so an edit in the admin panel can never contradict the FAQ.
const faqTemplates: Faq[] = [
  {
    service: "cctv-installation",
    q: "How much does CCTV installation cost in Chennai?",
    a: "Our all-inclusive CCTV packages start at {pkg:Basic} for 2 HD cameras with a 4-channel DVR, 500 GB storage, free installation and a 1-year warranty. A 4-camera setup is {pkg:Standard}, 6 4K cameras cost {pkg:Premium}, and large 12+ camera enterprise systems start at {pkg:Enterprise}. Final pricing is confirmed after a free site survey.",
  },
  {
    q: "Is the site survey really free?",
    a: "Yes. We visit your home, shop or office anywhere in Chennai, assess the coverage you need, and give a clear written quote — free of charge and with no obligation to proceed.",
  },
  {
    service: "cctv-installation",
    q: "How long does CCTV installation take?",
    a: "A typical 2–4 camera home or shop installation is completed in one day. Larger sites with 8 or more cameras usually take 1–2 days including neat concealed wiring and mobile app setup.",
  },
  {
    service: "cctv-installation",
    q: "Can I watch my CCTV cameras on my phone?",
    a: "Yes. Every installation includes mobile live-view setup, so you can watch your cameras from anywhere on your phone. We configure the app and test it with you before we leave.",
  },
  {
    service: "cctv-installation",
    q: "What is the difference between HD (analog) and IP cameras?",
    a: "HD analog cameras record to a DVR and are the budget-friendly choice for most homes and shops. IP cameras record to an NVR, offer higher 4K resolution and smarter features like AI motion alerts. We recommend HD for basic coverage and IP/4K where image detail matters — our survey tells you exactly which fits your site.",
  },
  {
    service: "cctv-installation",
    q: "Do you provide a warranty on CCTV installation?",
    a: "Yes. Packages include 1 to 3 years of warranty depending on the tier, covering cameras, recorder and our installation workmanship.",
  },
  {
    service: "cctv-installation",
    q: "Do you offer annual maintenance (AMC) for CCTV and other systems?",
    a: "Yes. We offer annual maintenance plans covering periodic health checks, cleaning, storage management and priority repair visits. Ask for an AMC quote during your enquiry — it is the most economical way to keep a system reliable long-term.",
  },
  {
    q: "Which areas of Chennai do you serve?",
    a: "We serve all of Chennai, with fastest response in Tambaram, Chromepet, Pallavaram, Velachery, T. Nagar, Anna Nagar, Porur and Adyar. For sites elsewhere in the city, we schedule a survey at your convenience.",
  },
  {
    service: "biometric-access",
    q: "How much does a biometric attendance system cost?",
    a: "Biometric and access-control systems start at {biometric-access}. That covers fingerprint attendance devices; face-recognition units, smart door locks and multi-door access control are quoted based on the number of doors and users.",
  },
  {
    service: "computer-services",
    q: "Can you repair laptops and desktops at home?",
    a: "Yes, doorstep computer service is available across Chennai. Repairs and upgrades start at {computer-services} — including RAM and SSD upgrades, OS installation, virus removal and hardware fixes with genuine parts.",
  },
  {
    service: "computer-services",
    q: "An SSD upgrade was suggested for my slow laptop. Is it worth it?",
    a: "In most cases, yes — moving from a hard disk to an SSD is the single biggest speed upgrade an older laptop can get, typically making boot and app loading 4–5× faster. We quote the exact price for your model before any work starts.",
  },
  {
    service: "site-works",
    q: "Do you do office networking and CAT6 cabling?",
    a: "Yes. We handle structured cabling (CAT5/CAT6), switch and router setup, Wi-Fi coverage planning and UPS power backup for offices, shops and warehouses, starting at {site-works}. New office fit-outs and rewiring of existing spaces are both fine.",
  },
  {
    service: "home-automation",
    q: "What can home automation do, and what does it cost?",
    a: "Starting at {home-automation}, we install smart switches, lighting, gate automation and security automation you can control from your phone or by voice. You can start with one room and extend later — the systems we fit are modular.",
  },
  {
    q: "Do I have to pay online on this website?",
    a: "No. There are no online payments here. You enquire on WhatsApp, we survey and quote, and payment happens only after you approve the work — by cash, UPI or bank transfer.",
  },
  {
    q: "How do I get a quote?",
    a: "Tap any WhatsApp button on this site or send the enquiry form — your message reaches us directly and we reply during working hours (Mon–Sat, 9:30 AM to 8:00 PM). Calls are equally welcome.",
  },
  {
    q: "Do you serve both homes and businesses?",
    a: "Yes. We work with independent houses, apartments, shops, clinics, schools, offices and small factories across Chennai. The same team handles security, IT and electrical site works, so you have one point of contact for everything.",
  },
  {
    service: "home-automation",
    q: "How much does home automation cost in Chennai?",
    a: "Home automation starts at {home-automation}. The total depends on how many rooms, switches and devices you want to control. We visit for a free site survey and give you a clear quote before any work begins.",
  },
  {
    service: "home-automation",
    q: "Do I need to rewire my house for smart switches?",
    a: "Often not. Many smart switches fit into an existing switchboard, though some need a neutral wire at the switch point. We check your wiring during the free site survey and tell you what is possible before you decide.",
  },
  {
    service: "home-automation",
    q: "Can I automate only one room or just my gate?",
    a: "Yes. You can start with one room, only the lighting, or only the gate, and add more later. The systems we fit are modular.",
  },
  {
    service: "biometric-access",
    q: "Do you install biometric attendance machines for small offices?",
    a: "Yes. We install fingerprint and face-recognition attendance systems for offices, shops, schools and gated premises in Chennai, starting at {biometric-access}. The system gives you attendance reports, and the same setup can control door entry.",
  },
  {
    service: "biometric-access",
    q: "What is the difference between a biometric attendance system and access control?",
    a: "An attendance system records who came in and when. Access control decides who can open a door. Many fingerprint and face-recognition devices can do both, so one installation can cover staff attendance and secure entry.",
  },
  {
    service: "site-works",
    q: "How much does office network cabling cost in Chennai?",
    a: "Networking and cabling work starts at {site-works}. The final price depends on the number of network points, the cable length and whether you need CAT5 or CAT6. We confirm it after a free site survey.",
  },
  {
    service: "site-works",
    q: "Do you install UPS power backup?",
    a: "Yes. We install UPS backup for computers, network equipment and CCTV systems, so they keep running during a power cut. We recommend the size after checking what you need to keep on.",
  },
  {
    service: "electrical-works",
    q: "How much do electrical works cost in Chennai?",
    a: "Electrical work starts at {electrical-works}. The price depends on the job, such as house wiring, a panel upgrade or earthing. We look at the site and give you a quote before starting.",
  },
  {
    service: "electrical-works",
    q: "Do you handle earthing and surge protection?",
    a: "Yes. We do earthing, lightning arrestors and surge protection for homes, offices and commercial spaces. They help protect people and equipment from electrical faults and voltage spikes.",
  },
  {
    service: "electrical-works",
    q: "Do you offer annual maintenance for electrical systems?",
    a: "Yes. We offer annual maintenance contracts for homes, offices and commercial spaces. Ask for a quote on WhatsApp with the size of your site.",
  },
];

/** All questions with current prices filled in. */
export function getFaqs(services: Service[], packages: Package[]): Faq[] {
  const prices = new Map<string, number>([
    ...services.map((x) => [x.slug, x.startingPrice] as const),
    ...packages.map((x) => [`pkg:${x.name}`, x.price] as const),
  ]);
  return faqTemplates
    .map((f) => ({
      ...f,
      a: f.a.replace(/\{([^}]+)\}/g, (token, key) => {
        const price = prices.get(key);
        return price === undefined ? token : inr(price);
      }),
    }))
    // A renamed or removed service or package leaves its token unfilled: drop
    // that question rather than show a broken or outdated price.
    .filter((f) => !/\{[^}]+\}/.test(f.a));
}
