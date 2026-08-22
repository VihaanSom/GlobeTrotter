const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const trip = await prisma.trip.findUnique({
    where: { id: '5cfe3548-4936-45ef-9a03-e519b2810ea6' }
  });
  console.log(JSON.stringify(trip, null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
