-- Hides the sample reviews that were seeded while the site was being built.
-- Matched on exact name and text, so no real customer review is touched.
-- They stay in the admin panel as pending; nothing is deleted.
UPDATE "reviews" SET "approved" = false, "updatedAt" = CURRENT_TIMESTAMP
WHERE ("name", "comment") IN (
  ('Ravikumar S.', 'Installed 4 CCTV cameras at my shop. Neat wiring and they set up everything on my phone. Very professional team.'),
  ('Priya M.', 'Got a biometric attendance system for our office. Works perfectly and the reports save us so much time.'),
  ('Karthik R.', 'My laptop was very slow. They upgraded to SSD and added RAM — feels like a new machine. Honest pricing.'),
  ('Deepa V.', 'Smart switches and gate automation installed at home. The app control is so convenient. Recommended.'),
  ('Mohammed A.', 'Full office network cabling with CAT6 and UPS backup. Clean work and finished on time.'),
  ('Lakshmi N.', 'Reliable and friendly. They explained everything clearly before installing the cameras. Great service.')
);
