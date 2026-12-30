import type { Language } from "@/types/database";

export interface Dictionary {
  brandTagline: string;
  nav: {
    explore: string;
    projects: string;
    explorer3d: string;
    towers: string;
    flats: string;
    virtualTour: string;
    emiCalculator: string;
    amenities: string;
    pricing: string;
    compare: string;
    about: string;
    contact: string;
    siteVisit: string;
    login: string;
    dashboard: string;
    bookNow: string;
    admin: string;
    builder: string;
    sales: string;
  };
  hero: {
    badge: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    searchPlaceholder: string;
    allCities: string;
    allBhk: string;
    anyBudget: string;
    searchButton: string;
  };
  sections: {
    featuredProjects: string;
    featuredProjectsSub: string;
    interactive3dTitle: string;
    interactive3dSub: string;
    exploreByBhk: string;
    collections: string;
    locations: string;
    amenitiesTitle: string;
    whySkyline: string;
    howItWorks: string;
    virtualTours: string;
    testimonials: string;
    faq: string;
    newsletterTitle: string;
    newsletterSub: string;
  };
  status: {
    available: string;
    booked: string;
    sold: string;
    reserved: string;
  };
  explorer3d: {
    title: string;
    fullBuilding: string;
    explodedView: string;
    floorCutaway: string;
    apartmentView: string;
    floorNavigation: string;
    availabilityMode: string;
    resetCamera: string;
    fullscreen: string;
    fallback2d: string;
    view3d: string;
    selectFloor: string;
    selectFlat: string;
    bookUnit: string;
    viewDetails: string;
    uploadGlb: string;
  };
  common: {
    startingFrom: string;
    possession: string;
    reraVerified: string;
    viewAll: string;
    scheduleVisit: string;
    whatsappEnquiry: string;
    addToCompare: string;
    saveWishlist: string;
    sqFt: string;
    carpetArea: string;
    builtUpArea: string;
    balconyArea: string;
    perMonth: string;
    subscribe: string;
  };
  pages: {
    exploreEyebrow: string;
    exploreTitle: string;
    exploreSubtitle: string;
    flatsEyebrow: string;
    flatsTitle: string;
    flatsSubtitle: string;
    bookingEyebrow: string;
    bookingTitle: string;
    bookingSubtitle: string;
    floorPlanEyebrow: string;
    floorPlanTitle: string;
    floorPlanSubtitle: string;
    emiEyebrow: string;
    emiTitle: string;
    emiSubtitle: string;
    siteVisitEyebrow: string;
    siteVisitTitle: string;
    siteVisitSubtitle: string;
    compareEyebrow: string;
    compareTitle: string;
    compareSubtitle: string;
    dashboardEyebrow: string;
    dashboardTitle: string;
    dashboardSubtitle: string;
    builderEyebrow: string;
    builderTitle: string;
    builderSubtitle: string;
    salesEyebrow: string;
    salesTitle: string;
    salesSubtitle: string;
    adminEyebrow: string;
    adminTitle: string;
    pricingEyebrow: string;
    pricingTitle: string;
    pricingSubtitle: string;
    downloadPdf: string;
    shareWhatsApp: string;
    copyLink: string;
    linkCopied: string;
  };
  footer: {
    platformHeading: string;
    residencesHeading: string;
    companyHeading: string;
    conciergeHeading: string;
    description: string;
    rights: string;
  };
}

export const LANGUAGE_LABELS: Record<Language, { name: string; native: string }> = {
  en: { name: "English", native: "EN" },
  gu: { name: "Gujarati", native: "ગુજરાતી" },
  hi: { name: "Hindi", native: "हिन्दी" },
};

