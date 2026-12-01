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
exports.LoansService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let LoansService = class LoansService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const start = new Date(dto.startDate);
        const end = new Date(dto.endDate);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
            throw new common_1.BadRequestException("endDate must be after startDate");
        }
        return this.prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({ where: { id: dto.userId } });
            if (!user) {
                throw new common_1.NotFoundException(`User #${dto.userId} not found`);
            }
            const equipment = await tx.equipment.findUnique({
                where: { id: dto.equipmentId },
            });
            if (!equipment) {
                throw new common_1.NotFoundException(`Equipment #${dto.equipmentId} not found`);
            }
            if (equipment.availableQuantity < dto.quantity) {
                throw new common_1.BadRequestException(`Insufficient available quantity (${equipment.availableQuantity} available, requested ${dto.quantity})`);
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
                    status: client_1.LoanStatus.PENDING,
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
    async findAll(status, userId) {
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
    async findOne(id) {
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
            throw new common_1.NotFoundException(`Loan #${id} not found`);
        }
        return loan;
    }
    async updateStatus(id, dto) {
        return this.prisma.$transaction(async (tx) => {
            const loan = await tx.loan.findUnique({ where: { id } });
            if (!loan) {
                throw new common_1.NotFoundException(`Loan #${id} not found`);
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
            const shouldRestoreStock = loan.status !== client_1.LoanStatus.RETURNED &&
                loan.status !== client_1.LoanStatus.REJECTED &&
                (dto.status === client_1.LoanStatus.RETURNED || dto.status === client_1.LoanStatus.REJECTED);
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
};
exports.LoansService = LoansService;
exports.LoansService = LoansService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LoansService);
//# sourceMappingURL=loans.service.js.map