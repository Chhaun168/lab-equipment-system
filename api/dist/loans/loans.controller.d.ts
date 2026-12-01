import { LoanStatus } from "@prisma/client";
import { LoansService } from "./loans.service";
import { CreateLoanDto } from "./dto/create-loan.dto";
import { UpdateLoanStatusDto } from "./dto/update-loan-status.dto";
export declare class LoansController {
    private readonly loansService;
    constructor(loansService: LoansService);
    create(dto: CreateLoanDto): Promise<{
        user: {
            name: string;
            email: string;
            role: import("@prisma/client").$Enums.Role;
            id: number;
        };
        equipment: {
            name: string;
            id: number;
            createdAt: Date;
            category: string;
            description: string;
            totalQuantity: number;
            availableQuantity: number;
        };
    } & {
        id: number;
        createdAt: Date;
        userId: number;
        equipmentId: number;
        quantity: number;
        startDate: Date;
        endDate: Date;
        reason: string;
        status: import("@prisma/client").$Enums.LoanStatus;
    }>;
    findAll(status?: LoanStatus, userId?: string): Promise<({
        user: {
            name: string;
            email: string;
            role: import("@prisma/client").$Enums.Role;
            id: number;
        };
        equipment: {
            name: string;
            id: number;
            createdAt: Date;
            category: string;
            description: string;
            totalQuantity: number;
            availableQuantity: number;
        };
    } & {
        id: number;
        createdAt: Date;
        userId: number;
        equipmentId: number;
        quantity: number;
        startDate: Date;
        endDate: Date;
        reason: string;
        status: import("@prisma/client").$Enums.LoanStatus;
    })[]>;
    findOne(id: number): Promise<{
        user: {
            name: string;
            email: string;
            role: import("@prisma/client").$Enums.Role;
            id: number;
        };
        equipment: {
            name: string;
            id: number;
            createdAt: Date;
            category: string;
            description: string;
            totalQuantity: number;
            availableQuantity: number;
        };
    } & {
        id: number;
        createdAt: Date;
        userId: number;
        equipmentId: number;
        quantity: number;
        startDate: Date;
        endDate: Date;
        reason: string;
        status: import("@prisma/client").$Enums.LoanStatus;
    }>;
    updateStatus(id: number, dto: UpdateLoanStatusDto): Promise<({
        user: {
            name: string;
            email: string;
            role: import("@prisma/client").$Enums.Role;
            id: number;
        };
        equipment: {
            name: string;
            id: number;
            createdAt: Date;
            category: string;
            description: string;
            totalQuantity: number;
            availableQuantity: number;
        };
    } & {
        id: number;
        createdAt: Date;
        userId: number;
        equipmentId: number;
        quantity: number;
        startDate: Date;
        endDate: Date;
        reason: string;
        status: import("@prisma/client").$Enums.LoanStatus;
    }) | null>;
}
