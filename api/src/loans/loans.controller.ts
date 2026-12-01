import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { LoanStatus } from "@prisma/client";
import { LoansService } from "./loans.service";
import { CreateLoanDto } from "./dto/create-loan.dto";
import { UpdateLoanStatusDto } from "./dto/update-loan-status.dto";

@Controller("loans")
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Post()
  create(@Body() dto: CreateLoanDto) {
    return this.loansService.create(dto);
  }

  @Get()
  findAll(
    @Query("status") status?: LoanStatus,
    @Query("userId") userId?: string,
  ) {
    const parsedUserId = userId !== undefined ? Number(userId) : undefined;
    return this.loansService.findAll(
      status,
      parsedUserId !== undefined && !Number.isNaN(parsedUserId) ? parsedUserId : undefined,
    );
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.loansService.findOne(id);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateLoanStatusDto,
  ) {
    return this.loansService.updateStatus(id, dto);
  }
}