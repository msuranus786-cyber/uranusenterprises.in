import { revalidatePath } from "next/cache";

/** Refresh every public page after an admin edit. Prices, services, reviews and
 *  products appear on many pages (navbar, footer, home, service, area and
 *  product pages), so refreshing only "/" leaves the rest stale. */
export function revalidateSite() {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
}
