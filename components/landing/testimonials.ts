/**
 * Testimonials shown on the landing page.
 *
 * IMPORTANT: Replace these placeholders with REAL quotes from REAL clients, with
 * their written permission, before launch. Publishing invented reviews or
 * testimonials is deceptive advertising and is prohibited in the US
 * (FTC rule on fake reviews and testimonials, 16 CFR Part 465).
 *
 * Set `placeholder: false` once a quote is real. Placeholders are never shown:
 * the landing page hides the whole section until at least one quote is real.
 */
export interface Testimonial {
  quote: string;
  person: string;
  clinic: string;
  city: string;
  placeholder: boolean;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: "Your first client's words go here: what changed once they stopped creating content themselves.",
    person: "Client name",
    clinic: "Clinic name",
    city: "City, State",
    placeholder: true,
  },
  {
    quote: "A second real quote: for example, how many hours a week they got back, in their own words.",
    person: "Client name",
    clinic: "Clinic name",
    city: "City, State",
    placeholder: true,
  },
  {
    quote: "A third real quote: for example, what their patients said about the new posts or newsletter.",
    person: "Client name",
    clinic: "Clinic name",
    city: "City, State",
    placeholder: true,
  },
];
