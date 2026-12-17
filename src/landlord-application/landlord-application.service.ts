import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateLandlordApplicationDto } from './dto/create-landlord-application.dto.js';
import { LandlordApplicationStatus } from '../generated/prisma/enums.js';
import { RejectLandlordApplicationDto } from './dto/reject-landlord-application.dto.js';

@Injectable()
export class LandlordApplicationService {
  constructor(private readonly prisma: PrismaService) {}

  // Create a new landlord application by a user.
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

  // Find all landlord applications (admin only).
  findAll() {
    return this.prisma.landlordApplication.findMany({
      orderBy: { created_at: 'desc' },
    });
  }

  // Find the most recent landlord application of the logged-in user.
  findMine(applicantId: string) {
    this.prisma.landlordApplication.findFirst({
      where: { applicant_id: applicantId },
      orderBy: { created_at: 'desc' },
    });
  }

  // Find a specific landlord application by ID (admin only).
  async findOne(id: string) {
    const application = await this.prisma.landlordApplication.findUnique({
      where: { id },
    });
    if (!application) {
      throw new NotFoundException('Application not found');
    }
    return application;
  }

  async approve(id: string, adminId: string) {
    const application = await this.findOne(id); // throws 404 if missing
    this.assertPending(application.status);

    const [updated] = await this.prisma.$transaction([
      this.prisma.landlordApplication.update({
        where: { id },
        data: {
          status: LandlordApplicationStatus.approved,
          reviewed_by_id: adminId,
        },
      }),
      // promote the applicant (adjust to your user model)
      this.prisma.user.update({
        where: { id: application.applicant_id },
        data: { role: 'LANDLORD' },
      }),
    ]);

    return updated;
  }

  async reject(id: string, adminId: string, dto: RejectLandlordApplicationDto) {
    const application = await this.findOne(id);
    this.assertPending(application.status);

    return this.prisma.landlordApplication.update({
      where: { id },
      data: {
        status: LandlordApplicationStatus.rejected,
        reviewed_by_id: adminId,
        rejection_reason: dto.rejection_reason,
      },
    });
  }

  async cancelMine(applicantId: string) {
    const application = await this.prisma.landlordApplication.findFirst({
      where: {
        applicant_id: applicantId,
        status: LandlordApplicationStatus.pending,
      },
      select: { id: true },
    });

    if (!application) {
      throw new NotFoundException('You have no pending application to cancel');
    }

    return this.prisma.landlordApplication.update({
      where: { id: application.id },
      data: { status: LandlordApplicationStatus.cancelled },
    });
  }

  private assertPending(status: LandlordApplicationStatus) {
    if (status !== LandlordApplicationStatus.pending) {
      throw new BadRequestException(`Application is already ${status}`);
    }
  }
}
