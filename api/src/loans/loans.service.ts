import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { LoanStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateLoanDto } from "./dto/create-loan.dto";
import { UpdateLoanStatusDto } from "./dto/update-loan-status.dto";

@Injectable()
export class LoansService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLoanDto) {
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      throw new BadRequestException("endDate must be after startDate");
    }

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: dto.userId } });
      if (!user) {
        throw new NotFoundException(`User #${dto.userId} not found`);
      }

      const equipment = await tx.equipment.findUnique({
        where: { id: dto.equipmentId },
      });
      if (!equipment) {
        throw new NotFoundException(`Equipment #${dto.equipmentId} not found`);
      }

      if (equipment.availableQuantity < dto.quantity) {
        throw new BadRequestException(
          `Insufficient available quantity (${equipment.availableQuantity} available, requested ${dto.quantity})`,
        );
      }

      await tx.equipment.update({
        where: { id: equipment.id },
        data: {
          availableQuantity: {
            decrement: dto.quantity,
          },
        },
      });

      return tx.loan.create({
        data: {
          userId: dto.userId,
          equipmentId: dto.equipmentId,
          quantity: dto.quantity,
          startDate: start,
          endDate: end,
          reason: dto.reason,
          status: LoanStatus.PENDING,
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
          equipment: true,
        },
      });
    });
  }

  async findAll(status?: LoanStatus, userId?: number) {
    return this.prisma.loan.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(userId !== undefined ? { userId } : {}),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        equipment: true,
      },
      orderBy: { id: "desc" },
    });
  }

  async findOne(id: number) {
    const loan = await this.prisma.loan.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        equipment: true,
      },
    });
    if (!loan) {
      throw new NotFoundException(`Loan #${id} not found`);
    }
    return loan;
  }

  async updateStatus(id: number, dto: UpdateLoanStatusDto) {
    return this.prisma.$transaction(async (tx) => {
      const loan = await tx.loan.findUnique({ where: { id } });
      if (!loan) {
        throw new NotFoundException(`Loan #${id} not found`);
      }

      if (loan.status === dto.status) {
        return tx.loan.findUnique({
          where: { id },
          include: {
            user: {
              select: { id: true, name: true, email: true, role: true },
            },
            equipment: true,
          },
        });
      }

      const shouldRestoreStock =
        loan.status !== LoanStatus.RETURNED &&
        loan.status !== LoanStatus.REJECTED &&
        (dto.status === LoanStatus.RETURNED || dto.status === LoanStatus.REJECTED);

      if (shouldRestoreStock) {
        await tx.equipment.update({
          where: { id: loan.equipmentId },
          data: {
            availableQuantity: {
              increment: loan.quantity,
            },
          },
        });
      }

      return tx.loan.update({
        where: { id },
        data: { status: dto.status },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
          equipment: true,
        },
      });
    });
  }
}