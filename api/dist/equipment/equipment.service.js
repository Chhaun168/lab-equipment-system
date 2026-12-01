"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EquipmentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let EquipmentService = class EquipmentService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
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
    async findAll(category, search) {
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
    async findOne(id) {
        const item = await this.prisma.equipment.findUnique({
            where: { id },
        });
        if (!item) {
            throw new common_1.NotFoundException(`Equipment #${id} not found`);
        }
        return item;
    }
    async update(id, dto) {
        const current = await this.findOne(id);
        const loanedOut = current.totalQuantity - current.availableQuantity;
        let nextTotal = current.totalQuantity;
        let nextAvailable = current.availableQuantity;
        if (dto.totalQuantity !== undefined) {
            if (dto.totalQuantity < loanedOut) {
                throw new common_1.BadRequestException(`Cannot set totalQuantity (${dto.totalQuantity}) below currently loaned quantity (${loanedOut})`);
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
    async remove(id) {
        await this.findOne(id);
        return this.prisma.equipment.delete({
            where: { id },
        });
    }
};
exports.EquipmentService = EquipmentService;
exports.EquipmentService = EquipmentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], EquipmentService);
//# sourceMappingURL=equipment.service.js.map