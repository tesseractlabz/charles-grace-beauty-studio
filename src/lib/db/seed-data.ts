import type {
  GalleryCategory,
  GalleryItem,
  HomepageContent,
  Offer,
  SalonHoliday,
  Service,
  ServiceCategory,
  SiteSettings,
  StaffAvailability,
  StaffMember,
} from "@/lib/types";

export const SEED_CATEGORIES: ServiceCategory[] = [
  {
    id: "cat-bridal",
    name: "Bridal Makeup",
    slug: "bridal-makeup",
    description:
      "Bespoke Kandyan, Western, and modern editorial bridal dressing with private trials and luxury skin preparation.",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "cat-hair",
    name: "Hair Care",
    slug: "hair-care",
    description:
      "Precision tailoring cuts, dimensional gloss colouring, keratin silk smoothing, and restorative scalp rituals.",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "cat-beauty",
    name: "Beauty Care",
    slug: "beauty-care",
    description:
      "Sculpted brow architecture, keratin lash lifts, precision threading, and gentle botanical waxing rituals.",
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "cat-skin",
    name: "Skin Care",
    slug: "skin-care",
    description:
      "Hydra-luminance facials, bespoke barrier repair, gentle resurfacing peels, and pre-bridal radiance programmes.",
    sortOrder: 4,
    isActive: true,
  },
  {
    id: "cat-nail",
    name: "Nail Care",
    slug: "nail-care",
    description:
      "Russian-technique cuticle refinement, BIAB builder gel overlays, luxury spa pedicures, and delicate bridal nail art.",
    sortOrder: 5,
    isActive: true,
  },
  {
    id: "cat-makeup",
    name: "Makeup Artist",
    slug: "makeup-artist",
    description:
      "Red-carpet evening glam, homecoming styling, graduation portraits, and editorial campaign makeup artistry.",
    sortOrder: 6,
    isActive: true,
  },
];

export const SEED_SERVICES: Omit<Service, "createdAt" | "updatedAt">[] = [
  {
    id: "srv-signature-bridal",
    categoryId: "cat-bridal",
    title: "Signature Bridal Dressing & HD Makeup",
    slug: "signature-bridal-dressing",
    description:
      "Complete wedding-day luxury bridal artistry including skin barrier preparation, luminous HD complexion finish, custom lash placement, and saree or veil draping. Editable placeholder studio rate.",
    mainImage: "/images/service-bridal.jpg",
    additionalImages: ["/images/hero-bridal.jpg", "/images/service-makeup.jpg"],
    priceLkr: 65000,
    isPlaceholderPrice: true,
    durationMinutes: 180,
    isAvailable: true,
    isFeatured: true,
    sortOrder: 1,
  },
  {
    id: "srv-bridal-trial",
    categoryId: "cat-bridal",
    title: "Private Bridal Consultation & Trial",
    slug: "private-bridal-trial",
    description:
      "A dedicated one-on-one session with our lead artist to design your colour palette, jewellery balance, and bridal hair silhouette ahead of your celebration.",
    mainImage: "/images/hero-bridal.jpg",
    additionalImages: ["/images/service-bridal.jpg"],
    priceLkr: 18000,
    isPlaceholderPrice: true,
    durationMinutes: 90,
    isAvailable: true,
    isFeatured: false,
    sortOrder: 2,
  },
  {
    id: "srv-keratin-silk",
    categoryId: "cat-hair",
    title: "Keratin Silk Smoothing Ritual",
    slug: "keratin-silk-ritual",
    description:
      "Formaldehyde-free amino smoothing infusion that restores mirror-like shine, tames tropical humidity frizz, and leaves hair weightlessly fluid.",
    mainImage: "/images/service-hair.jpg",
    additionalImages: ["/images/gallery-hair-2.jpg"],
    priceLkr: 24500,
    isPlaceholderPrice: true,
    durationMinutes: 120,
    isAvailable: true,
    isFeatured: true,
    sortOrder: 3,
  },
  {
    id: "srv-atelier-cut-blowdry",
    categoryId: "cat-hair",
    title: "Atelier Haircut & Signature Blowout",
    slug: "atelier-cut-blowout",
    description:
      "Tailored dry-and-wet precision cut paired with a nourishing mist ritual and sculpted Dubai-inspired volume blowout.",
    mainImage: "/images/gallery-hair-2.jpg",
    additionalImages: ["/images/service-hair.jpg"],
    priceLkr: 8500,
    isPlaceholderPrice: true,
    durationMinutes: 75,
    isAvailable: true,
    isFeatured: false,
    sortOrder: 4,
  },
  {
    id: "srv-brow-lash-architecture",
    categoryId: "cat-beauty",
    title: "Brow Lamination & Keratin Lash Lift",
    slug: "brow-lamination-lash-lift",
    description:
      "Lifted, feathered brow sculpting paired with a deep-conditioning lash lift and botanical tint for effortless everyday poise.",
    mainImage: "/images/service-beauty.jpg",
    additionalImages: ["/images/gallery-cosmetics.jpg"],
    priceLkr: 7500,
    isPlaceholderPrice: true,
    durationMinutes: 60,
    isAvailable: true,
    isFeatured: true,
    sortOrder: 5,
  },
  {
    id: "srv-hydra-luminance",
    categoryId: "cat-skin",
    title: "Hydra-Luminance Glass Skin Facial",
    slug: "hydra-luminance-facial",
    description:
      "Multi-step lymphatic sculptural massage, gentle enzymatic exfoliation, and hyaluronic oxygen infusion for calm, luminous clarity.",
    mainImage: "/images/service-skin.jpg",
    additionalImages: ["/images/salon-interior.jpg"],
    priceLkr: 14000,
    isPlaceholderPrice: true,
    durationMinutes: 75,
    isAvailable: true,
    isFeatured: true,
    sortOrder: 6,
  },
  {
    id: "srv-russian-gel-manicure",
    categoryId: "cat-nail",
    title: "Russian Cuticle Care & Builder Gel",
    slug: "russian-gel-manicure",
    description:
      "Meticulous e-file cuticle refinement with strengthening BIAB builder gel and sheer champagne-rose or classic French finish.",
    mainImage: "/images/service-nails.jpg",
    additionalImages: ["/images/salon-interior.jpg"],
    priceLkr: 6500,
    isPlaceholderPrice: true,
    durationMinutes: 60,
    isAvailable: true,
    isFeatured: true,
    sortOrder: 7,
  },
  {
    id: "srv-evening-glam",
    categoryId: "cat-makeup",
    title: "Occasion & Evening Glam Artistry",
    slug: "occasion-evening-glam",
    description:
      "Bespoke soft-glam or editorial evening makeup tailored for receptions, engagements, formal dinners, and studio portraits.",
    mainImage: "/images/service-makeup.jpg",
    additionalImages: ["/images/gallery-cosmetics.jpg"],
    priceLkr: 18000,
    isPlaceholderPrice: true,
    durationMinutes: 75,
    isAvailable: true,
    isFeatured: true,
    sortOrder: 8,
  },
];

