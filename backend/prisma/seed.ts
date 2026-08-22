import "dotenv/config";
import {
  PrismaClient,
  ActivityCategory,
  ExpenseCategory,
  TripStatus,
  TripVisibility,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Password123!";
const BCRYPT_ROUNDS = 10;

const day = (offsetDays: number): Date => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d;
};

interface ActivitySeed {
  name: string;
  category?: ActivityCategory;
  description?: string;
  dayOffset?: number;
  startTime?: string;
  endTime?: string;
  estimatedCost?: number;
}

interface StopSeed {
  placeAlias: string;
  arrivalOffset: number;
  departureOffset: number;
  notes?: string;
  activities?: ActivitySeed[];
}

interface ExpenseSeed {
  category: ExpenseCategory;
  description: string;
  amount: number;
  currency?: string;
  dateOffset: number;
  stopIndex?: number;
}

interface TripSeed {
  ownerEmail: string;
  title: string;
  description?: string;
  coverImageUrl?: string;
  startOffset: number;
  endOffset: number;
  totalBudget?: number;
  currency?: string;
  visibility?: TripVisibility;
  status?: TripStatus;
  stops: StopSeed[];
  expenses?: ExpenseSeed[];
  sharedWith?: Array<{ email: string; permission: "VIEW" | "EDIT" }>;
}

const userSeeds = [
  {
    email: "admin@globetrotter.com",
    firstName: "Admin",
    lastName: "User",
    role: "ADMIN" as const,
  },
  { email: "john.doe@example.com", firstName: "John", lastName: "Doe", role: "USER" as const },
  {
    email: "emma.wilson@example.com",
    firstName: "Emma",
    lastName: "Wilson",
    role: "USER" as const,
  },
  { email: "raj.patel@example.com", firstName: "Raj", lastName: "Patel", role: "USER" as const },
  { email: "mia.chen@example.com", firstName: "Mia", lastName: "Chen", role: "USER" as const },
];

