import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { Role } from '../generated/prisma/enums.js';
import { PrismaClient } from '../generated/prisma/client.js';

export const createAuth = (prisma: PrismaClient) =>
  betterAuth({
    emailAndPassword: { enabled: true },
    trustedOrigins: ['http://localhost:3000'],
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          default: Role.TENANT,
          input: false,
        },
      },
    },
  });
