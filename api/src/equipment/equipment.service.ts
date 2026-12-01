import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateEquipmentDto } from "./dto/create-equipment.dto";
import { UpdateEquipmentDto } from "./dto/update-equipment.dto";

@Injectable()
export class EquipmentService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEquipmentDto) {
    return this.prisma.equipment.create({
      data: {
        name: dto.name,
        category: dto.category,
        description: dto.description ?? "",
        totalQuantity: dto.totalQuantity,
        availableQuantity: dto.totalQuantity,
      },
    });
  }

  async findAll(category?: string, search?: string) {
    return this.prisma.equipment.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(search
          ? {
              name: {
                contains: search,
                mode: "insensitive",
              },
            }
          : {}),
      },
      orderBy: { id: "asc" },
    });
  }

  async findOne(id: number) {
    const item = await this.prisma.equipment.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException(`Equipment #${id} not found`);
    }
    return item;
  }

  async update(id: number, dto: UpdateEquipmentDto) {
    const current = await this.findOne(id);
    const loanedOut = current.totalQuantity - current.availableQuantity;

    let nextTotal = current.totalQuantity;
    let nextAvailable = current.availableQuantity;

    if (dto.totalQuantity !== undefined) {
      if (dto.totalQuantity < loanedOut) {
        throw new BadRequestException(
          `Cannot set totalQuantity (${dto.totalQuantity}) below currently loaned quantity (${loanedOut})`,
        );
      }
      nextTotal = dto.totalQuantity;
      nextAvailable = dto.totalQuantity - loanedOut;
    }

    return this.prisma.equipment.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        totalQuantity: nextTotal,
        availableQuantity: nextAvailable,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.equipment.delete({
      where: { id },
    });
  }
}