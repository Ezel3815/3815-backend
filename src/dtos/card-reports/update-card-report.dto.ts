import { IsIn, IsOptional } from "class-validator";

export const CARD_REPORT_STATUSES = ["OPEN", "DONE"] as const;

export class UpdateCardReportDto {
    @IsOptional()
    @IsIn(CARD_REPORT_STATUSES as unknown as string[])
    status?: (typeof CARD_REPORT_STATUSES)[number];
}