const placeSeeds: Array<{
  alias: string;
  googlePlaceId: string;
  name: string;
  formattedAddress: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  types: string[];
  rating?: number;
  priceLevel?: number;
}> = [
    {
      alias: "tokyo",
      googlePlaceId: "seed_chij_tokyo_001",
      name: "Tokyo",
      formattedAddress: "Tokyo, Japan",
      city: "Tokyo",
      country: "Japan",
      latitude: 35.6762,
      longitude: 139.6503,
      types: ["locality", "political"],
      rating: 4.5,
      priceLevel: 3,
    },
    {
      alias: "kyoto",
      googlePlaceId: "seed_chij_kyoto_002",
      name: "Kyoto",
      formattedAddress: "Kyoto, Japan",
      city: "Kyoto",
      country: "Japan",
      latitude: 35.0116,
      longitude: 135.7681,
      types: ["locality", "political"],
      rating: 4.7,
      priceLevel: 2,
    },
    {
      alias: "osaka",
      googlePlaceId: "seed_chij_osaka_003",
      name: "Osaka",
      formattedAddress: "Osaka, Japan",
      city: "Osaka",
      country: "Japan",
      latitude: 34.6937,
      longitude: 135.5023,
      types: ["locality", "political"],
      rating: 4.4,
      priceLevel: 2,
    },
    {
      alias: "rome",
      googlePlaceId: "seed_chij_rome_004",
      name: "Rome",
      formattedAddress: "Rome, Italy",
      city: "Rome",
      country: "Italy",
      latitude: 41.9028,
      longitude: 12.4964,
      types: ["locality", "political"],
      rating: 4.6,
      priceLevel: 3,
    },
    {
      alias: "amalfi",
      googlePlaceId: "seed_chij_amalfi_005",
      name: "Amalfi",
      formattedAddress: "84011 Amalfi, Province of Salerno, Italy",
      city: "Amalfi",
      country: "Italy",
      latitude: 40.6333,
      longitude: 14.6029,
      types: ["locality", "political"],
      rating: 4.7,
      priceLevel: 3,
    },
    {
      alias: "paris",
      googlePlaceId: "seed_chij_paris_006",
      name: "Paris",
      formattedAddress: "Paris, France",
      city: "Paris",
      country: "France",
      latitude: 48.8566,
      longitude: 2.3522,
      types: ["locality", "political"],
      rating: 4.6,
      priceLevel: 3,
    },
    {
      alias: "bali",
      googlePlaceId: "seed_chij_bali_007",
      name: "Bali",
      formattedAddress: "Bali, Indonesia",
      city: "Bali",
      country: "Indonesia",
      latitude: -8.4095,
      longitude: 115.1889,
      types: ["island"],
      rating: 4.6,
      priceLevel: 2,
    },
    {
      alias: "ubud",
      googlePlaceId: "seed_chij_ubud_008",
      name: "Ubud",
      formattedAddress: "Ubud, Gianyar Regency, Bali, Indonesia",
      city: "Ubud",
      country: "Indonesia",
      latitude: -8.5069,
      longitude: 115.2625,
      types: ["locality", "political"],
      rating: 4.6,
      priceLevel: 2,
    },
    {
      alias: "jaipur",
      googlePlaceId: "seed_chij_jaipur_009",
      name: "Jaipur",
      formattedAddress: "Jaipur, Rajasthan, India",
      city: "Jaipur",
      country: "India",
      latitude: 26.9124,
      longitude: 75.7873,
      types: ["locality", "political"],
      rating: 4.5,
      priceLevel: 2,
    },
    {
      alias: "udaipur",
      googlePlaceId: "seed_chij_udaipur_010",
      name: "Udaipur",
      formattedAddress: "Udaipur, Rajasthan, India",
      city: "Udaipur",
      country: "India",
      latitude: 24.5854,
      longitude: 73.7125,
      types: ["locality", "political"],
      rating: 4.6,
      priceLevel: 2,
    },
    {
      alias: "jodhpur",
      googlePlaceId: "seed_chij_jodhpur_011",
      name: "Jodhpur",
      formattedAddress: "Jodhpur, Rajasthan, India",
      city: "Jodhpur",
      country: "India",
      latitude: 26.2389,
      longitude: 73.0243,
      types: ["locality", "political"],
      rating: 4.5,
      priceLevel: 2,
    },
    {
      alias: "santorini",
      googlePlaceId: "seed_chij_santorini_012",
      name: "Santorini",
      formattedAddress: "Santorini, Greece",
      city: "Santorini",
      country: "Greece",
      latitude: 36.3932,
      longitude: 25.4615,
      types: ["locality", "political"],
      rating: 4.7,
      priceLevel: 3,
    },
    {
      alias: "reykjavik",
      googlePlaceId: "seed_chij_reykjavik_013",
      name: "Reykjavik",
      formattedAddress: "Reykjavik, Iceland",
      city: "Reykjavik",
      country: "Iceland",
      latitude: 64.1466,
      longitude: -21.9426,
      types: ["locality", "political"],
      rating: 4.4,
      priceLevel: 4,
    },
    {
      alias: "banff",
      googlePlaceId: "seed_chij_banff_014",
      name: "Banff",
      formattedAddress: "Banff, AB, Canada",
      city: "Banff",
      country: "Canada",
      latitude: 51.1784,
      longitude: -115.5708,
      types: ["locality", "political"],
      rating: 4.8,
      priceLevel: 3,
    },
  ];

