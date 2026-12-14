import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ConfigService } from '@nestjs/config';
import { Role } from '../generated/prisma/enums.js';
import { createAuth } from '../lib/auth.js';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async seedAdmin() {
    const name = this.config.getOrThrow<string>('ADMIN_NAME');
    const email = this.config
      .getOrThrow<string>('ADMIN_EMAIL')
      .trim()
      .toLowerCase();
    const password = this.config.getOrThrow<string>('ADMIN_PASSWORD');

    if (password.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters');
    }

    const auth = createAuth(this.prisma);

    const existing = await this.prisma.user.findUnique({ where: { email } });

    if (!existing) {
      await auth.api.signUpEmail({ body: { name, email, password } });
    }

    await this.prisma.user.update({
      where: { email },
      data: {
        role: Role.ADMIN,
        emailVerified: true,
      },
    });

    this.logger.log(
      existing
        ? `Admin ${email} already existed, role/status/verified ensured`
        : `Admin ${email} created`,
    );
  }
}
