import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import fastifyCookie from "@fastify/cookie";
import fastifyCors from "@fastify/cors";
import fastifyMultipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import { AppModule } from "./app.module";
import { ApiExceptionFilter } from "./common/api-exception.filter";
import { CORS_ORIGINS, MAX_UPLOAD_BYTES, PORT, PUBLIC_URL, UPLOADS_DIR } from "./config";

async function bootstrap(): Promise<void> {
  const adapter = new FastifyAdapter({ bodyLimit: MAX_UPLOAD_BYTES + 1024 * 1024 });
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, adapter);

  await app.register(fastifyCookie as never);
  await app.register(fastifyCors as never, {
    origin: CORS_ORIGINS,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  } as never);
  await app.register(fastifyMultipart as never, {
    limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 60 },
  } as never);
  await app.register(fastifyStatic as never, {
    root: UPLOADS_DIR,
    prefix: "/uploads/",
  } as never);

  app.useGlobalFilters(new ApiExceptionFilter());
  app.enableShutdownHooks();

  const config = new DocumentBuilder()
    .setTitle("Portfolio API")
    .setDescription("JSON API портфоліо: проєкти, налаштування, GitHub, адмінка.")
    .setVersion("5.0.0")
    .build();
  const document = SwaggerModule.createDocument(app, config);

  const instance = app.getHttpAdapter().getInstance();
  instance.get("/api/openapi", (_request, reply) => {
    void reply.header("content-type", "application/json; charset=utf-8").send(document);
  });

  await app.listen(PORT, "0.0.0.0");
  console.log(`Nest API:    ${PUBLIC_URL.replace(/\/+$/, "")} → http://localhost:${PORT}`);
  console.log(`API:         http://localhost:${PORT}/api/health`);
  console.log(`OpenAPI:     http://localhost:${PORT}/api/openapi`);
}

void bootstrap();
