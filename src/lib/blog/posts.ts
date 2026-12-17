/**
 * Blog Post Registry — QTick SEO Content
 *
 * Add new blog posts here. No CMS needed.
 * Each entry is a fully typed BlogPost object.
 * The route /blog/[slug] looks up by slug to render the correct page.
 *
 * HOW TO ADD A NEW POST:
 * 1. Create a new BlogPost object following one of the four type patterns below.
 * 2. Add it to the BLOG_POSTS array.
 * 3. The /blog/[slug] route will automatically pick it up.
 */

import type { BlogPost } from "./types";

export const BLOG_POSTS: BlogPost[] = [
  // ─────────────────────────────────────────────
  // GAMING ZONE
  // ─────────────────────────────────────────────
  {
    slug: "best-gaming-zones-in-chennai",
    title: "Best Gaming Zones in Chennai (2025) – Top Spots for Gamers",
    description:
      "Looking for the best gaming zones in Chennai? Here are the top-rated arcades, VR gaming lounges, and esports arenas you must visit.",
    publishedAt: "2025-03-20",
    author: "QTick Editorial",
    coverImage:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&q=80",
    city: "Chennai",
    citySlug: "chennai",
    category: "Gaming Zone",
    categorySlug: "gaming-zone",
    content: {
      type: "best-list",
      intro:
        "Chennai's gaming scene has exploded over the last few years — from classic arcade centres to fully-equipped VR lounges and competitive esports arenas. Whether you're looking for a casual session with friends or a serious LAN party, this guide covers the best gaming zones in Chennai verified by QTick.",
      highlights: [
        "Look for zones with the latest console setups — PS5, Xbox Series X, and high-end gaming PCs.",
        "VR experiences vary a lot in quality — check reviews for motion sickness warnings and equipment condition.",
        "Good gaming zones offer hourly, half-day, and full-day pricing. Compare rates before walking in.",
        "Check if the zone allows food and drinks inside — long sessions are more comfortable with snacks.",
        "Esports arenas often host tournaments — look for zones that broadcast schedules on QTick.",
      ],
      internalLinks: [
        { label: "Gaming Zones in Chennai", href: "/chennai/gaming-zone" },
        { label: "Gaming Zones Near You", href: "/gaming-zone" },
        { label: "Gaming in Coimbatore", href: "/coimbatore/gaming-zone" },
        { label: "Best Gaming Zone in Chennai", href: "/best-gaming-zone-in-chennai" },
      ],
      faqs: [
        {
          question: "How much does a gaming zone cost per hour in Chennai?",
          answer:
            "Most gaming zones in Chennai charge ₹100–₹300 per hour for console gaming. VR experiences typically cost ₹200–₹500 per 15-minute session. PC gaming lounges range from ₹60–₹150 per hour.",
        },
        {
          question: "Are there gaming zones in Chennai for kids?",
          answer:
            "Yes, several gaming centres in Chennai have dedicated kids' sections with age-appropriate games, soft-play areas, and monitored VR setups. Look for family-friendly badges on QTick listings.",
        },
        {
          question: "Can I book a private gaming room in Chennai?",
          answer:
            "Absolutely. Many premium gaming zones in Chennai offer private rooms or pods that can be booked for groups of 4–10 players. Book in advance on QTick to guarantee your slot.",
        },
      ],
    },
  },
  {
    slug: "gaming-zone-prices-in-chennai",
    title: "Gaming Zone Prices in Chennai (2025) – Costs & Packages",
    description:
      "A complete guide to gaming zone prices in Chennai. Compare the costs of PS5, VR, PC setups, and bowling alleys before you visit.",
    publishedAt: "2025-03-25",
    author: "QTick Editorial",
    coverImage:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80",
    city: "Chennai",
    citySlug: "chennai",
    category: "Gaming Zone",
    categorySlug: "gaming-zone",
    content: {
      type: "price-guide",
      intro:
        "Wondering how much a gaming session in Chennai will cost you? Prices depend heavily on the type of gaming experience you want — from basic PC cafes to high-end VR simulations. Here is a breakdown of current market rates.",
      priceTable: [
        {
          service: "PC Gaming (Standard Setup)",
          minPrice: 60,
          maxPrice: 120,
          unit: "per hour",
        },
        {
          service: "PC Gaming (Premium/Esports Setup)",
          minPrice: 150,
          maxPrice: 250,
          unit: "per hour",
        },
        {
          service: "Console Gaming (PS4/PS5)",
          minPrice: 100,
          maxPrice: 300,
          unit: "per hour",
        },
        {
          service: "Virtual Reality (VR) Experience",
          minPrice: 200,
          maxPrice: 500,
          unit: "per 15-30 mins",
        },
        {
          service: "Bowling",
          minPrice: 200,
          maxPrice: 400,
          unit: "per game/person",
        },
        {
          service: "Private Gaming Room (4-6 people)",
          minPrice: 800,
          maxPrice: 2000,
          unit: "per hour",
        },
      ],
      factors: [
        "Location — Gaming zones in premium malls (like Express Avenue or VR Mall) charge significantly more than independent street-side lounges.",
        "Equipment Quality — Places with the latest RTX 4090 PCs or brand new PS5s will charge a premium.",
        "Day of the Week — Weekends and public holidays are often 20-40% more expensive than weekdays.",
        "Booking Length — Many lounges offer discounted packages if you book 3, 5, or 10 hours at once.",
      ],
      tip: "Look for 'Night Out' packages. Many PC gaming cafes in Chennai offer flat rates (e.g., ₹500) for all-night gaming from 10 PM to 6 AM.",
      internalLinks: [
        { label: "Gaming Zones in Chennai", href: "/chennai/gaming-zone" },
        { label: "Find Gaming Lounges", href: "/gaming-zone" },
      ],
      faqs: [
        {
          question: "Do gaming zones in Chennai offer membership cards?",
          answer:
            "Yes, most larger arcade chains and dedicated PC gaming lounges offer membership cards or digital wallets. Reloading these cards often gives you bonus credits (e.g., pay ₹1000, get ₹1200 worth of play time).",
        },
        {
          question: "Are there entry fees for gaming zones?",
          answer:
            "Usually no. You only pay for the games you play or the time you spend on a console/PC. However, some premium esports arenas may have a minimal cover charge during special events.",
        },
      ],
    },
  },
  {
    slug: "best-esports-cafes-in-chennai",
    title: "Top Esports Cafes in Chennai: Where Pros Practice (2025)",
    description: "Discover the best esports-grade PC cafes in Chennai with high-refresh monitors, mechanical keyboards, and low-latency internet.",
    publishedAt: "2025-03-26",
    author: "QTick Editorial",
    coverImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&q=80",
    city: "Chennai",
    citySlug: "chennai",
    category: "Gaming Zone",
    categorySlug: "gaming-zone",
    content: {
      type: "best-list",
      intro: "Esports is no longer just a hobby; it's a competitive career. For aspiring pros in Chennai, having access to high-end hardware is essential. We've vetted the city's top esports cafes where you can find 240Hz monitors and low-ping connections.",
      highlights: [
        "Infrastructure: Minimum RTX 3060+ GPUs and 144Hz-240Hz monitors.",
        "Peripherals: Search for zones providing mechanical keyboards and ergonomic mice.",
        "Ping: Look for cafes with dedicated fiber lines for sub-20ms latency in popular titles.",
        "Private Booths: Essential for team practice and focused scrims.",
        "Community: The best cafes host weekly mini-tournaments and community nights."
      ],
      internalLinks: [
        { label: "Esports Centers in Chennai", href: "/chennai/gaming-zone" },
        { label: "Find PC Cafes Near You", href: "/gaming-zone" }
      ],
      faqs: [
        {
          question: "What hardware should I expect at an esports cafe?",
          answer: "Expect high-refresh monitors (144Hz+), mechanical keyboards, and RTX 30 or 40 series graphics cards. Most also provide gaming headsets."
        }
      ]
    }
  },

  // ─────────────────────────────────────────────
  // CAFE
  // ─────────────────────────────────────────────
  {
    slug: "how-to-find-work-friendly-cafes",
    title: "How to Find the Best Work-Friendly Cafes in Your City",
    description:
      "Tired of working from home? Here is a step-by-step guide to finding the perfect cafe to work from, with fast Wi-Fi and good coffee.",
    publishedAt: "2025-03-22",
    author: "QTick Editorial",
    coverImage:
      "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=1200&q=80",
    category: "Cafe & Restaurant",
    categorySlug: "cafe-and-restaurant",
    content: {
      type: "how-to",
      intro:
        "Finding a good cafe to work from isn't just about the coffee. You need reliable Wi-Fi, accessible power outlets, comfortable seating, and an atmosphere that isn't too distracting. Here is how to find the perfect remote-work cafe using QTick.",
      steps: [
        {
          title: "Check for 'Free Wi-Fi' amenities",
          body: "When browsing cafes on QTick, look specifically for venues that have listed 'Free Wi-Fi' in their amenities. Reviews often mention if the connection is reliable enough for video calls.",
        },
        {
          title: "Look for photos of seating",
          body: "Aesthetics are nice, but back support is crucial. Check the business photos to see if they have proper tables and chairs, or just low coffee tables which are terrible for working on a laptop.",
        },
        {
          title: "Read reviews about 'Power Outlets'",
          body: "Search the reviews for mentions of plug points or sockets. The best work cafes have power outlets accessible from almost every table.",
        },
        {
          title: "Check the noise level",
          body: "Some cafes turn into loud lounges after 5 PM. Look for reviews that describe the ambiance as 'quiet', 'chill', or 'good for working'.",
        },
        {
          title: "Consider the food menu",
          body: "If you plan to stay for a few hours, you'll need more than just coffee. Check the menu for substantial snacks or light meals so you don't have to pack up and leave when you get hungry.",
        },
      ],
      tips: [
        "Always order something every few hours to support the business if you plan to stay a long time.",
        "Avoid occupying large 4-seater tables if you are working alone, especially during busy lunch hours.",
        "Bring noise-cancelling headphones just in case the music gets a bit too loud.",
      ],
      internalLinks: [
        { label: "Cafes in Chennai", href: "/chennai/cafe-and-restaurant" },
        { label: "Cafes in Coimbatore", href: "/coimbatore/cafe-and-restaurant" },
        { label: "Restaurants Near You", href: "/cafe-and-restaurant" },
      ],
      faqs: [
        {
          question: "Is it okay to sit in a cafe for 4 hours and work?",
          answer:
            "It depends on the cafe's policy and how busy they are. Generally, if you are purchasing items continuously (e.g., a coffee every 90 minutes) and the cafe isn't full, it's considered acceptable. If people are waiting for tables, it's polite to pack up.",
        },
      ],
    },
  },
  {
    slug: "board-game-cafe-vs-gaming-lounge",
    title: "Board Game Cafe vs Video Game Lounge: Which One to Pick?",
    description: "Can't decide between rolling dice or clicking buttons? We compare board game cafes with video game lounges to help you choose your next hangout.",
    publishedAt: "2025-03-27",
    author: "QTick Editorial",
    coverImage: "https://images.unsplash.com/photo-1611891487122-207579d67d98?w=1200&q=80",
    category: "Cafe & Restaurant",
    categorySlug: "cafe-and-restaurant",
    content: {
      type: "comparison",
      intro: "Whether you're looking for a strategy-heavy board game or an action-packed FPS session, Chennai's social gaming scene has something for everyone. But which environment is right for your group?",
      optionA: "Board Game Cafe",
      optionB: "Gaming Lounge",
      rows: [
        { feature: "Primary Activity", optionA: "Strategy & Social Tabletop Games", optionB: "Consoles (PS5/Xbox) & PCs" },
        { feature: "Pace of Play", optionA: "Slow & Conversational", optionB: "Fast & Focused" },
        { feature: "Food & Drink", optionA: "Full Menu, Work-Friendly", optionB: "Snacks & Quick Bites" },
        { feature: "Group Dynamic", optionA: "Collaborative & High Interaction", optionB: "Competitive & Screen-Focused" },
        { feature: "Best For", optionA: "Long Hangouts, Dates, Families", optionB: "Action Lovers, Esports Fans" }
      ],
      verdict: "Go to a Board Game Cafe if you want to talk, laugh, and eat while playing. Head to a Gaming Lounge if you're in the mood for high-octane action and solo or team-based digital competition.",
      internalLinks: [
        { label: "Explore Board Game Cafes", href: "/cafe-and-restaurant" },
        { label: "Book a Gaming Lounge", href: "/gaming-zone" }
      ]
    }
  },
  {
    slug: "how-to-start-a-gaming-community",
    title: "How to Build a Gaming Community at Your Local Cafe or Zone",
    description: "Gaming is better together. Here is how you can turn your local gaming zone or cafe into a hub for a thriving community.",
    publishedAt: "2025-03-28",
    author: "QTick Editorial",
    coverImage: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&q=80",
    content: {
      type: "how-to",
      intro: "A gaming zone isn't just about the hardware—it's about the people. Building a community around your favorite hangout can lead to better teammates, more fun, and even organized tournaments.",
      steps: [
        { title: "Find Regulars", body: "Start by chatting with people you see often. Introduce yourself and ask what games they are currently grinding." },
        { title: "Create a Discord or WhatsApp Group", body: "A digital space for the community is vital. Invite the regulars you meet so you can coordinate play sessions remotely." },
        { title: "Host Small Scrims", body: "Organize casual weekend matches. Even small prize-less tournaments can get people excited and competitive." },
        { title: "Partner with the Venue Owner", body: "Talk to the owner about a 'community night'. They might offer small discounts or perks for regulars who bring in new people." },
        { title: "Spread the Word on Socials", body: "Share your high scores or cool moments from the venue. Tag the location to attract other local players." }
      ],
      tips: [
        "Include casual players, not just pros. Communities thrive on diversity.",
        "Set clear 'No Toxicity' rules from day one.",
        "Be consistent. Monthly meetups are better than a one-off event."
      ],
      internalLinks: [
        { label: "Find Gaming Hubs Near You", href: "/gaming-zone" },
        { label: "Explore Local Communities", href: "/blog" }
      ]
    }
  },

  // ─────────────────────────────────────────────
  // SALON & SPA (POLL PRIORITIZED - APPEAR LATEST)
  // ─────────────────────────────────────────────
  {
    slug: "how-to-choose-a-spa",
    title: "How to Choose a Spa: 7 Things to Check Before Booking",
    description:
      "Not sure how to pick the right spa? Here are 7 expert tips to help you find a safe, high-quality spa experience you'll love.",
    publishedAt: "2025-03-10",
    author: "QTick Editorial",
    coverImage:
      "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&q=80",
    content: {
      type: "how-to",
      intro:
        "A great spa visit leaves you refreshed; a poor one can leave you worse off. Here's how to cut through the glossy photos and find a spa that's genuinely worth your time and money.",
      steps: [
        {
          title: "Check the ratings and number of reviews",
          body: "A spa with 4.5 stars and 50+ reviews is far more trustworthy than one with a perfect 5.0 and only 3 reviews. Look for consistent feedback about hygiene, ambiance, and therapist quality.",
        },
        {
          title: "Verify hygiene standards",
          body: "High-quality spas display their certifications and sterilisation practices. Ask about linen changes between clients, sanitised equipment, and therapist training.",
        },
        {
          title: "Check the menu and specialisations",
          body: "Not all spas offer the same treatments. If you want a deep tissue massage, confirm the spa employs therapists certified in that technique.",
        },
        {
          title: "Confirm transparent pricing",
          body: "Reputable spas list their prices upfront. Avoid places that only quote prices after you're already seated — hidden charges are a red flag.",
        },
        {
          title: "Look for online booking availability",
          body: "Spas on QTick let you book in advance and avoid walk-in queues. Online booking also means the appointment is confirmed — reducing last-minute surprises.",
        },
        {
          title: "Read the therapist profiles",
          body: "On QTick, many spas list their staff with experience levels and specialisations. Matching a therapist's expertise to your needs makes a real difference.",
        },
        {
          title: "Check the cancellation policy",
          body: "Things happen. Choose a spa with a reasonable 24-hour cancellation policy so you're not penalised for genuine emergencies.",
        },
      ],
      tips: [
        "Book your first visit on a weekday — spas are less busy, therapists less rushed.",
        "Arrive 10 minutes early to fill out a consultation form and relax before your session.",
        "Avoid heavy meals before a massage — it can be uncomfortable lying face-down.",
      ],
      internalLinks: [
        { label: "Find Spas Near You", href: "/spa" },
        { label: "Spas in Chennai", href: "/chennai/spa" },
        { label: "Spas in Coimbatore", href: "/coimbatore/spa" },
        { label: "Best Spas in Chennai", href: "/best-spa-in-chennai" },
      ],
      faqs: [
        {
          question: "What should I wear to a spa?",
          answer:
            "Most spas provide robes and disposable towels. Wear loose, comfortable clothing you can easily change out of. Remove jewellery before your session.",
        },
        {
          question: "How long does a typical spa session last?",
          answer:
            "A standard massage is 60–90 minutes. Full spa packages including multiple treatments can last 2–4 hours.",
        },
      ],
    },
  },
  {
    slug: "hair-smoothening-vs-rebonding",
    title: "Hair Smoothening vs Rebonding: Which is Better for You? (2025)",
    description:
      "Smoothening or rebonding — which hair treatment is right for you? Compare cost, results, damage, and maintenance in this definitive guide.",
    publishedAt: "2025-03-15",
    author: "QTick Editorial",
    coverImage:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200&q=80",
    category: "Salon",
    categorySlug: "salon",
    content: {
      type: "comparison",
      intro:
        "Both hair smoothening and rebonding are popular treatments at Indian salons — but they work very differently. Here's an honest, side-by-side comparison so you can make an informed decision.",
      optionA: "Hair Smoothening",
      optionB: "Rebonding",
      rows: [
        {
          feature: "Result",
          optionA: "Natural-looking frizz reduction",
          optionB: "Pin-straight, glossy hair",
        },
        {
          feature: "Chemical Intensity",
          optionA: "Mild — formaldehyde-free options available",
          optionB: "Strong — breaks hair's natural bonds",
        },
        {
          feature: "Hair Damage",
          optionA: "Low to moderate",
          optionB: "Moderate to high",
        },
        {
          feature: "Longevity",
          optionA: "3–6 months",
          optionB: "6–12 months",
        },
        {
          feature: "Average Cost (Chennai)",
          optionA: "₹3,000 – ₹8,000",
          optionB: "₹4,000 – ₹12,000",
        },
        {
          feature: "Maintenance",
          optionA: "Moderate — use sulphate-free shampoo",
          optionB: "High — special care needed for the first 72 hours",
        },
        {
          feature: "Suitable for",
          optionA: "Wavy, frizzy, or slightly curly hair",
          optionB: "Very curly or coarse hair wanting dead-straight results",
        },
        {
          feature: "Volume",
          optionA: "Retains natural volume",
          optionB: "Reduces volume significantly",
        },
      ],
      verdict:
        "If you want natural-looking, manageable hair with less damage, go with smoothening. If you want pin-straight hair and are willing to invest in maintenance, rebonding is the right choice. Either way — consult a professional stylist first.",
      internalLinks: [
        { label: "Top Salons in Chennai", href: "/chennai/salon" },
        { label: "Best Salon in Coimbatore", href: "/best-salon-in-coimbatore" },
        { label: "Salon Services in Chennai", href: "/chennai/haircut" },
      ],
      faqs: [
        {
          question: "Which lasts longer — smoothening or rebonding?",
          answer:
            "Rebonding typically lasts 6–12 months while smoothening lasts 3–6 months. However, rebonding requires more maintenance.",
        },
        {
          question: "Is hair smoothening safe for coloured hair?",
          answer:
            "Generally yes, but it depends on the products used. Always inform your stylist about previous colour treatments before the procedure.",
        },
        {
          question:
            "Can I wash my hair immediately after smoothening or rebonding?",
          answer:
            "No. Most stylists recommend waiting 48–72 hours before washing your hair after either treatment to let the chemicals set properly.",
        },
      ],
    },
  },
  {
    slug: "best-beauty-parlours-in-chennai",
    title: "Best Beauty Parlours in Chennai (2025) – Verified & Top Rated",
    description:
      "Discover the top-rated beauty parlours in Chennai. Compare services, prices, and reviews to find the perfect salon for your needs.",
    publishedAt: "2025-03-01",
    author: "QTick Editorial",
    coverImage:
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&q=80",
    city: "Chennai",
    citySlug: "chennai",
    category: "Beauty Parlour",
    categorySlug: "beauty-parlour",
    content: {
      type: "best-list",
      intro:
        "Chennai has hundreds of beauty parlours — from luxury salons in Nungambakkam to pocket-friendly options in Anna Nagar. This guide helps you cut through the noise and find a verified, top-rated beauty parlour near you.",
      highlights: [
        "Look for parlours with at least 4+ star ratings and 20+ reviews on QTick.",
        "Ensure the parlour uses branded, dermatologically tested products.",
        "A good parlour has transparent pricing displayed upfront — no hidden charges.",
        "Check if online booking is available to avoid waiting queues.",
        "Ask about specialisations — some parlours excel at bridal makeup while others focus on skincare.",
      ],
      internalLinks: [
        {
          label: "Beauty Parlours in Chennai",
          href: "/chennai/beauty-parlour",
        },
        {
          label: "Best Beauty Parlour in Chennai",
          href: "/best-beauty-parlour-in-chennai",
        },
        { label: "Salons in Chennai", href: "/chennai/salon" },
        { label: "Spa in Chennai", href: "/chennai/spa" },
      ],
      faqs: [
        {
          question: "How much does a facial cost in a Chennai beauty parlour?",
          answer:
            "A basic facial in Chennai typically costs between ₹300 and ₹800, while advanced treatments like HydraFacial or microdermabrasion can range from ₹1,500 to ₹4,000.",
        },
        {
          question:
            "Are there beauty parlours in Chennai that do bridal packages?",
          answer:
            "Yes, many beauty parlours in Chennai offer dedicated bridal packages covering makeup, hair styling, mehendi, and pre-bridal skincare. Prices range from ₹5,000 to ₹50,000 depending on the scope.",
        },
        {
          question: "Can I book a beauty parlour appointment online in Chennai?",
          answer:
            "Absolutely. QTick lets you search, compare, and book beauty parlour appointments online in Chennai without any booking fee.",
        },
      ],
    },
  },
  {
    slug: "haircut-price-in-chennai",
    title: "Haircut Price in Chennai (2025) – Complete Cost Guide",
    description:
      "A complete guide to haircut prices in Chennai. From budget salons to premium studios — know what to expect before you book.",
    publishedAt: "2025-03-05",
    author: "QTick Editorial",
    coverImage:
      "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1200&q=80",
    city: "Chennai",
    citySlug: "chennai",
    category: "Salon",
    categorySlug: "salon",
    content: {
      type: "price-guide",
      intro:
        "Haircut prices in Chennai vary widely — from ₹50 at a local street barber to ₹2,000+ at a premium salon. Here's a detailed breakdown so you can budget smartly.",
      priceTable: [
        {
          service: "Men's Basic Haircut",
          minPrice: 100,
          maxPrice: 600,
          unit: "per session",
        },
        {
          service: "Women's Haircut",
          minPrice: 300,
          maxPrice: 1500,
          unit: "per session",
        },
        {
          service: "Kids Haircut",
          minPrice: 80,
          maxPrice: 400,
          unit: "per session",
        },
        {
          service: "Haircut + Wash + Blow-dry",
          minPrice: 500,
          maxPrice: 2000,
          unit: "per session",
        },
        {
          service: "Hair Trim",
          minPrice: 150,
          maxPrice: 700,
          unit: "per session",
        },
      ],
      factors: [
        "Salon location — upscale areas like Nungambakkam and Adyar charge more.",
        "Brand — international franchise salons (LOOKS, YLG) price higher than local independent salons.",
        "Stylist experience — senior stylists and celebrity hairstylists command a premium.",
        "Hair length and texture — longer or thicker hair often incurs a surcharge.",
        "Additional services — a wash + blow-dry + styling package costs more than a cut alone.",
      ],
      tip: "Book during weekday mornings to avoid peak pricing and waiting. Many QTick-listed salons offer discounts for first-time online bookings.",
      internalLinks: [
        { label: "Salons in Chennai", href: "/chennai/salon" },
        { label: "Haircut in Chennai", href: "/chennai/haircut" },
        { label: "Beauty Parlours in Chennai", href: "/chennai/beauty-parlour" },
      ],
      faqs: [
        {
          question: "What is the average haircut price in Chennai?",
          answer:
            "The average haircut price in Chennai is ₹200–₹800 for men and ₹400–₹1,200 for women, depending on the salon tier.",
        },
        {
          question: "Which salon chain in Chennai offers the best value haircut?",
          answer:
            "Chains like YLG, TIGI, and Naturals offer competitive pricing with consistent quality. Browse QTick to compare real prices and reviews near you.",
        },
      ],
    },
  },
];

/**
 * Utility to find a post by slug.
 * Returns undefined if not found (triggers 404 in the route).
 */
export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

/**
 * Returns all slugs — used for generateStaticParams.
 */
export function getAllBlogSlugs(): string[] {
  return BLOG_POSTS.map((p) => p.slug);
}
