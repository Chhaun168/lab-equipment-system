import { EquipmentService } from "./equipment.service";
import { CreateEquipmentDto } from "./dto/create-equipment.dto";
import { UpdateEquipmentDto } from "./dto/update-equipment.dto";
export declare class EquipmentController {
    private readonly equipmentService;
    constructor(equipmentService: EquipmentService);
    create(dto: CreateEquipmentDto): Promise<{
        name: string;
        id: number;
        createdAt: Date;
        category: string;
        description: string;
        totalQuantity: number;
        availableQuantity: number;
    }>;
    findAll(category?: string, search?: string): Promise<{
        name: string;
        id: number;
        createdAt: Date;
        category: string;
        description: string;
        totalQuantity: number;
        availableQuantity: number;
    }[]>;
    findOne(id: number): Promise<{
        name: string;
        id: number;
        createdAt: Date;
        category: string;
        description: string;
        totalQuantity: number;
        availableQuantity: number;
    }>;
    update(id: number, dto: UpdateEquipmentDto): Promise<{
        name: string;
        id: number;
        createdAt: Date;
        category: string;
        description: string;
        totalQuantity: number;
        availableQuantity: number;
    }>;
    remove(id: number): Promise<{
        name: string;
        id: number;
        createdAt: Date;
        category: string;
        description: string;
        totalQuantity: number;
        availableQuantity: number;
    }>;
}
