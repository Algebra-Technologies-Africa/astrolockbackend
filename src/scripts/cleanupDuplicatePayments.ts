// scripts/cleanupDuplicatePayments.ts

import { PrismaClient } from '../generated/prisma/index.js';

const prisma = new PrismaClient();

async function cleanupDuplicates() {
  console.log('🧹 Starting duplicate payment cleanup...');

  // Get all payments grouped by android_id and amount
  const allPayments = await prisma.payments.findMany({
    orderBy: { created_at: 'asc' }
  });

  const groupedPayments = new Map<string, any[]>();

  // Group by android_id + amount + similar timestamp
  allPayments.forEach(payment => {
    const key = `${payment.android_id}-${payment.amount}`;
    if (!groupedPayments.has(key)) {
      groupedPayments.set(key, []);
    }
    groupedPayments.get(key)!.push(payment);
  });

  let duplicatesFound = 0;
  let duplicatesDeleted = 0;

  for (const [key, payments] of groupedPayments) {
    if (payments.length > 1) {
      // Check if they're within 5 minutes of each other
      payments.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      
      const firstPayment = payments[0];
      const duplicates = payments.slice(1).filter(p => {
        const timeDiff = Math.abs(
          new Date(p.created_at).getTime() - new Date(firstPayment.created_at).getTime()
        );
        return timeDiff < 5 * 60 * 1000; // 5 minutes
      });

      if (duplicates.length > 0) {
        console.log(`\n🔍 Found ${duplicates.length} duplicates for ${key}`);
        console.log(`   Keeping: ${firstPayment.id} (${firstPayment.created_at})`);
        
        for (const dup of duplicates) {
          console.log(`   Deleting: ${dup.id} (${dup.created_at})`);
          await prisma.payments.delete({ where: { id: dup.id } });
          duplicatesDeleted++;
        }
        
        duplicatesFound += duplicates.length;
      }
    }
  }

  console.log(`\n✅ Cleanup complete:`);
  console.log(`   Duplicates found: ${duplicatesFound}`);
  console.log(`   Duplicates deleted: ${duplicatesDeleted}`);
  console.log(`   Total payments remaining: ${allPayments.length - duplicatesDeleted}`);
}

cleanupDuplicates()
  .catch(console.error)
  .finally(() => prisma.$disconnect());