export const SEED_STAFF: StaffMember[] = [
  {
    id: "stf-priyanka",
    name: "Priyanka Charles",
    roleTitle: "Founder & Lead Bridal Artist",
    bio: "Specializing in timeless bridal dressing, luminous skin finishes, and tailored aesthetic consultations inspired by Dubai's private beauty ateliers.",
    specialty: "Bridal & Editorial Makeup",
    avatarUrl: "/images/staff-lead.jpg",
    phone: "077 625 8462",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "stf-hair-senior",
    name: "Anjali Wickramasinghe",
    roleTitle: "Senior Hair & Keratin Director",
    bio: "Expert in precision cuts, dimensional gloss treatments, and humidity-resilient silk smoothing rituals.",
    specialty: "Hair Care & Smoothing",
    avatarUrl: "/images/service-hair.jpg",
    phone: "",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "stf-skin-nail",
    name: "Dilini Perera",
    roleTitle: "Aesthetician & Nail Specialist",
    bio: "Trained in gentle barrier-first facials, Russian manicure precision, and restorative brow and lash rituals.",
    specialty: "Skin, Beauty & Nail Care",
    avatarUrl: "/images/service-skin.jpg",
    phone: "",
    isActive: true,
    sortOrder: 3,
  },
];

export const SEED_AVAILABILITY: StaffAvailability[] = [
  // Tue(2) .. Sun(0) 09:30 - 19:30; Mon(1) off / bridal by special arrangement
  ...["stf-priyanka", "stf-hair-senior", "stf-skin-nail"].flatMap((staffId) =>
    [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
      id: `avl-${staffId}-${dayOfWeek}`,
      staffId,
      dayOfWeek,
      startTime: "09:30",
      endTime: "19:30",
      isWorking: dayOfWeek !== 1, // Monday closed for regular bookings
    }))
  ),
];

export const SEED_HOLIDAYS: SalonHoliday[] = [
  {
    id: "hol-christmas-2026",
    holidayDate: "2026-12-25",
    title: "Christmas Day",
    reason: "Studio closed for Christmas Day.",
    isFullDay: true,
  },
  {
    id: "hol-newyear-2027",
    holidayDate: "2027-01-01",
    title: "New Year's Day",
    reason: "Studio closed for New Year's Day.",
    isFullDay: true,
  },
];

