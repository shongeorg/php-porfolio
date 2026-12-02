import { Controller, Get, Post, Req } from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import {
  THEMES,
  loginSchema,
  themeSchema,
  zodErrors,
  type SessionData,
  type Theme,
} from "@portfolio/contracts";
import { AdminService } from "./admin.service";
import { ActivityService } from "../activity/activity.service";
import { CsrfService } from "../common/csrf.service";
import { SessionService } from "../common/session.service";
import { JwtService } from "../common/jwt.service";
import { SettingsService } from "../settings/settings.service";
import { ApiException, csrfFailed, unauthorized } from "../common/api.exception";
import { formString, readForm, safePath } from "../common/helpers";
import { THEME_COOKIE } from "../config";

@Controller("api")
export class AuthController {
  constructor(
    private readonly admins: AdminService,
    private readonly activity: ActivityService,
    private readonly csrf: CsrfService,
    private readonly sessions: SessionService,
    private readonly jwt: JwtService,
    private readonly settings: SettingsService,
  ) {}

  private async resolveTheme(request: FastifyRequest): Promise<Theme> {
    const cookie = request.cookies?.[THEME_COOKIE];
    if (cookie && (THEMES as readonly string[]).includes(cookie)) return cookie as Theme;
    const saved = await this.settings.get("theme", "system");
    return (THEMES as readonly string[]).includes(saved) ? (saved as Theme) : "system";
  }

  @Get("session")
  async session(@Req() request: FastifyRequest): Promise<SessionData> {
    const admin = await this.sessions.currentAdmin(request);
    return {
      admin,
      csrfToken: this.csrf.token(request),
      theme: await this.resolveTheme(request),
    };
  }

  @Post("auth/login")
  async login(@Req() request: FastifyRequest): Promise<{ token: string; admin: { id: number; username: string }; next: string }> {
    const form = await readForm(request);
    if (!this.csrf.verify(request, form.get("_csrf"))) csrfFailed();

    const parsed = loginSchema.safeParse({
      username: formString(form, "username"),
      password: formString(form, "password"),
    });
    if (!parsed.success) {
      const errors = zodErrors(parsed.error);
      throw new ApiException(422, "validation", errors.join(" "), errors);
    }

    const admin = await this.admins.checkCredentials(parsed.data.username, parsed.data.password);
    if (!admin) {
      await this.activity.log(parsed.data.username || "guest", "Невдалий вхід", "auth", null, "невірні дані");
      throw new ApiException(401, "invalid_credentials", "Невірний логін або пароль.");
    }

    await this.activity.log(admin.username, "Вхід", "auth", admin.id, "успішно");
    return {
      token: this.jwt.createToken(admin),
      admin: { id: admin.id, username: admin.username },
      next: safePath(formString(form, "next", "/admin"), "/admin"),
    };
  }

  @Post("auth/logout")
  async logout(@Req() request: FastifyRequest): Promise<{ ok: true; notice: string }> {
    const admin = await this.sessions.currentAdmin(request);
    if (!admin) unauthorized();
    const form = await readForm(request);
    if (!this.csrf.verify(request, form.get("_csrf"))) csrfFailed();
    await this.activity.log(admin.username, "Вихід", "auth", admin.id, "сесію завершено");
    return { ok: true, notice: "Ти вийшов з акаунта." };
  }

  @Post("theme")
  async theme(@Req() request: FastifyRequest): Promise<{ theme: Theme; next: string }> {
    const form = await readForm(request);
    if (!this.csrf.verify(request, form.get("_csrf"))) csrfFailed();

    const parsed = themeSchema.safeParse({
      theme: formString(form, "theme"),
      next: formString(form, "next", "/"),
    });
    if (!parsed.success) {
      throw new ApiException(422, "validation", zodErrors(parsed.error).join(" "));
    }

    const next = safePath(parsed.data.next, "/");
    await this.activity.log("guest", "Зміна теми", "theme", null, parsed.data.theme);
    return { theme: parsed.data.theme, next };
  }
}
