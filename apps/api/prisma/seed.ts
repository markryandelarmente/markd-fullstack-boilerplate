import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { generateRandomString, hashPassword } from 'better-auth/crypto';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL must be set for seed');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  const password = process.env.SEED_ADMIN_PASSWORD?.trim();

  if (!email || !password) {
    console.log('Skipping admin seed: SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD is not set.');
    return;
  }

  await prisma.$transaction(async (tx) => {
    const adminUser = await tx.user.upsert({
      where: { email },
      update: {
        role: 'admin',
        name: 'Seed Admin',
      },
      create: {
        email,
        name: 'Seed Admin',
        role: 'admin',
        emailVerified: true,
      },
    });

    const hashedPassword = await hashPassword(password);
    const credentialAccount = await tx.account.findFirst({
      where: {
        userId: adminUser.id,
        providerId: 'credential',
      },
    });

    if (credentialAccount) {
      await tx.account.update({
        where: { id: credentialAccount.id },
        data: {
          accountId: adminUser.id,
          password: hashedPassword,
        },
      });
      return;
    }

    await tx.account.create({
      data: {
        id: generateRandomString(32),
        accountId: adminUser.id,
        providerId: 'credential',
        userId: adminUser.id,
        password: hashedPassword,
      },
    });
  });

  console.log(`Seeded admin user: ${email}`);
}

main()
  .catch((e: unknown) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
