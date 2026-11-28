import { IsInt, IsString, MaxLength, MinLength } from "class-validator";

export class CreateCardReportDto {
    @IsInt()
    card_id: number;

    /** What is wrong with the card (or any note the student wants to send). */
    @IsString()
    @MinLength(1)
    @MaxLength(1000)
    note: string;
}
