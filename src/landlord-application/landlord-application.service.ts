import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateLandlordApplicationDto } from './dto/create-landlord-application.dto.js';
import { LandlordApplicationStatus } from '../generated/prisma/enums.js';

@Injectable()
export class LandlordApplicationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(applicantId: string, dto: CreateLandlordApplicationDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: applicantId },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.prisma.landlordApplication.findFirst({
      where: {
        applicant_id: applicantId,
        status: {
          in: [
            LandlordApplicationStatus.pending,
            LandlordApplicationStatus.approved,
          ],
        },
      },
      select: { id: true, status: true },
    });

    if (existing) {
      throw new ConflictException(
        existing.status === LandlordApplicationStatus.approved
          ? 'You are already approved as a landlord'
          : 'You already have a pending application',
      );
    }

    return this.prisma.landlordApplication.create({
      data: {
        business_name: dto.business_name,
        city: dto.city,
        phone: dto.phone,
        expected_listings: dto.expected_listings,
        document_url: dto.document_url,
        message: dto.message,
        applicant_id: applicantId,
      },
    });
  }
}