export const SEED_GALLERY_CATEGORIES: GalleryCategory[] = [
  { id: "gcat-bridal", name: "Bridal", slug: "bridal", sortOrder: 1 },
  { id: "gcat-hair", name: "Hair Styling", slug: "hair-styling", sortOrder: 2 },
  { id: "gcat-skin", name: "Skin Care", slug: "skin-care", sortOrder: 3 },
  { id: "gcat-nails", name: "Nail Art", slug: "nail-art", sortOrder: 4 },
  { id: "gcat-studio", name: "Studio", slug: "studio", sortOrder: 5 },
];

export const SEED_GALLERY: Omit<GalleryItem, "createdAt">[] = [
  {
    id: "gal-1",
    categoryId: "gcat-bridal",
    title: "Luminous Soft-Glam Bridal Finish",
    caption: "Skin-first radiance and soft champagne-bronze eye definition.",
    mediaType: "image",
    mediaUrl: "/images/hero-bridal.jpg",
    thumbnailUrl: "/images/hero-bridal.jpg",
    isBeforeAfter: false,
    beforeImageUrl: "",
    afterImageUrl: "",
    isFeatured: true,
    sortOrder: 1,
  },
  {
    id: "gal-2",
    categoryId: "gcat-bridal",
    title: "Bridal Transformation Showcase",
    caption: "Natural skin prep transformed into evening reception poise.",
    mediaType: "image",
    mediaUrl: "/images/transformation-after.jpg",
    thumbnailUrl: "/images/transformation-after.jpg",
    isBeforeAfter: true,
    beforeImageUrl: "/images/transformation-before.jpg",
    afterImageUrl: "/images/transformation-after.jpg",
    isFeatured: true,
    sortOrder: 2,
  },
  {
    id: "gal-3",
    categoryId: "gcat-studio",
    title: "Manning Place Sanctuary",
    caption: "Our tranquil styling lounge in Wellawatte, Colombo 6.",
    mediaType: "image",
    mediaUrl: "/images/salon-interior.jpg",
    thumbnailUrl: "/images/salon-interior.jpg",
    isBeforeAfter: false,
    beforeImageUrl: "",
    afterImageUrl: "",
    isFeatured: true,
    sortOrder: 3,
  },
  {
    id: "gal-4",
    categoryId: "gcat-hair",
    title: "Silk Blowout & Gloss Finish",
    caption: "Effortless movement crafted for Colombo humidity.",
    mediaType: "image",
    mediaUrl: "/images/service-hair.jpg",
    thumbnailUrl: "/images/service-hair.jpg",
    isBeforeAfter: false,
    beforeImageUrl: "",
    afterImageUrl: "",
    isFeatured: true,
    sortOrder: 4,
  },
  {
    id: "gal-5",
    categoryId: "gcat-skin",
    title: "Botanical Sculptural Facial",
    caption: "Gentle jade & lymphatic drainage ritual.",
    mediaType: "image",
    mediaUrl: "/images/service-skin.jpg",
    thumbnailUrl: "/images/service-skin.jpg",
    isBeforeAfter: false,
    beforeImageUrl: "",
    afterImageUrl: "",
    isFeatured: false,
    sortOrder: 5,
  },
  {
    id: "gal-6",
    categoryId: "gcat-nails",
    title: "Russian Cuticle & Sheer Overlay",
    caption: "Clean architectural nail shaping with builder gel.",
    mediaType: "image",
    mediaUrl: "/images/service-nails.jpg",
    thumbnailUrl: "/images/service-nails.jpg",
    isBeforeAfter: false,
    beforeImageUrl: "",
    afterImageUrl: "",
    isFeatured: false,
    sortOrder: 6,
  },
];

export const SEED_OFFERS: Omit<Offer, "createdAt">[] = [
  {
    id: "off-bridal-suite",
    title: "The Complete Bridal Suite",
    slug: "complete-bridal-suite",
    badgeLabel: "Bridal Package",
    description:
      "Pre-bridal Hydra-Luminance facial, private hair & makeup trial, wedding-day bridal dressing, and Russian gel manicure. Placeholder rate — editable by owner.",
    imageUrl: "/images/service-bridal.jpg",
    originalPriceLkr: 98000,
    offerPriceLkr: 85000,
    startDate: "2026-01-01",
    expiryDate: "2027-06-30",
    isActive: true,
    linkedServiceId: "srv-signature-bridal",
  },
  {
    id: "off-manning-glow",
    title: "Manning Place Glow Day",
    slug: "manning-place-glow-day",
    badgeLabel: "Seasonal Ritual",
    description:
      "Signature Keratin Silk Smoothing paired with a Hydra-Luminance facial and Russian cuticle manicure for unhurried weekend renewal.",
    imageUrl: "/images/service-skin.jpg",
    originalPriceLkr: 41000,
    offerPriceLkr: 34000,
    startDate: "2026-01-01",
    expiryDate: "2027-06-30",
    isActive: true,
    linkedServiceId: "srv-hydra-luminance",
  },
];

