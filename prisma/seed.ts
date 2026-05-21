import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const cities = [
  { name: "Maputo", province: "Maputo City", lat: -25.9655, lng: 32.5832 },
  { name: "Beira", province: "Sofala", lat: -19.8436, lng: 34.8389 },
  { name: "Quelimane", province: "Zambézia", lat: -17.8786, lng: 36.8883 },
  { name: "Xai-Xai", province: "Gaza", lat: -25.0519, lng: 33.6442 },
  { name: "Chimoio", province: "Manica", lat: -19.1164, lng: 33.4833 },
  { name: "Nampula", province: "Nampula", lat: -15.1165, lng: 39.2666 },
];

async function main() {
  await prisma.appConfig.upsert({
    where: { id: "default" },
    create: { id: "default", brandPrimary: "FloodGuard", brandSecondary: "Mozambique" },
    update: {},
  });

  await prisma.notification.deleteMany();
  await prisma.familyMember.deleteMany();
  await prisma.familyGroup.deleteMany();
  await prisma.emergencyRequest.deleteMany();
  await prisma.blackoutReport.deleteMany();
  await prisma.floodReport.deleteMany();
  await prisma.weatherData.deleteMany();
  await prisma.shelter.deleteMany();
  await prisma.safeZone.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.create({
    data: {
      id: "demo-local-user",
      displayName: "Demo responder",
      safeStatus: "SAFE",
      shareLocation: true,
      emergencyContacts: [
        { name: "INS Mozambique", phone: "+258 82 000 0000" },
        { name: "Local Ward", phone: "+258 84 000 0000" },
      ],
    },
  });

  const now = new Date();

  for (const c of cities) {
    await prisma.weatherData.create({
      data: {
        province: c.province,
        district: c.name,
        recordedAt: now,
        temperature: 26 + Math.random() * 6,
        humidity: 55 + Math.random() * 25,
        rainfallMm: Math.random() * 45,
        windSpeed: 8 + Math.random() * 35,
        lightningProb: Math.random() * 0.35,
      },
    });

    await prisma.shelter.create({
      data: {
        name: `${c.name} Central Shelter`,
        province: c.province,
        lat: c.lat + 0.02,
        lng: c.lng + 0.02,
        capacity: 800 + Math.floor(Math.random() * 400),
        occupied: 120 + Math.floor(Math.random() * 200),
        accessibility: "Wheelchair ramp, generator backup",
        hospital: false,
      },
    });

    await prisma.shelter.create({
      data: {
        name: `${c.name} Provincial Hospital Zone`,
        province: c.province,
        lat: c.lat - 0.015,
        lng: c.lng - 0.01,
        capacity: 450,
        occupied: 310,
        accessibility: "Ambulance bay, ICU surge tents",
        hospital: true,
      },
    });

    await prisma.safeZone.create({
      data: {
        name: `${c.name} elevated evacuation corridor`,
        province: c.province,
        lat: c.lat + 0.04,
        lng: c.lng - 0.03,
        radiusKm: 6,
        description: "Marked corridor toward inland high-ground staging areas.",
      },
    });
  }

  await prisma.alert.createMany({
    data: [
      {
        title: "Elevated flood risk — Buzi corridor",
        body: "River gauge trending upward; localized inundation possible within 24h.",
        type: "flood",
        severity: "high",
        province: "Sofala",
        district: "Beira",
        lat: -19.85,
        lng: 34.85,
        active: true,
        metadata: {
          rainfallMm: 120,
          riverLevelM: 6.8,
          etaHours: 18,
        },
      },
      {
        title: "Tropical disturbance monitoring — Mozambique Channel",
        body: "Maritime lows consolidating; maritime alerts issued for coastal districts.",
        type: "cyclone",
        severity: "moderate",
        province: "Inhambane",
        district: "Maxixe",
        lat: -23.87,
        lng: 35.39,
        active: true,
        metadata: {
          category: "TD",
          windKmh: 85,
          landfallEtaHours: 42,
        },
      },
      {
        title: "Grid instability — northern feeders",
        body: "Transformer maintenance overlapping storm surge exposure window.",
        type: "blackout",
        severity: "moderate",
        province: "Nampula",
        district: "Nampula",
        lat: -15.12,
        lng: 39.27,
        active: true,
        metadata: {
          transformersAffected: 3,
          restorationEtaHours: 9,
        },
      },
      {
        title: "Community drill — Maputo resilience week",
        body: "Practice evacuation timings; SMS simulation enabled for subscribed devices.",
        type: "broadcast",
        severity: "info",
        province: "Maputo City",
        district: "Maputo",
        lat: -25.97,
        lng: 32.58,
        active: true,
      },
    ],
  });

  await prisma.floodReport.create({
    data: {
      userId: "demo-local-user",
      category: "drainage",
      title: "Blocked drainage near Mercado central",
      description: "Storm drain clogged — pooling waist-deep after 40mm rainfall.",
      severity: "high",
      lat: -25.974,
      lng: 32.572,
    },
  });

  await prisma.blackoutReport.create({
    data: {
      userId: "demo-local-user",
      description: "Partial feeder outage affecting three quarters — audible transformer trip.",
      severity: "major",
      lat: -19.835,
      lng: 34.841,
      estimatedRestore: "~6 hours",
    },
  });

  console.log("Seed completed.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