const tripSeeds: TripSeed[] = [
  {
    ownerEmail: "john.doe@example.com",
    title: "Grand Tour of Japan",
    description:
      "Two weeks of temples, neon streets and ramen across Tokyo, Kyoto and Osaka.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1200&auto=format&fit=crop",
    startOffset: -7,
    endOffset: 10,
    totalBudget: 4500,
    currency: "USD",
    visibility: "PUBLIC",
    status: "ACTIVE",
    sharedWith: [
      { email: "emma.wilson@example.com", permission: "EDIT" },
      { email: "mia.chen@example.com", permission: "VIEW" },
    ],
    stops: [
      {
        placeAlias: "tokyo",
        arrivalOffset: -7,
        departureOffset: -2,
        notes: "Stay around Shinjuku for easy JR access.",
        activities: [
          {
            name: "Arrival at Narita Airport",
            category: "CUSTOM",
            dayOffset: 0,
            startTime: "14:30",
          },
          {
            name: "Hotel Check-In Shinjuku",
            category: "CUSTOM",
            dayOffset: 0,
            startTime: "17:00",
          },
          {
            name: "Welcome Dinner Omoide Yokocho",
            category: "FOOD",
            dayOffset: 0,
            startTime: "19:30",
            endTime: "21:30",
            estimatedCost: 50,
          },
          {
            name: "Senso-ji Temple Exploration",
            category: "SIGHTSEEING",
            dayOffset: 1,
            startTime: "09:00",
            endTime: "11:30",
            estimatedCost: 0,
          },
          {
            name: "Ueno Park Picnic",
            category: "FOOD",
            dayOffset: 1,
            startTime: "13:00",
            endTime: "15:00",
            estimatedCost: 15,
          },
          {
            name: "Shibuya Crossing at Night",
            category: "NIGHTLIFE",
            dayOffset: 2,
            startTime: "19:00",
            endTime: "22:00",
            estimatedCost: 0,
          },
          {
            name: "TeamLab Planets Visit",
            category: "CULTURE",
            dayOffset: 3,
            startTime: "10:00",
            endTime: "13:00",
            estimatedCost: 25,
          },
        ],
      },
      {
        placeAlias: "kyoto",
        arrivalOffset: -2,
        departureOffset: 3,
        notes: "Shinkansen from Tokyo Station, ~2h15m.",
        activities: [
          {
            name: "Fushimi Inari Sunrise Hike",
            category: "ADVENTURE",
            dayOffset: 0,
            startTime: "07:30",
            endTime: "10:30",
            estimatedCost: 0,
          },
          {
            name: "Arashiyama Bamboo Grove Walk",
            category: "SIGHTSEEING",
            dayOffset: 0,
            startTime: "14:00",
            endTime: "17:00",
            estimatedCost: 0,
          },
          {
            name: "Traditional Tea Ceremony",
            category: "CULTURE",
            dayOffset: 1,
            startTime: "11:00",
            endTime: "12:30",
            estimatedCost: 40,
          },
          {
            name: "Kaiseki Dinner in Gion",
            category: "FOOD",
            dayOffset: 1,
            startTime: "19:00",
            endTime: "21:30",
            estimatedCost: 90,
          },
          {
            name: "Nishiki Market Food Tour",
            category: "FOOD",
            dayOffset: 2,
            startTime: "11:30",
            endTime: "14:00",
            estimatedCost: 30,
          },
        ],
      },
      {
        placeAlias: "osaka",
        arrivalOffset: 3,
        departureOffset: 10,
        activities: [
          {
            name: "Osaka Castle Visit",
            category: "SIGHTSEEING",
            dayOffset: 1,
            startTime: "09:30",
            endTime: "12:00",
            estimatedCost: 5,
          },
          {
            name: "Dotonbori Street Food Crawl",
            category: "FOOD",
            dayOffset: 1,
            startTime: "18:00",
            endTime: "21:00",
            estimatedCost: 45,
          },
          {
            name: "Universal Studios Japan Day",
            category: "ADVENTURE",
            dayOffset: 2,
            startTime: "09:00",
            endTime: "19:00",
            estimatedCost: 80,
          },
        ],
      },
    ],
    expenses: [
      {
        category: "TRANSPORT",
        description: "Flights + JR Pass",
        amount: 840,
        dateOffset: -7,
      },
      {
        category: "STAY",
        description: "Hotel Gracery Shinjuku",
        amount: 1650,
        dateOffset: -7,
        stopIndex: 0,
      },
      {
        category: "STAY",
        description: "Kyoto Machiya Ryokan",
        amount: 720,
        dateOffset: -2,
        stopIndex: 1,
      },
      {
        category: "FOOD",
        description: "Dining budget",
        amount: 680,
        dateOffset: -6,
      },
      {
        category: "ACTIVITY",
        description: "Entrance fees and tours",
        amount: 450,
        dateOffset: -5,
      },
      {
        category: "OTHER",
        description: "Souvenirs and shopping",
        amount: 180,
        dateOffset: -3,
      },
    ],
  },
  {
    ownerEmail: "emma.wilson@example.com",
    title: "Amalfi Coast Getaway",
    description: "Slow coastal days between Rome cliffs and lemon groves.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1533676802871-efaedc35b8cb?q=80&w=1200&auto=format&fit=crop",
    startOffset: 49,
    endOffset: 57,
    totalBudget: 3800,
    currency: "USD",
    visibility: "PUBLIC",
    status: "PLANNED",
    sharedWith: [{ email: "john.doe@example.com", permission: "VIEW" }],
    stops: [
      {
        placeAlias: "rome",
        arrivalOffset: 49,
        departureOffset: 52,
        activities: [
          {
            name: "Colosseum Guided Tour",
            category: "CULTURE",
            dayOffset: 1,
            startTime: "10:00",
            endTime: "13:00",
            estimatedCost: 35,
          },
          {
            name: "Trastevere Dinner Walk",
            category: "FOOD",
            dayOffset: 1,
            startTime: "19:30",
            endTime: "22:00",
            estimatedCost: 55,
          },
        ],
      },
      {
        placeAlias: "amalfi",
        arrivalOffset: 52,
        departureOffset: 57,
        notes: "Ferry from Salerno is faster than the coastal bus.",
        activities: [
          {
            name: "Path of the Gods Hike",
            category: "ADVENTURE",
            dayOffset: 1,
            startTime: "08:00",
            endTime: "13:00",
            estimatedCost: 0,
          },
          {
            name: "Limoncello Tasting",
            category: "CULTURE",
            dayOffset: 2,
            startTime: "17:00",
            endTime: "18:30",
            estimatedCost: 25,
          },
          {
            name: "Boat Day to Positano",
            category: "ADVENTURE",
            dayOffset: 3,
            startTime: "09:30",
            endTime: "17:00",
            estimatedCost: 70,
          },
        ],
      },
    ],
    expenses: [
      {
        category: "TRANSPORT",
        description: "Flights booked",
        amount: 520,
        dateOffset: -10,
      },
      {
        category: "STAY",
        description: "Trastevere B&B deposit",
        amount: 240,
        dateOffset: -10,
        stopIndex: 0,
      },
    ],
  },
  {
    ownerEmail: "raj.patel@example.com",
    title: "Spring in Paris",
    description: "A week of museums, bakeries and Seine walks.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1200&auto=format&fit=crop",
    startOffset: -139,
    endOffset: -132,
    totalBudget: 2800,
    currency: "USD",
    visibility: "PUBLIC",
    status: "COMPLETED",
    stops: [
      {
        placeAlias: "paris",
        arrivalOffset: -139,
        departureOffset: -132,
        activities: [
          {
            name: "Louvre Highlights Tour",
            category: "CULTURE",
            dayOffset: 1,
            startTime: "09:30",
            endTime: "13:00",
            estimatedCost: 22,
          },
          {
            name: "Montmartre Photo Walk",
            category: "SIGHTSEEING",
            dayOffset: 2,
            startTime: "15:00",
            endTime: "18:00",
            estimatedCost: 0,
          },
          {
            name: "Seine Sunset Cruise",
            category: "SIGHTSEEING",
            dayOffset: 3,
            startTime: "20:00",
            endTime: "21:30",
            estimatedCost: 18,
          },
          {
            name: "Versailles Day Trip",
            category: "CULTURE",
            dayOffset: 4,
            startTime: "08:30",
            endTime: "16:00",
            estimatedCost: 32,
          },
        ],
      },
    ],
    expenses: [
      {
        category: "STAY",
        description: "Le Marais Airbnb",
        amount: 900,
        dateOffset: -139,
        stopIndex: 0,
      },
      {
        category: "TRANSPORT",
        description: "Metro carnet + RER",
        amount: 45,
        dateOffset: -138,
        stopIndex: 0,
      },
      {
        category: "FOOD",
        description: "Cafe meals",
        amount: 210,
        dateOffset: -136,
        stopIndex: 0,
      },
      {
        category: "ACTIVITY",
        description: "Museum tickets",
        amount: 95,
        dateOffset: -137,
        stopIndex: 0,
      },
    ],
  },
  {
    ownerEmail: "john.doe@example.com",
    title: "Tokyo Neon Lights",
    description: "A neon-soaked week of izakayas, arcades and night walks.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1542051842920-87a4a9c680fb?q=80&w=1200&auto=format&fit=crop",
    startOffset: -311,
    endOffset: -304,
    totalBudget: 4250,
    currency: "USD",
    visibility: "PRIVATE",
    status: "COMPLETED",
    stops: [
      {
        placeAlias: "tokyo",
        arrivalOffset: -311,
        departureOffset: -304,
        activities: [
          {
            name: "Arrival at Narita Airport",
            category: "CUSTOM",
            dayOffset: 0,
            startTime: "14:30",
          },
          {
            name: "Hotel Check-In",
            category: "CUSTOM",
            dayOffset: 0,
            startTime: "17:00",
          },
          {
            name: "Omoide Yokocho Bar Hop",
            category: "NIGHTLIFE",
            dayOffset: 0,
            startTime: "19:30",
            endTime: "23:00",
            estimatedCost: 50,
          },
          {
            name: "Akihabara Arcade Night",
            category: "NIGHTLIFE",
            dayOffset: 1,
            startTime: "18:00",
            endTime: "22:00",
            estimatedCost: 30,
          },
          {
            name: "Golden Gai Crawl",
            category: "NIGHTLIFE",
            dayOffset: 2,
            startTime: "20:00",
            endTime: "23:30",
            estimatedCost: 60,
          },
        ],
      },
    ],
    expenses: [
      {
        category: "STAY",
        description: "Hotel Gracery Shinjuku",
        amount: 1650,
        dateOffset: -311,
        stopIndex: 0,
      },
      {
        category: "TRANSPORT",
        description: "Flights + Suica top-ups",
        amount: 840,
        dateOffset: -311,
      },
      {
        category: "FOOD",
        description: "Dining budget",
        amount: 680,
        dateOffset: -308,
      },
      {
        category: "ACTIVITY",
        description: "Arcades and events",
        amount: 450,
        dateOffset: -306,
      },
      {
        category: "OTHER",
        description: "Shopping",
        amount: 180,
        dateOffset: -305,
      },
    ],
  },
  {
    ownerEmail: "emma.wilson@example.com",
    title: "Relaxing in Bali",
    description: "Beach sunsets in Seminyak, rice terraces in Ubud.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=1200&auto=format&fit=crop",
    startOffset: -264,
    endOffset: -255,
    totalBudget: 2200,
    currency: "USD",
    visibility: "PUBLIC",
    status: "COMPLETED",
    sharedWith: [{ email: "mia.chen@example.com", permission: "VIEW" }],
    stops: [
      {
        placeAlias: "bali",
        arrivalOffset: -264,
        departureOffset: -260,
        notes: "Seminyak beach club stretch.",
        activities: [
          {
            name: "Sunset at Tanah Lot",
            category: "SIGHTSEEING",
            dayOffset: 1,
            startTime: "16:30",
            endTime: "19:00",
            estimatedCost: 5,
          },
          {
            name: "Surf Lesson Canggu",
            category: "ADVENTURE",
            dayOffset: 2,
            startTime: "08:00",
            endTime: "10:30",
            estimatedCost: 35,
          },
        ],
      },
      {
        placeAlias: "ubud",
        arrivalOffset: -260,
        departureOffset: -255,
        activities: [
          {
            name: "Tegallalang Rice Terrace Walk",
            category: "SIGHTSEEING",
            dayOffset: 1,
            startTime: "07:30",
            endTime: "10:00",
            estimatedCost: 3,
          },
          {
            name: "Monkey Forest Visit",
            category: "SIGHTSEEING",
            dayOffset: 1,
            startTime: "14:00",
            endTime: "16:00",
            estimatedCost: 6,
          },
          {
            name: "Balinese Cooking Class",
            category: "FOOD",
            dayOffset: 2,
            startTime: "09:00",
            endTime: "13:00",
            estimatedCost: 40,
          },
        ],
      },
    ],
    expenses: [
      {
        category: "STAY",
        description: "Villa stays",
        amount: 850,
        dateOffset: -264,
      },
      {
        category: "TRANSPORT",
        description: "Scooter rental",
        amount: 70,
        dateOffset: -262,
      },
      {
        category: "FOOD",
        description: "Warungs and cafes",
        amount: 320,
        dateOffset: -258,
      },
      {
        category: "ACTIVITY",
        description: "Tours and classes",
        amount: 90,
        dateOffset: -257,
      },
    ],
  },
  {
    ownerEmail: "raj.patel@example.com",
    title: "Rajasthan Road Trip",
    description: "Forts and havelis loop through Jaipur, Jodhpur and Udaipur.",
    startOffset: 75,
    endOffset: 90,
    totalBudget: 150000,
    currency: "INR",
    visibility: "PRIVATE",
    status: "DRAFT",
    stops: [
      {
        placeAlias: "jaipur",
        arrivalOffset: 75,
        departureOffset: 80,
        notes: "Pick up rental car on arrival.",
        activities: [
          {
            name: "Amber Fort Morning",
            category: "SIGHTSEEING",
            dayOffset: 1,
            startTime: "08:30",
            endTime: "12:00",
            estimatedCost: 500,
          },
          {
            name: "Hawa Mahal Photo Stop",
            category: "SIGHTSEEING",
            dayOffset: 1,
            startTime: "17:00",
            endTime: "18:00",
            estimatedCost: 200,
          },
        ],
      },
      {
        placeAlias: "jodhpur",
        arrivalOffset: 80,
        departureOffset: 85,
        activities: [
          {
            name: "Mehrangarh Fort Audio Tour",
            category: "CULTURE",
            dayOffset: 1,
            startTime: "09:00",
            endTime: "13:00",
            estimatedCost: 600,
          },
        ],
      },
      {
        placeAlias: "udaipur",
        arrivalOffset: 85,
        departureOffset: 90,
        activities: [
          {
            name: "Lake Pichola Boat Ride",
            category: "SIGHTSEEING",
            dayOffset: 1,
            startTime: "16:00",
            endTime: "18:00",
            estimatedCost: 700,
          },
        ],
      },
    ],
  },
];

