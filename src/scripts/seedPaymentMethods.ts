import { PrismaClient } from './src/generated/prisma/index.js';

const prisma = new PrismaClient();

async function main() {
  const paymentMethods = [
    {
      name: "Ecocash",
      type: "mobile_money",
      description: "Mobile money payment via Ecocash",
    },
    {
      name: "OneMoney",
      type: "mobile_money",
      description: "Mobile money payment via OneMoney",
    },
    {
      name: "Visa Card",
      type: "bank_card",
      description: "Payment via Visa Card",
    },
    {
      name: "MasterCard",
      type: "bank_card",
      description: "Payment via MasterCard",
    }
  ];

  for (const method of paymentMethods) {
    // Check if method already exists
    const exists = await prisma.payment_methods.findFirst({
      where: { name: method.name }
    });

    if (!exists) {
      await prisma.payment_methods.create({ data: method });
      console.log(`Created payment method: ${method.name}`);
    } else {
      console.log(`Payment method already exists: ${method.name}`);
    }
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
