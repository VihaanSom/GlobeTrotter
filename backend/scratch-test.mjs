import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testQueries() {
  console.log('Testing admin queries...');
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    console.log('1. Counts...');
    const [totalUsers, totalTrips, tripsLast30Days, newUsersLast30Days] =
      await Promise.all([
        prisma.user.count(),
        prisma.trip.count(),
        prisma.trip.count({
          where: {
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
        prisma.user.count({
          where: {
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
      ]);
    console.log('Counts result:', { totalUsers, totalTrips, tripsLast30Days, newUsersLast30Days });

    console.log('2. Stop groupBy...');
    const stopGroups = await prisma.stop.groupBy({
      by: ["placeId"],
      _count: {
        placeId: true,
      },
      orderBy: {
        _count: {
          placeId: "desc",
        },
      },
      take: 5,
    });
    console.log('Stop groups:', stopGroups);

    console.log('3. Activity groupBy...');
    const activityGroups = await prisma.stopActivity.groupBy({
      by: ["name"],
      _count: {
        name: true,
      },
      orderBy: {
        _count: {
          name: "desc",
        },
      },
      take: 5,
    });
    console.log('Activity groups:', activityGroups);

    console.log('4. Active users...');
    const activeTripUsers = await prisma.trip.findMany({
      where: {
        OR: [
          { createdAt: { gte: thirtyDaysAgo } },
          { updatedAt: { gte: thirtyDaysAgo } },
        ],
      },
      select: { userId: true },
      distinct: ["userId"],
    });
    console.log('Active trip users:', activeTripUsers);

    console.log('All queries succeeded!');
  } catch (err) {
    console.error('FAILED QUERY ERROR:', err);
  } finally {
    await prisma.$disconnect();
  }
}

testQueries();
