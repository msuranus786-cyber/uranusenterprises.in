const ADDRESS_WORDS = /\b(street|st|road|rd|lane|avenue|ave|flat|door|plot|cross|koil|no)\b\.?/i;

const looksPrivate = (text: string) => /\d/.test(text) || ADDRESS_WORDS.test(text);

/** Customers sometimes type their full home address into a review. Show the
 *  area only: the last part of the address if it is just a place name,
 *  otherwise the city. The admin panel still shows what they typed. */
export function publicLocation(location: string | null, city = "Chennai"): string | null {
  const text = location?.trim();
  if (!text) return null;
  if (!looksPrivate(text)) return text;
  const last = text.split(",").pop()!.replace(/[\s-]*\d{6}\s*$/, "").trim();
  return last && !looksPrivate(last) ? last : city;
}
