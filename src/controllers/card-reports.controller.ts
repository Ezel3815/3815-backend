import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Put,
    Query,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { User } from "@prisma/client";
import { DAuth } from "src/decorators/auth.decorator";
import { DRole } from "src/decorators/role.decorator";
import { DUser } from "src/decorators/user.decorator";
import { CreateCardReportDto } from "src/dtos/card-reports/create-card-report.dto";
import { UpdateCardReportDto } from "src/dtos/card-reports/update-card-report.dto";
import { FindQueryDto } from "src/dtos/find-query.dto";
import { CardReportsService } from "src/services/card-reports.service";

@ApiTags("Card reports")
@Controller("card-reports")
export class CardReportsController {
    constructor(private service: CardReportsService) {}

    /** Mobile app: any logged-in student sends a note about a card. */
    @DAuth()
    @Post("")
    async create(@DUser() user: User, @Body() dto: CreateCardReportDto) {
        return await this.service.create(user, dto);
    }

    /** Dashboard (admin only). */
    @DRole()
    @Get("")
    async read(@Query() findQueryDto: FindQueryDto) {
        return await this.service.read(findQueryDto);
    }

    @DRole()
    @Put(":id")
    async update(
        @Param("id", ParseIntPipe) id: number,
        @Body() dto: UpdateCardReportDto,
    ) {
        return await this.service.update(id, dto);
    }

    @DRole()
    @Delete(":id")
    async delete(@Param("id", ParseIntPipe) id: number) {
        return await this.service.delete(id);
    }
}