export const SEED_HOMEPAGE: HomepageContent = {
  id: "main",
  heroHeading: "Beauty, Defined by Elegance.",
  heroSubheading:
    "Bespoke bridal artistry, restorative hair rituals, and refined skin care inside a quiet Dubai-inspired sanctuary on Manning Place, Colombo 6.",
  heroImageUrl: "/images/hero-flipped-dressed.jpg",
  heroPrimaryCta: "Book an Appointment",
  heroSecondaryCta: "Explore Our Services",
  promoBannerText:
    "2026–2027 Bridal Consultations Now Open • Private Appointments in Colombo 6",
  promoBannerActive: true,
  introHeading: "Craftsmanship Without Rush",
  introBody:
    "At Charles & Grace Beauty Studio, luxury is measured in calm attention, skin-respecting formulations, and finishes tailored to your natural features.",
  aboutHeading: "An Intimate Sanctuary of Quiet Luxury",
  aboutBody:
    "Founded by Priyanka Charles at No. 77B, Manning Place, Wellawatte, our studio pairs the poised aesthetic of Dubai's private beauty ateliers with genuine Sri Lankan warmth.",
  aboutStory:
    "Charles & Grace Beauty Studio was established with a clear conviction: a salon appointment should never feel hurried or crowded. Designed around serene ivory stone, deep burgundy drapery, and brushed champagne-gold mirrors, our studio welcomes a curated number of guests each day so every bride and patron receives undivided care.",
  aboutMission:
    "To deliver tailored bridal, hair, skin, and nail craftsmanship using vetted luxury formulations, hygienic clinical standards, and unhurried personal hospitality.",
  aboutVision:
    "To stand as Colombo's most trusted private beauty atelier, where timeless elegance and modern technique meet.",
  aboutValues: [
    {
      title: "Bespoke Artistry",
      description:
        "Every complexion, hair texture, and celebration is approached individually—never a copy-paste template.",
    },
    {
      title: "Clinical Hygiene",
      description:
        "Hospital-grade sterilization for all nail, brow, and facial instruments between every single guest.",
    },
    {
      title: "Unhurried Calm",
      description:
        "Appointment pacing built around privacy, punctuality, and attentive one-on-one consultations.",
    },
  ],
  aboutImageUrl: "/images/salon-interior.jpg",
  whyChooseItems: [
    {
      title: "Private Bridal Suite",
      description:
        "Dedicated dressing sanctuary for brides and their closest family on Manning Place.",
    },
    {
      title: "Dubai-Inspired Standards",
      description:
        "Refined architectural ambiance, curated international cosmetics, and calm acoustic privacy.",
    },
    {
      title: "Real-Time Appointment Precision",
      description:
        "Reserved one-on-one specialist slots in Sri Lanka time with zero double-booking.",
    },
    {
      title: "Transparent Editable Care",
      description:
        "Clear service durations, genuine verified client reflections, and tailored aftercare guidance.",
    },
  ],
  bridalShowcaseHeading: "Timeless Bridal Artistry",
  bridalShowcaseBody:
    "Luminous skin preparation, climate-resilient finishes, and effortless hair architecture crafted for Colombo weddings, receptions, and destination celebrations.",
  updatedAt: new Date().toISOString(),
};

export const SEED_SETTINGS: SiteSettings = {
  id: "main",
  studioName: "Charles & Grace Beauty Studio",
  address: "No. 77B, Manning Place, Wellawatte, Colombo 6",
  cityCountry: "Sri Lanka",
  phone: "077 625 8462",
  whatsappNumber: "94776258462",
  email: "priyankacharles06@gmail.com",
  businessHours: [
    { day: "Tuesday – Saturday", hours: "9:30 AM – 7:30 PM" },
    { day: "Sunday", hours: "10:00 AM – 6:30 PM" },
    { day: "Monday", hours: "Private Bridal Appointments Only" },
  ],
  bookingAutoConfirm: true,
  slotIntervalMinutes: 30,
  // Intentionally blank until owner enters verified studio URLs in Dashboard Settings
  instagramUrl: "",
  facebookUrl: "",
  tiktokUrl: "",
  youtubeUrl: "",
  googleMapsEmbedUrl:
    "https://www.google.com/maps?q=No.+77B,+Manning+Place,+Wellawatte,+Colombo+6,+Sri+Lanka&output=embed",
  updatedAt: new Date().toISOString(),
};
