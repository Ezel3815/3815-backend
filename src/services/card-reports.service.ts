import {
    BadRequestException,
    HttpException,
    HttpStatus,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import { User } from "@prisma/client";
import { PrismaService } from "nestjs-prisma";
import { CreateCardReportDto } from "src/dtos/card-reports/create-card-report.dto";
import { UpdateCardReportDto } from "src/dtos/card-reports/update-card-report.dto";
import { FindQueryDto } from "src/dtos/find-query.dto";

/** A student can send at most this many reports per rolling 24 hours (anti-spam). */
const MAX_REPORTS_PER_DAY = 30;

/** Cards store small HTML; the dashboard only needs a readable one-line preview. */
function previewText(data: any, side: "front" | "back"): string {
    const raw = data?.[side]?.text;
    if (typeof raw !== "string") return "";
    return raw
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]*>/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 200);
}

@Injectable()
export class CardReportsService {
    constructor(private prismaService: PrismaService) {}

    /** Student side: send a note about a card. */
    async create(user: User, dto: CreateCardReportDto) {
        const note = dto.note.trim();
        if (!note) throw new BadRequestException("The note is empty");

        const card = await this.prismaService.card.findUnique({
            where: { id: dto.card_id },
            select: { id: true, deck_id: true, type: true, data: true },
        });
        if (!card) throw new NotFoundException("Card not found");

        const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const recent = await this.prismaService.cardReport.count({
            where: { user_id: user.id, created_at: { gte: since } },
        });
        if (recent >= MAX_REPORTS_PER_DAY) {
            throw new HttpException(
                "Too many reports today, please try again tomorrow",
                HttpStatus.TOO_MANY_REQUESTS,
            );
        }

        const report = await this.prismaService.cardReport.create({
            data: {
                user_id: user.id,
                card_id: card.id,
                deck_id: card.deck_id,
                note,
                // What the student saw when they reported it (the card may be edited later).
                card_snapshot: { type: card.type, data: card.data } as any,
            },
            select: { id: true, created_at: true },
        });
        return report;
    }

    /** Dashboard side: list reports with user, deck and card text attached. */
    async read(findQueryDto: FindQueryDto) {
        const where = findQueryDto.filter ?? {};
        const [reports, count] = await Promise.all([
            this.prismaService.cardReport.findMany({
                skip: findQueryDto.skip,
                take: findQueryDto.limit,
                where,
                orderBy: findQueryDto.sort ?? { created_at: "desc" },
            }),
            this.prismaService.cardReport.count({ where }),
        ]);

        const userIds = [...new Set(reports.map((r) => r.user_id))];
        const deckIds = [
            ...new Set(reports.map((r) => r.deck_id).filter((x): x is number => x != null)),
        ];
        const cardIds = [...new Set(reports.map((r) => r.card_id))];

        const [users, decks, cards] = await Promise.all([
            this.prismaService.user.findMany({
                where: { id: { in: userIds } },
                select: { id: true, name: true, email: true },
            }),
            this.prismaService.deck.findMany({
                where: { id: { in: deckIds } },
                select: { id: true, title: true },
            }),
            this.prismaService.card.findMany({
                where: { id: { in: cardIds } },
                select: { id: true, data: true },
            }),
        ]);
        const userById = new Map(users.map((u) => [u.id, u]));
        const deckById = new Map(decks.map((d) => [d.id, d]));
        const cardById = new Map(cards.map((c) => [c.id, c]));

        const data = reports.map((r) => {
            const live = cardById.get(r.card_id);
            const shown = (live?.data ?? (r.card_snapshot as any)?.data) as any;
            return {
                id: r.id,
                note: r.note,
                status: r.status,
                created_at: r.created_at,
                card_id: r.card_id,
                deck_id: r.deck_id,
                card_exists: !!live,
                user_name: userById.get(r.user_id)?.name ?? "",
                user_email: userById.get(r.user_id)?.email ?? "",
                deck_title: r.deck_id != null ? (deckById.get(r.deck_id)?.title ?? "") : "",
                // Current text if the card still exists, otherwise what it said when reported.
                card_front: previewText(shown, "front"),
                card_back: previewText(shown, "back"),
            };
        });

        return { count, data };
    }

    async update(id: number, dto: UpdateCardReportDto) {
        const existing = await this.prismaService.cardReport.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException("Report not found");
        return await this.prismaService.cardReport.update({
            where: { id },
            data: { ...(dto.status ? { status: dto.status } : {}) },
        });
    }

    async delete(id: number) {
        const existing = await this.prismaService.cardReport.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException("Report not found");
        await this.prismaService.cardReport.delete({ where: { id } });
        return { id };
    }
}
