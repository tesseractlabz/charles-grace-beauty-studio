-- ==============================================================================
-- Charles & Grace Beauty Studio — PostgreSQL Initial Seed Data
-- Run after database/schema.sql. Note: zero fake reviews and zero fake social URLs.
-- ==============================================================================

INSERT INTO users (id, email, password_hash, full_name, role, is_active) VALUES
  ('usr-owner', 'priyankacharles06@gmail.com', crypt('CharlesGrace2026!', gen_salt('bf', 10)), 'Priyanka Charles', 'owner', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO service_categories (id, name, slug, description, sort_order, is_active) VALUES
  ('cat-bridal', 'Bridal Makeup', 'bridal-makeup', 'Bespoke Kandyan, Western, and modern editorial bridal dressing with private trials and luxury skin preparation.', 1, TRUE),
  ('cat-hair', 'Hair Care', 'hair-care', 'Precision tailoring cuts, dimensional gloss colouring, keratin silk smoothing, and restorative scalp rituals.', 2, TRUE),
  ('cat-beauty', 'Beauty Care', 'beauty-care', 'Sculpted brow architecture, keratin lash lifts, precision threading, and gentle botanical waxing rituals.', 3, TRUE),
  ('cat-skin', 'Skin Care', 'skin-care', 'Hydra-luminance facials, bespoke barrier repair, gentle resurfacing peels, and pre-bridal radiance programmes.', 4, TRUE),
  ('cat-nail', 'Nail Care', 'nail-care', 'Russian-technique cuticle refinement, BIAB builder gel overlays, luxury spa pedicures, and delicate bridal nail art.', 5, TRUE),
  ('cat-makeup', 'Makeup Artist', 'makeup-artist', 'Red-carpet evening glam, homecoming styling, graduation portraits, and editorial campaign makeup artistry.', 6, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO services (id, category_id, title, slug, description, main_image, additional_images, price_lkr, is_placeholder_price, duration_minutes, is_available, is_featured, sort_order) VALUES
  ('srv-signature-bridal', 'cat-bridal', 'Signature Bridal Dressing & HD Makeup', 'signature-bridal-dressing', 'Complete wedding-day luxury bridal artistry including skin barrier preparation, luminous HD complexion finish, custom lash placement, and saree or veil draping. Editable placeholder studio rate.', '/images/service-bridal.jpg', '["/images/hero-bridal.jpg","/images/service-makeup.jpg"]', 65000, TRUE, 180, TRUE, TRUE, 1),
  ('srv-bridal-trial', 'cat-bridal', 'Private Bridal Consultation & Trial', 'private-bridal-trial', 'A dedicated one-on-one session with our lead artist to design your colour palette, jewellery balance, and bridal hair silhouette ahead of your celebration.', '/images/hero-bridal.jpg', '["/images/service-bridal.jpg"]', 18000, TRUE, 90, TRUE, FALSE, 2),
  ('srv-keratin-silk', 'cat-hair', 'Keratin Silk Smoothing Ritual', 'keratin-silk-ritual', 'Formaldehyde-free amino smoothing infusion that restores mirror-like shine, tames tropical humidity frizz, and leaves hair weightlessly fluid.', '/images/service-hair.jpg', '["/images/gallery-hair-2.jpg"]', 24500, TRUE, 120, TRUE, TRUE, 3),
  ('srv-atelier-cut-blowdry', 'cat-hair', 'Atelier Haircut & Signature Blowout', 'atelier-cut-blowout', 'Tailored dry-and-wet precision cut paired with a nourishing mist ritual and sculpted Dubai-inspired volume blowout.', '/images/gallery-hair-2.jpg', '["/images/service-hair.jpg"]', 8500, TRUE, 75, TRUE, FALSE, 4),
  ('srv-brow-lash-architecture', 'cat-beauty', 'Brow Lamination & Keratin Lash Lift', 'brow-lamination-lash-lift', 'Lifted, feathered brow sculpting paired with a deep-conditioning lash lift and botanical tint for effortless everyday poise.', '/images/service-beauty.jpg', '["/images/gallery-cosmetics.jpg"]', 7500, TRUE, 60, TRUE, TRUE, 5),
  ('srv-hydra-luminance', 'cat-skin', 'Hydra-Luminance Glass Skin Facial', 'hydra-luminance-facial', 'Multi-step lymphatic sculptural massage, gentle enzymatic exfoliation, and hyaluronic oxygen infusion for calm, luminous clarity.', '/images/service-skin.jpg', '["/images/salon-interior.jpg"]', 14000, TRUE, 75, TRUE, TRUE, 6),
  ('srv-russian-gel-manicure', 'cat-nail', 'Russian Cuticle Care & Builder Gel', 'russian-gel-manicure', 'Meticulous e-file cuticle refinement with strengthening BIAB builder gel and sheer champagne-rose or classic French finish.', '/images/service-nails.jpg', '["/images/salon-interior.jpg"]', 6500, TRUE, 60, TRUE, TRUE, 7),
  ('srv-evening-glam', 'cat-makeup', 'Occasion & Evening Glam Artistry', 'occasion-evening-glam', 'Bespoke soft-glam or editorial evening makeup tailored for receptions, engagements, formal dinners, and studio portraits.', '/images/service-makeup.jpg', '["/images/gallery-cosmetics.jpg"]', 18000, TRUE, 75, TRUE, TRUE, 8)
ON CONFLICT (id) DO NOTHING;

INSERT INTO staff (id, name, role_title, bio, specialty, avatar_url, phone, is_active, sort_order) VALUES
  ('stf-priyanka', 'Priyanka Charles', 'Founder & Lead Bridal Artist', 'Specializing in timeless bridal dressing, luminous skin finishes, and tailored aesthetic consultations inspired by Dubai''s private beauty ateliers.', 'Bridal & Editorial Makeup', '/images/staff-lead.jpg', '077 625 8462', TRUE, 1),
  ('stf-hair-senior', 'Anjali Wickramasinghe', 'Senior Hair & Keratin Director', 'Expert in precision cuts, dimensional gloss treatments, and humidity-resilient silk smoothing rituals.', 'Hair Care & Smoothing', '/images/service-hair.jpg', '', TRUE, 2),
  ('stf-skin-nail', 'Dilini Perera', 'Aesthetician & Nail Specialist', 'Trained in gentle barrier-first facials, Russian manicure precision, and restorative brow and lash rituals.', 'Skin, Beauty & Nail Care', '/images/service-skin.jpg', '', TRUE, 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO staff_availability (id, staff_id, day_of_week, start_time, end_time, is_working)
SELECT
  'avl-' || s.id || '-' || d.day,
  s.id,
  d.day,
  '09:30',
  '19:30',
  (d.day <> 1)
FROM (VALUES ('stf-priyanka'), ('stf-hair-senior'), ('stf-skin-nail')) AS s(id)
CROSS JOIN (VALUES (0), (1), (2), (3), (4), (5), (6)) AS d(day)
ON CONFLICT (staff_id, day_of_week) DO NOTHING;

INSERT INTO salon_holidays (id, holiday_date, title, reason, is_full_day) VALUES
  ('hol-christmas-2026', '2026-12-25', 'Christmas Day', 'Studio closed for Christmas Day.', TRUE),
  ('hol-newyear-2027', '2027-01-01', 'New Year''s Day', 'Studio closed for New Year''s Day.', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO gallery_categories (id, name, slug, sort_order) VALUES
  ('gcat-bridal', 'Bridal', 'bridal', 1),
  ('gcat-hair', 'Hair Styling', 'hair-styling', 2),
  ('gcat-skin', 'Skin Care', 'skin-care', 3),
  ('gcat-nails', 'Nail Art', 'nail-art', 4),
  ('gcat-studio', 'Studio', 'studio', 5)
ON CONFLICT (id) DO NOTHING;

INSERT INTO site_settings (id, studio_name, address, city_country, phone, whatsapp_number, email, business_hours, booking_auto_confirm, slot_interval_minutes, instagram_url, facebook_url, tiktok_url, youtube_url, google_maps_embed_url)
VALUES (
  'main',
  'Charles & Grace Beauty Studio',
  'No. 77B, Manning Place, Wellawatte, Colombo 6',
  'Sri Lanka',
  '077 625 8462',
  '94776258462',
  'priyankacharles06@gmail.com',
  '[{"day":"Tuesday – Saturday","hours":"9:30 AM – 7:30 PM"},{"day":"Sunday","hours":"10:00 AM – 6:30 PM"},{"day":"Monday","hours":"Private Bridal Appointments Only"}]'::jsonb,
  TRUE,
  30,
  '',
  '',
  '',
  '',
  'https://www.google.com/maps?q=No.+77B,+Manning+Place,+Wellawatte,+Colombo+6,+Sri+Lanka&output=embed'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO gallery (id, category_id, title, caption, media_type, media_url, thumbnail_url, is_before_after, before_image_url, after_image_url, is_featured, sort_order) VALUES
  ('gal-1', 'gcat-bridal', 'Luminous Soft-Glam Bridal Finish', 'Skin-first radiance and soft champagne-bronze eye definition.', 'image', '/images/hero-bridal.jpg', '/images/hero-bridal.jpg', FALSE, '', '', TRUE, 1),
  ('gal-2', 'gcat-bridal', 'Bridal Transformation Showcase', 'Natural skin prep transformed into evening reception poise.', 'image', '/images/transformation-after.jpg', '/images/transformation-after.jpg', TRUE, '/images/transformation-before.jpg', '/images/transformation-after.jpg', TRUE, 2),
  ('gal-3', 'gcat-studio', 'Manning Place Sanctuary', 'Our tranquil styling lounge in Wellawatte, Colombo 6.', 'image', '/images/salon-interior.jpg', '/images/salon-interior.jpg', FALSE, '', '', TRUE, 3),
  ('gal-4', 'gcat-hair', 'Silk Blowout & Gloss Finish', 'Effortless movement crafted for Colombo humidity.', 'image', '/images/service-hair.jpg', '/images/service-hair.jpg', FALSE, '', '', TRUE, 4),
  ('gal-5', 'gcat-skin', 'Botanical Sculptural Facial', 'Gentle jade & lymphatic drainage ritual.', 'image', '/images/service-skin.jpg', '/images/service-skin.jpg', FALSE, '', '', FALSE, 5),
  ('gal-6', 'gcat-nails', 'Russian Cuticle & Sheer Overlay', 'Clean architectural nail shaping with builder gel.', 'image', '/images/service-nails.jpg', '/images/service-nails.jpg', FALSE, '', '', FALSE, 6)
ON CONFLICT (id) DO NOTHING;

INSERT INTO offers (id, title, slug, badge_label, description, image_url, original_price_lkr, offer_price_lkr, start_date, expiry_date, is_active, linked_service_id) VALUES
  ('off-bridal-suite', 'The Complete Bridal Suite', 'complete-bridal-suite', 'Bridal Package', 'Pre-bridal Hydra-Luminance facial, private hair & makeup trial, wedding-day bridal dressing, and Russian gel manicure. Placeholder rate — editable by owner.', '/images/service-bridal.jpg', 98000, 85000, '2026-01-01', '2027-06-30', TRUE, 'srv-signature-bridal'),
  ('off-manning-glow', 'Manning Place Glow Day', 'manning-place-glow-day', 'Seasonal Ritual', 'Signature Keratin Silk Smoothing paired with a Hydra-Luminance facial and Russian cuticle manicure for unhurried weekend renewal.', '/images/service-skin.jpg', 41000, 34000, '2026-01-01', '2027-06-30', TRUE, 'srv-hydra-luminance')
ON CONFLICT (id) DO NOTHING;

INSERT INTO homepage_content (
  id, hero_heading, hero_subheading, hero_image_url, hero_primary_cta, hero_secondary_cta,
  promo_banner_text, promo_banner_active, intro_heading, intro_body,
  about_heading, about_body, about_story, about_mission, about_vision,
  about_values, about_image_url, why_choose_items, bridal_showcase_heading, bridal_showcase_body
) VALUES (
  'main',
  'Beauty, Defined by Elegance.',
  'Bespoke bridal artistry, restorative hair rituals, and refined skin care inside a quiet Dubai-inspired sanctuary on Manning Place, Colombo 6.',
  '/images/hero-bridal.jpg',
  'Book an Appointment',
  'Explore Our Services',
  '2026–2027 Bridal Consultations Now Open • Private Appointments in Colombo 6',
  TRUE,
  'Craftsmanship Without Rush',
  'At Charles & Grace Beauty Studio, luxury is measured in calm attention, skin-respecting formulations, and finishes tailored to your natural features.',
  'An Intimate Sanctuary of Quiet Luxury',
  'Founded by Priyanka Charles at No. 77B, Manning Place, Wellawatte, our studio pairs the poised aesthetic of Dubai''s private beauty ateliers with genuine Sri Lankan warmth.',
  'Charles & Grace Beauty Studio was established with a clear conviction: a salon appointment should never feel hurried or crowded. Designed around serene ivory stone, deep burgundy drapery, and brushed champagne-gold mirrors, our studio welcomes a curated number of guests each day so every bride and patron receives undivided care.',
  'To deliver tailored bridal, hair, skin, and nail craftsmanship using vetted luxury formulations, hygienic clinical standards, and unhurried personal hospitality.',
  'To stand as Colombo''s most trusted private beauty atelier, where timeless elegance and modern technique meet.',
  '[{"title":"Bespoke Artistry","description":"Every complexion, hair texture, and celebration is approached individually—never a copy-paste template."},{"title":"Clinical Hygiene","description":"Hospital-grade sterilization for all nail, brow, and facial instruments between every single guest."},{"title":"Unhurried Calm","description":"Appointment pacing built around privacy, punctuality, and attentive one-on-one consultations."}]'::jsonb,
  '/images/salon-interior.jpg',
  '[{"title":"Private Bridal Suite","description":"Dedicated dressing sanctuary for brides and their closest family on Manning Place."},{"title":"Dubai-Inspired Standards","description":"Refined architectural ambiance, curated international cosmetics, and calm acoustic privacy."},{"title":"Real-Time Appointment Precision","description":"Reserved one-on-one specialist slots in Sri Lanka time with zero double-booking."},{"title":"Transparent Editable Care","description":"Clear service durations, genuine verified client reflections, and tailored aftercare guidance."}]'::jsonb,
  'Timeless Bridal Artistry',
  'Luminous skin preparation, climate-resilient finishes, and effortless hair architecture crafted for Colombo weddings, receptions, and destination celebrations.'
) ON CONFLICT (id) DO NOTHING;
