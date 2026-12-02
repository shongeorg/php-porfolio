import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { AdminController } from "./admin/admin.controller";
import { AuthController } from "./auth/auth.controller";
import { PublicController } from "./public/public.controller";
import { AdminService } from "./auth/admin.service";
import { ActivityService } from "./activity/activity.service";
import { ProjectsService } from "./projects/projects.service";
import { SettingsService } from "./settings/settings.service";
import { GithubService } from "./github/github.service";
import { UploadsService } from "./uploads/uploads.service";
import { JwtService } from "./common/jwt.service";
import { SessionService } from "./common/session.service";
import { CsrfService } from "./common/csrf.service";

@Module({
  imports: [PrismaModule],
  controllers: [PublicController, AuthController, AdminController],
  providers: [
    JwtService,
    SessionService,
    CsrfService,
    SettingsService,
    ProjectsService,
    ActivityService,
    GithubService,
    UploadsService,
    AdminService,
  ],
})
export class AppModule {}
