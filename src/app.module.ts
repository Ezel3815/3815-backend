import {
    MiddlewareConsumer,
    Module,
    NestMiddleware,
    NestModule,
} from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { PrismaModule } from "nestjs-prisma";
import { AuthController } from "./controllers/auth.controller";
import { AuthService } from "./services/auth.service";
import { JwtModule } from "@nestjs/jwt";
import { JwtConstant } from "./constants/jwt.constant";
import { UsersController } from "./controllers/users.controller";
import { UsersService } from "./services/users.service";
import { AuthMiddleware } from "./middlewares/auth.middleware";
import { EmailService } from "./services/email.service";
import { CodesController } from "./controllers/codes.controller";
import { DecksController } from "./controllers/decks.controller";
import { CodesService } from "./services/codes.service";
import { DecksService } from "./services/decks.service";
import { DecksCardsController } from "./controllers/decks-cards.controller";
import { DecksCardsService } from "./services/decks-cards.service";
import { MediaController } from "./controllers/media.controller";
import { MediaService } from "./services/media.service";
import { ImageRestoreController } from "./controllers/image-restore.controller";
import { ServeStaticModule } from "@nestjs/serve-static";
import { join } from "path";
import { MosaicController } from "./controllers/mosaic.controller";
import { MosaicService } from "./mosaic/mosaic.service";
import { McqController } from "./controllers/mcq.controller";
import { McqAdminController } from "./controllers/mcq-admin.controller";
import { McqService } from "./mcq/mcq.service";
import { NotificationsController } from "./controllers/notifications.controller";
import { BackupController } from "./controllers/backup.controller";
import { BackupService } from "./services/backup.service";
import { PipelineController } from "./pipeline/pipeline.controller";
import { Models3dController } from "./models3d/models3d.controller";
import { Models3dService } from "./models3d/models3d.service";
import { PipelineService } from "./pipeline/pipeline.service";
import { AnalyticsController } from "./analytics/analytics.controller";
import { AnalyticsService } from "./analytics/analytics.service";
import { AiController } from "./ai/ai.controller";
import { AiService } from "./ai/ai.service";
import { QuizService } from "./ai/quiz.service";
import { PaymentsService } from "./ai/payments.service";
import { NotificationsService } from "./services/notifications.service";
import { CardReportsController } from "./controllers/card-reports.controller";
import { CardReportsService } from "./services/card-reports.service";

@Module({
    imports: [
        PrismaModule,
        JwtModule.register({
            secret: JwtConstant.secret,
        }),
        ServeStaticModule.forRoot({
            rootPath: join(__dirname, "..", "..", "public"),
            serveRoot: "/public/",
        }),
    ],
    controllers: [
        AppController,
        AuthController,
        UsersController,
        CodesController,
        DecksController,
        DecksCardsController,
        MediaController,
        Models3dController,
        ImageRestoreController,
        MosaicController,
        McqController,
        McqAdminController,
        NotificationsController,
        BackupController,
        PipelineController,
        AnalyticsController,
        AiController,
        CardReportsController,
    ],
    providers: [
        AppService,
        AuthService,
        UsersService,
        EmailService,
        CodesService,
        Models3dService,
        DecksService,
        DecksCardsService,
        MediaService,
        MosaicService,
        McqService,
        NotificationsService,
        PipelineService,
        AnalyticsService,
        AiService,
        QuizService,
        PaymentsService,
        BackupService,
        CardReportsService,
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(AuthMiddleware).forRoutes("*");
    }
}