export const DICTIONARIES: Record<Language, Dictionary> = {
  en: {
    brandTagline: "Discover. Visualize. Select. Book.",
    nav: {
      explore: "Explore",
      projects: "Projects",
      explorer3d: "3D Explorer",
      towers: "Towers",
      flats: "Flats",
      virtualTour: "Virtual Tour",
      emiCalculator: "EMI Calculator",
      amenities: "Amenities",
      pricing: "Pricing",
      compare: "Compare",
      about: "About",
      contact: "Contact",
      siteVisit: "Site Visit",
      login: "Sign In",
      dashboard: "Dashboard",
      bookNow: "Book Residence",
      admin: "Admin",
      builder: "Builder",
      sales: "Sales",
    },
    hero: {
      badge: "India's Premier 3D Real Estate Platform",
      headline: "Discover Your Dream Home in 3D.",
      subtitle: "Explore. Visualize. Select. Book.",
      primaryCta: "EXPLORE 3D PROJECTS",
      secondaryCta: "FIND YOUR DREAM HOME",
      searchPlaceholder: "Search project, locality, city or RERA ID...",
      allCities: "All Cities",
      allBhk: "All BHK",
      anyBudget: "Any Budget",
      searchButton: "Search Properties",
    },
    sections: {
      featuredProjects: "Signature Developments",
      featuredProjectsSub: "Architectural landmarks across Ahmedabad, Mumbai, Gandhinagar & Bengaluru.",
      interactive3dTitle: "Experience Towers in Real-Time 3D",
      interactive3dSub: "Rotate 360°, explode floors vertically, inspect availability live, and reserve your exact flat.",
      exploreByBhk: "Explore by Configuration",
      collections: "Curated Property Collections",
      locations: "Prime Indian Corridors",
      amenitiesTitle: "Resort-Caliber Amenities",
      whySkyline: "Why Discerning Buyers Choose SKYLINE",
      howItWorks: "Seamless 4-Stage Booking Journey",
      virtualTours: "Immersive Virtual Property Tours",
      testimonials: "Homeowner Perspectives",
      faq: "Frequently Asked Questions",
      newsletterTitle: "Receive Private Launch Previews",
      newsletterSub: "Early access to pre-launch pricing, floor releases, and private 3D walkthrough invites.",
    },
    status: {
      available: "Available",
      booked: "Booked",
      sold: "Sold",
      reserved: "Reserved",
    },
    explorer3d: {
      title: "Interactive 3D Building Explorer",
      fullBuilding: "Full Building",
      explodedView: "Exploded View",
      floorCutaway: "Floor Cutaway",
      apartmentView: "Apartment View",
      floorNavigation: "Floor Nav",
      availabilityMode: "Availability",
      resetCamera: "Reset Camera",
      fullscreen: "Fullscreen",
      fallback2d: "2D Fallback",
      view3d: "3D View",
      selectFloor: "Select Floor",
      selectFlat: "Select Apartment",
      bookUnit: "Reserve This Unit",
      viewDetails: "Full Unit Dossier",
      uploadGlb: "Load Custom GLB",
    },
    common: {
      startingFrom: "Starting from",
      possession: "Possession",
      reraVerified: "RERA Registered",
      viewAll: "View All",
      scheduleVisit: "Schedule Site Visit",
      whatsappEnquiry: "WhatsApp Enquiry",
      addToCompare: "Compare",
      saveWishlist: "Save",
      sqFt: "sq.ft",
      carpetArea: "Carpet Area",
      builtUpArea: "Built-Up Area",
      balconyArea: "Balcony",
      perMonth: "/mo",
      subscribe: "Subscribe",
    },
    pages: {
      exploreEyebrow: "Global Search & Interactive Map",
      exploreTitle: "Explore Properties",
      exploreSubtitle: "Filter across cities, BHK configurations, INR budgets, and availability — click pins on the live OpenStreetMap view or launch straight into 3D.",
      flatsEyebrow: "Step 4 · Apartment Inventory",
      flatsTitle: "Flat Selection",
      flatsSubtitle: "Filter every apartment across 1–4 BHK, price, floor elevation, carpet area, Vastu direction, and live status.",
      bookingEyebrow: "Complete 14-Step Booking Engine",
      bookingTitle: "Reserve Your Residence",
      bookingSubtitle: "Lock your chosen apartment atomically with concurrency protection, choose a milestone payment plan, and proceed to verified Razorpay checkout.",
      floorPlanEyebrow: "Architectural Blueprints",
      floorPlanTitle: "2D Floor Plan Viewer",
      floorPlanSubtitle: "Inspect distinct measured CAD layouts for 1, 2, 3 & 4 BHK suites — carpet area, built-up area, sky deck overhangs, and dynamic Vastu orientation.",
      emiEyebrow: "Financial Planning",
      emiTitle: "Home Loan & EMI Calculator",
      emiSubtitle: "Model down payments, RBI-linked floating rates, processing fees, and complete multi-decade amortization schedules in INR.",
      siteVisitEyebrow: "Private Viewing",
      siteVisitTitle: "Schedule a Site Visit",
      siteVisitSubtitle: "Tour our experience galleries and sample sky suites with a dedicated SKYLINE advisor. Slots are conflict-checked to avoid overlapping bookings.",
      compareEyebrow: "Side-by-Side Evaluation",
      compareTitle: "Property Comparison Matrix",
      compareSubtitle: "Compare up to 4 selected apartments across carpet area, ₹/sq.ft value, floor elevation, Vastu orientation, parking, and token requirements.",
      dashboardEyebrow: "Customer Workspace",
      dashboardTitle: "My SKYLINE Dashboard",
      dashboardSubtitle: "Track reservations, download receipts and allotment documents, manage saved residences, upcoming site visits, and concierge tickets.",
      builderEyebrow: "Builder Workspace · Role-Scoped Ownership",
      builderTitle: "Builder Portfolio Dashboard",
      builderSubtitle: "Manage your owned developments, construction progress, unit pricing, media gallery, and GLB 3D architectural model uploads.",
      salesEyebrow: "Sales CRM · Lead & Conversion Console",
      salesTitle: "Sales Team Dashboard",
      salesSubtitle: "Add and track enquiries, assign leads to regional advisors, manage follow-ups, and measure monthly conversion.",
      adminEyebrow: "Enterprise Console",
      adminTitle: "Admin Control Center",
      pricingEyebrow: "Transparent INR Pricing",
      pricingTitle: "Pricing & Payment Plans",
      pricingSubtitle: "Review structured milestone payment schedules, compare project price bands, and estimate Indian GST, stamp duty, and registration upfront.",
      downloadPdf: "Download PDF",
      shareWhatsApp: "Share on WhatsApp",
      copyLink: "Copy Share Link",
      linkCopied: "Share link copied!",
    },
    footer: {
      platformHeading: "3D Platform",
      residencesHeading: "Residences",
      companyHeading: "Company",
      conciergeHeading: "Concierge Desk",
      description: "India's luxury 3D real estate marketplace combining real-time interactive tower visualization, RERA transparency, and atomic online apartment booking in INR.",
      rights: "All rights reserved.",
    },
  },
  gu: {
    brandTagline: "શોધો. નિહાળો. પસંદ કરો. બુક કરો.",
    nav: {
      explore: "એક્સપ્લોર",
      projects: "પ્રોજેક્ટ્સ",
      explorer3d: "3D એક્સપ્લોરર",
      towers: "ટાવર્સ",
      flats: "ફ્લેટ્સ",
      virtualTour: "વર્ચ્યુઅલ ટૂર",
      emiCalculator: "EMI કેલ્ક્યુલેટર",
      amenities: "સુવિધાઓ",
      pricing: "કિંમત",
      compare: "સરખામણી",
      about: "અમારા વિશે",
      contact: "સંપર્ક",
      siteVisit: "સાઇટ વિઝિટ",
      login: "લોગિન",
      dashboard: "ડેશબોર્ડ",
      bookNow: "ફ્લેટ બુક કરો",
      admin: "એડમિન",
      builder: "બિલ્ડર",
      sales: "સેલ્સ",
    },
    hero: {
      badge: "ભારતનું પ્રીમિયમ 3D રિયલ એસ્ટેટ પ્લેટફોર્મ",
      headline: "3D માં તમારા સપનાનું ઘર શોધો.",
      subtitle: "શોધો. નિહાળો. પસંદ કરો. બુક કરો.",
      primaryCta: "3D પ્રોજેક્ટ્સ જુઓ",
      secondaryCta: "તમારું ઘર શોધો",
      searchPlaceholder: "પ્રોજેક્ટ, વિસ્તાર, શહેર અથવા RERA ID શોધો...",
      allCities: "બધા શહેરો",
      allBhk: "બધા BHK",
      anyBudget: "કોઈપણ બજેટ",
      searchButton: "પ્રોપર્ટી શોધો",
    },
    sections: {
      featuredProjects: "સિગ્નેચર પ્રોજેક્ટ્સ",
      featuredProjectsSub: "અમદાવાદ, મુંબઈ, ગાંધીનગર અને બેંગલુરુમાં આર્કિટેક્ચરલ લેન્ડમાર્ક્સ.",
      interactive3dTitle: "રિયલ-ટાઇમ 3D માં ટાવર્સનો અનુભવ કરો",
      interactive3dSub: "360° ફેરવો, ફ્લોર અલગ જુઓ, ઉપલબ્ધતા તપાસો અને તમારો ફ્લેટ બુક કરો.",
      exploreByBhk: "BHK મુજબ ઘર શોધો",
      collections: "પ્રીમિયમ પ્રોપર્ટી કલેક્શન",
      locations: "મુખ્ય ભારતીય લોકેશન્સ",
      amenitiesTitle: "વર્લ્ડ-ક્લાસ સુવિધાઓ",
      whySkyline: "શા માટે SKYLINE પસંદ કરવું",
      howItWorks: "સરળ 4-તબક્કાની બુકિંગ પ્રક્રિયા",
      virtualTours: "વર્ચ્યુઅલ પ્રોપર્ટી ટૂર",
      testimonials: "ગ્રાહકોના અનુભવો",
      faq: "વારંવાર પૂછાતા પ્રશ્નો",
      newsletterTitle: "નવા લોન્ચની માહિતી મેળવો",
      newsletterSub: "પ્રી-લોન્ચ કિંમત અને ખાનગી 3D વોકથ્રુ માટે સબ્સ્ક્રાઇબ કરો.",
    },
    status: {
      available: "ઉપલબ્ધ",
      booked: "બુક થયેલ",
      sold: "વેચાઈ ગયેલ",
      reserved: "અનામત",
    },
    explorer3d: {
      title: "ઇન્ટરેક્ટિવ 3D બિલ્ડિંગ એક્સપ્લોરર",
      fullBuilding: "સંપૂર્ણ બિલ્ડિંગ",
      explodedView: "એક્સપ્લોડેડ વ્યૂ",
      floorCutaway: "ફ્લોર કટઅવે",
      apartmentView: "એપાર્ટમેન્ટ વ્યૂ",
      floorNavigation: "ફ્લોર નેવિગેશન",
      availabilityMode: "ઉપલબ્ધતા",
      resetCamera: "કેમેરા રીસેટ",
      fullscreen: "ફુલસ્ક્રીન",
      fallback2d: "2D વ્યૂ",
      view3d: "3D વ્યૂ",
      selectFloor: "ફ્લોર પસંદ કરો",
      selectFlat: "ફ્લેટ પસંદ કરો",
      bookUnit: "આ ફ્લેટ રિઝર્વ કરો",
      viewDetails: "સંપૂર્ણ વિગત",
      uploadGlb: "GLB મોડેલ લોડ કરો",
    },
    common: {
      startingFrom: "શરૂઆતની કિંમત",
      possession: "પઝેશન",
      reraVerified: "RERA રજિસ્ટર્ડ",
      viewAll: "બધા જુઓ",
      scheduleVisit: "સાઇટ વિઝિટ બુક કરો",
      whatsappEnquiry: "WhatsApp પૂછપરછ",
      addToCompare: "સરખાવો",
      saveWishlist: "સેવ",
      sqFt: "ચો.ફૂટ",
      carpetArea: "કાર્પેટ એરિયા",
      builtUpArea: "બિલ્ટ-અપ એરિયા",
      balconyArea: "બાલ્કની",
      perMonth: "/મહિનો",
      subscribe: "સબ્સ્ક્રાઇબ",
    },
    pages: {
      exploreEyebrow: "ગ્લોબલ સર્ચ અને લાઈવ મેપ",
      exploreTitle: "પ્રોપર્ટીઝ એક્સપ્લોર કરો",
      exploreSubtitle: "શહેર, BHK, INR બજેટ અને ઉપલબ્ધતા મુજબ શોધો — લાઈવ મેપ પર પિન ક્લિક કરો અથવા સીધા 3D માં જુઓ.",
      flatsEyebrow: "પગલું 4 · એપાર્ટમેન્ટ ઇન્વેન્ટરી",
      flatsTitle: "ફ્લેટ પસંદગી",
      flatsSubtitle: "1–4 BHK, કિંમત, ફ્લોર, કાર્પેટ એરિયા, વાસ્તુ દિશા અને લાઈવ સ્ટેટસ મુજબ ફ્લેટ્સ ફિલ્ટર કરો.",
      bookingEyebrow: "સંપૂર્ણ 14-તબક્કાનું બુકિંગ એન્જિન",
      bookingTitle: "તમારું ઘર રિઝર્વ કરો",
      bookingSubtitle: "ડબલ-બુકિંગ પ્રોટેક્શન સાથે ફ્લેટ લોક કરો, પેમેન્ટ પ્લાન પસંદ કરો અને Razorpay થી સુરક્ષિત પેમેન્ટ કરો.",
      floorPlanEyebrow: "આર્કિટેક્ચરલ બ્લુપ્રિન્ટ્સ",
      floorPlanTitle: "2D ફ્લોર પ્લાન વ્યૂઅર",
      floorPlanSubtitle: "1, 2, 3 અને 4 BHK માટે અલગ CAD લેઆઉટ, કાર્પેટ એરિયા, બાલ્કની અને વાસ્તુ દિશા તપાસો.",
      emiEyebrow: "ફાઇનાન્શિયલ પ્લાનિંગ",
      emiTitle: "હોમ લોન અને EMI કેલ્ક્યુલેટર",
      emiSubtitle: "ડાઉન પેમેન્ટ, વ્યાજ દર, પ્રોસેસિંગ ફી અને વાર્ષિક ચુકવણી શેડ્યૂલ INR માં ગણો.",
      siteVisitEyebrow: "પ્રાઇવેટ વ્યૂઇંગ",
      siteVisitTitle: "સાઇટ વિઝિટ શેડ્યૂલ કરો",
      siteVisitSubtitle: "અમારા એડવાઇઝર સાથે એક્સપિરિયન્સ ગેલેરી અને સેમ્પલ ફ્લેટની મુલાકાત લો.",
      compareEyebrow: "તુલનાત્મક મૂલ્યાંકન",
      compareTitle: "પ્રોપર્ટી સરખામણી",
      compareSubtitle: "4 ફ્લેટ્સની કાર્પેટ એરિયા, ₹/ચો.ફૂટ કિંમત, દિશા, પાર્કિંગ અને ટોકન રકમ મુજબ સરખામણી કરો.",
      dashboardEyebrow: "ગ્રાહક વર્કસ્પેસ",
      dashboardTitle: "મારું SKYLINE ડેશબોર્ડ",
      dashboardSubtitle: "રિઝર્વેશન, રસીદો, ડોક્યુમેન્ટ્સ, સેવ કરેલા ઘરો, સાઇટ વિઝિટ અને સપોર્ટ ટિકિટ મેનેજ કરો.",
      builderEyebrow: "બિલ્ડર વર્કસ્પેસ · ઓનરશિપ કંટ્રોલ",
      builderTitle: "બિલ્ડર પોર્ટફોલિયો ડેશબોર્ડ",
      builderSubtitle: "તમારા પ્રોજેક્ટ્સ, કન્સ્ટ્રક્શન પ્રોગ્રેસ, કિંમત અને GLB 3D મોડેલ્સ અહીંથી મેનેજ કરો.",
      salesEyebrow: "સેલ્સ CRM · લીડ અને કન્વર્ઝન",
      salesTitle: "સેલ્સ ટીમ ડેશબોર્ડ",
      salesSubtitle: "નવી લીડ્સ ઉમેરો, એડવાઇઝર અસાઇન કરો, ફોલો-અપ રાખો અને કન્વર્ઝન ટ્રેક કરો.",
      adminEyebrow: "એન્ટરપ્રાઇઝ કન્સોલ",
      adminTitle: "એડમિન કંટ્રોલ સેન્ટર",
      pricingEyebrow: "પારદર્શક INR કિંમત",
      pricingTitle: "કિંમત અને પેમેન્ટ પ્લાન",
      pricingSubtitle: "માઇલસ્ટોન પેમેન્ટ શેડ્યૂલ, GST, સ્ટેમ્પ ડ્યુટી અને રજિસ્ટ્રેશન ફીની સંપૂર્ણ ગણતરી INR માં.",
      downloadPdf: "PDF ડાઉનલોડ",
      shareWhatsApp: "WhatsApp શેર",
      copyLink: "લિંક કોપી કરો",
      linkCopied: "શેર લિંક કોપી થઈ ગઈ!",
    },
    footer: {
      platformHeading: "3D પ્લેટફોર્મ",
      residencesHeading: "રેસિડેન્સીસ",
      companyHeading: "કંપની",
      conciergeHeading: "કોન્સીયર્જ ડેસ્ક",
      description: "રિયલ-ટાઇમ 3D ટાવર વિઝ્યુલાઇઝેશન, RERA પારદર્શિતા અને INR માં સુરક્ષિત ઓનલાઇન ફ્લેટ બુકિંગ માટે ભારતનું પ્રીમિયમ પ્લેટફોર્મ.",
      rights: "સર્વાધિકાર સુરક્ષિત.",
    },
  },
  hi: {
    brandTagline: "खोजें. देखें. चुनें. बुक करें.",
    nav: {
      explore: "एक्सप्लोर",
      projects: "प्रोजेक्ट्स",
      explorer3d: "3D एक्सप्लोरर",
      towers: "टावर्स",
      flats: "फ्लैट्स",
      virtualTour: "वर्चुअल टूर",
      emiCalculator: "EMI कैलकुलेटर",
      amenities: "सुविधाएं",
      pricing: "मूल्य",
      compare: "तुलना",
      about: "हमारे बारे में",
      contact: "संपर्क",
      siteVisit: "साइट विज़िट",
      login: "साइन इन",
      dashboard: "डैशबोर्ड",
      bookNow: "फ्लैट बुक करें",
      admin: "एडमिन",
      builder: "बिल्डर",
      sales: "सेल्स",
    },
    hero: {
      badge: "भारत का प्रीमियम 3D रियल एस्टेट प्लेटफॉर्म",
      headline: "3D में अपने सपनों का घर खोजें।",
      subtitle: "खोजें. देखें. चुनें. बुक करें.",
      primaryCta: "3D प्रोजेक्ट्स देखें",
      secondaryCta: "अपना घर खोजें",
      searchPlaceholder: "प्रोजेक्ट, इलाका, शहर या RERA ID खोजें...",
      allCities: "सभी शहर",
      allBhk: "सभी BHK",
      anyBudget: "कोई भी बजट",
      searchButton: "प्रॉपर्टी खोजें",
    },
    sections: {
      featuredProjects: "सिग्नेचर प्रोजेक्ट्स",
      featuredProjectsSub: "अहमदाबाद, मुंबई, गांधीनगर और बेंगलुरु के प्रतिष्ठित आवासीय टॉवर।",
      interactive3dTitle: "रियल-टाइम 3D में टावरों का अनुभव करें",
      interactive3dSub: "360° घुमाएं, फ्लोर अलग देखें, लाइव उपलब्धता जांचें और अपना फ्लैट रिजर्व करें।",
      exploreByBhk: "BHK के अनुसार खोजें",
      collections: "प्रीमियम प्रॉपर्टी कलेक्शन",
      locations: "प्रमुख भारतीय लोकेशन",
      amenitiesTitle: "वर्ल्ड-क्लास सुविधाएं",
      whySkyline: "SKYLINE क्यों चुनें",
      howItWorks: "सरल 4-चरणीय बुकिंग प्रक्रिया",
      virtualTours: "इमर्सिव वर्चुअल प्रॉपर्टी टूर",
      testimonials: "ग्राहकों के अनुभव",
      faq: "अक्सर पूछे जाने वाले प्रश्न",
      newsletterTitle: "प्री-लॉन्च अपडेट प्राप्त करें",
      newsletterSub: "नए फ्लोर रिलीज़ और निजी 3D वॉकथ्रू के लिए सदस्यता लें।",
    },
    status: {
      available: "उपलब्ध",
      booked: "बुक किया गया",
      sold: "बिक चुका",
      reserved: "अस्थायी आरक्षित",
    },
    explorer3d: {
      title: "इंटरैक्टिव 3D बिल्डिंग एक्सप्लोरर",
      fullBuilding: "पूर्ण बिल्डिंग",
      explodedView: "एक्सप्लोडेड व्यू",
      floorCutaway: "फ्लोर कटअवे",
      apartmentView: "अपार्टमेंट व्यू",
      floorNavigation: "फ्लोर नेविगेशन",
      availabilityMode: "उपलब्धता",
      resetCamera: "कैमरा रीसेट",
      fullscreen: "फुलस्क्रीन",
      fallback2d: "2D व्यू",
      view3d: "3D व्यू",
      selectFloor: "फ्लोर चुनें",
      selectFlat: "फ्लैट चुनें",
      bookUnit: "यूनिट रिजर्व करें",
      viewDetails: "पूरी जानकारी",
      uploadGlb: "GLB मॉडल लोड करें",
    },
    common: {
      startingFrom: "शुरुआती कीमत",
      possession: "पजेशन",
      reraVerified: "RERA पंजीकृत",
      viewAll: "सभी देखें",
      scheduleVisit: "साइट विज़िट शेड्यूल करें",
      whatsappEnquiry: "WhatsApp पूछताछ",
      addToCompare: "तुलना करें",
      saveWishlist: "सेव करें",
      sqFt: "वर्ग फुट",
      carpetArea: "कार्पेट एरिया",
      builtUpArea: "बिल्ट-अप एरिया",
      balconyArea: "बालकनी",
      perMonth: "/माह",
      subscribe: "सब्सक्राइब करें",
    },
    pages: {
      exploreEyebrow: "ग्लोबल सर्च और लाइव मैप",
      exploreTitle: "प्रॉपर्टीज एक्सप्लोर करें",
      exploreSubtitle: "शहर, BHK, INR बजट और उपलब्धता के अनुसार खोजें — लाइव मैप पिन चुनें या सीधे 3D व्यू खोलें।",
      flatsEyebrow: "चरण 4 · अपार्टमेंट इन्वेंटरी",
      flatsTitle: "फ्लैट चयन",
      flatsSubtitle: "1–4 BHK, कीमत, फ्लोर, कार्पेट एरिया, वास्तु दिशा और लाइव स्टेटस से फ्लैट फ़िल्टर करें।",
      bookingEyebrow: "पूर्ण 14-चरणीय बुकिंग इंजन",
      bookingTitle: "अपना आवास रिजर्व करें",
      bookingSubtitle: "डबल-बुकिंग सुरक्षा के साथ फ्लैट लॉक करें, पेमेंट प्लान चुनें और Razorpay से सुरक्षित भुगतान करें।",
      floorPlanEyebrow: "आर्किटेक्चरल ब्लूप्रिंट्स",
      floorPlanTitle: "2D फ्लोर प्लान व्यूअर",
      floorPlanSubtitle: "1, 2, 3 और 4 BHK के लिए अलग CAD लेआउट, कार्पेट एरिया, बालकनी और वास्तु दिशा देखें।",
      emiEyebrow: "वित्तीय योजना",
      emiTitle: "होम लोन और EMI कैलकुलेटर",
      emiSubtitle: "डाउन पेमेंट, ब्याज दर, प्रोसेसिंग शुल्क और वार्षिक भुगतान शेड्यूल INR में देखें।",
      siteVisitEyebrow: "निजी अवलोकन",
      siteVisitTitle: "साइट विज़िट शेड्यूल करें",
      siteVisitSubtitle: "हमारे क्षेत्रीय सलाहकार के साथ एक्सपीरियंस गैलरी और सैंपल फ्लैट देखें।",
      compareEyebrow: "तुलनात्मक मूल्यांकन",
      compareTitle: "प्रॉपर्टी तुलना मैट्रिक्स",
      compareSubtitle: "4 फ्लैट्स की कार्पेट एरिया, ₹/वर्ग फुट दर, दिशा, पार्किंग और टोकन राशि से तुलना करें।",
      dashboardEyebrow: "ग्राहक कार्यस्थल",
      dashboardTitle: "मेरा SKYLINE डैशबोर्ड",
      dashboardSubtitle: "बुकिंग, रसीदें, दस्तावेज़, सहेजे गए घर, साइट विज़िट और सपोर्ट टिकट प्रबंधित करें।",
      builderEyebrow: "बिल्डर कार्यस्थल · प्रोजेक्ट स्वामित्व",
      builderTitle: "बिल्डर पोर्टफोलियो डैशबोर्ड",
      builderSubtitle: "अपने प्रोजेक्ट, निर्माण प्रगति, इन्वेंटरी कीमत और GLB 3D मॉडल अपलोड प्रबंधित करें।",
      salesEyebrow: "सेल्स CRM · लीड और कन्वर्जन",
      salesTitle: "सेल्स टीम डैशबोर्ड",
      salesSubtitle: "लीड जोड़ें, सलाहकार नियुक्त करें, फॉलो-अप और मासिक कन्वर्जन ट्रैक करें।",
      adminEyebrow: "एंटरप्राइज कंसोल",
      adminTitle: "एडमिन कंट्रोल सेंटर",
      pricingEyebrow: "पारदर्शी INR मूल्य",
      pricingTitle: "मूल्य और पेमेंट प्लान",
      pricingSubtitle: "माइलस्टोन पेमेंट शेड्यूल, GST, स्टांप ड्यूटी और रजिस्ट्रेशन शुल्क का स्पष्ट अनुमान INR में।",
      downloadPdf: "PDF डाउनलोड",
      shareWhatsApp: "WhatsApp शेयर",
      copyLink: "लिंक कॉपी करें",
      linkCopied: "शेयर लिंक कॉपी हो गया!",
    },
    footer: {
      platformHeading: "3D प्लेटफॉर्म",
      residencesHeading: "रेजिडेंसेस",
      companyHeading: "कंपनी",
      conciergeHeading: "कॉन्सियर्ज डेस्क",
      description: "रियल-टाइम 3D टावर विज़ुअलाइज़ेशन, RERA पारदर्शिता और INR में सुरक्षित ऑनलाइन फ्लैट बुकिंग के लिए भारत का प्रीमियम प्लेटफॉर्म।",
      rights: "सर्वाधिकार सुरक्षित।",
    },
  },
};