const savedPlaceSeeds: Array<{ email: string; placeAlias: string }> = [
  { email: "john.doe@example.com", placeAlias: "santorini" },
  { email: "john.doe@example.com", placeAlias: "reykjavik" },
  { email: "emma.wilson@example.com", placeAlias: "banff" },
  { email: "emma.wilson@example.com", placeAlias: "santorini" },
  { email: "raj.patel@example.com", placeAlias: "reykjavik" },
  { email: "raj.patel@example.com", placeAlias: "banff" },
  { email: "mia.chen@example.com", placeAlias: "paris" },
  { email: "mia.chen@example.com", placeAlias: "bali" },
  { email: "mia.chen@example.com", placeAlias: "jaipur" },
];

async function main() {
  console.log("Clearing existing data...");
  await prisma.stopActivity.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.tripShare.deleteMany();
  await prisma.savedPlace.deleteMany();
  await prisma.stop.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.place.deleteMany();
  await prisma.user.deleteMany();

  console.log("Creating users...");
  const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, BCRYPT_ROUNDS);
  const usersByEmail = new Map<string, { id: string }>();
  for (const u of userSeeds) {
    const created = await prisma.user.create({
      data: { ...u, passwordHash },
    });
    usersByEmail.set(created.email, created);
  }

  console.log("Creating places...");
  const placesByAlias = new Map<string, { id: string }>();
  for (const p of placeSeeds) {
    const { alias, ...data } = p;
    const created = await prisma.place.create({ data });
    placesByAlias.set(alias, created);
  }

  console.log("Creating trips, stops, activities and expenses...");
  for (const t of tripSeeds) {
    const ownerId = usersByEmail.get(t.ownerEmail)!.id;
    const slugBase = t.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const trip = await prisma.trip.create({
      data: {
        userId: ownerId,
        title: t.title.slice(0, 50),
        description: t.description ?? null,
        coverImageUrl: t.coverImageUrl ?? null,
        startDate: day(t.startOffset),
        endDate: day(t.endOffset),
        totalBudget: t.totalBudget ?? null,
        currency: t.currency ?? "INR",
        visibility: t.visibility ?? "PRIVATE",
        shareSlug: slugBase,
        status: t.status ?? "DRAFT",
        stops: {
          create: t.stops.map((s, index) => ({
            placeId: placesByAlias.get(s.placeAlias)!.id,
            arrivalDate: day(s.arrivalOffset),
            departureDate: day(s.departureOffset),
            sortOrder: index,
            notes: s.notes ?? null,
            stopActivities: {
              create: (s.activities ?? []).map((a) => ({
                placeId: null,
                name: a.name.slice(0, 50),
                category: a.category ?? "CUSTOM",
                description: a.description ?? null,
                scheduledDate: day(s.arrivalOffset + (a.dayOffset ?? 0)),
                startTime: a.startTime ?? null,
                endTime: a.endTime ?? null,
                estimatedCost: a.estimatedCost ?? 0,
              })),
            },
          })),
        },
      },
      include: { stops: { orderBy: { sortOrder: "asc" }, include: { stopActivities: true } } },
    });

    if (t.expenses?.length) {
      await prisma.expense.createMany({
        data: t.expenses.map((e) => ({
          tripId: trip.id,
          stopId: e.stopIndex !== undefined ? trip.stops[e.stopIndex].id : null,
          category: e.category,
          description: e.description,
          amount: e.amount,
          currency: e.currency ?? "USD",
          date: day(e.dateOffset),
        })),
      });
    }

    if (t.sharedWith?.length) {
      await prisma.tripShare.createMany({
        data: t.sharedWith.map((share) => ({
          tripId: trip.id,
          sharedWithUserId: usersByEmail.get(share.email)!.id,
          permission: share.permission,
        })),
      });
    }

    console.log(`  ${trip.title}: ${trip.stops.length} stops`);
  }

  console.log("Creating saved places...");
  for (const s of savedPlaceSeeds) {
    await prisma.savedPlace.create({
      data: {
        userId: usersByEmail.get(s.email)!.id,
        placeId: placesByAlias.get(s.placeAlias)!.id,
      },
    });
  }

  const counts = {
    users: await prisma.user.count(),
    places: await prisma.place.count(),
    trips: await prisma.trip.count(),
    stops: await prisma.stop.count(),
    activities: await prisma.stopActivity.count(),
    expenses: await prisma.expense.count(),
    shares: await prisma.tripShare.count(),
    savedPlaces: await prisma.savedPlace.count(),
  };

  console.log("\nSeed complete!");
  console.table(counts);
  console.log("\nDemo login credentials (password for all users):");
  console.log(`  Password: ${DEMO_PASSWORD}`);
  console.log("  Emails:");
  for (const u of userSeeds) {
    console.log(`   - ${u.email}${u.role === "ADMIN" ? " (ADMIN)" : ""}`);
  }
  console.log("\nShared trip slugs:");
  for (const t of tripSeeds.filter((t) => t.visibility === "PUBLIC")) {
    console.log(`   - /shared/${t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
