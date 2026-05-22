import { NestFactory } from '@nestjs/core';
import { ValidationPipe, HttpException } from '@nestjs/common';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';
import { UserRole } from './users/user.schema';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import * as express from 'express';
import { existsSync, mkdirSync } from 'fs';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const uploadDir = join(process.cwd(), 'uploads', 'restaurants');
  if (!existsSync(uploadDir)) {
    mkdirSync(uploadDir, { recursive: true });
  }

  // Serve static files for uploads - files in back-end/uploads/ at /uploads/ URL
  app.use('/uploads', express.static(join(process.cwd(), 'uploads'), {
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
    },
  }));

  // Increase body size limits for JSON
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  const usersService = app.get(UsersService);
  const superAdminEmail = process.env.SUPERADMIN_EMAIL || 'admin@foodreview.com';
  const superAdminPassword = process.env.SUPERADMIN_PASSWORD || 'admin123';
  const superAdminName = process.env.SUPERADMIN_NAME || 'Super Admin';

  const existingSuperAdmin = await usersService.findByEmail(superAdminEmail);
  if (!existingSuperAdmin) {
    await usersService.create({
      email: superAdminEmail,
      password: superAdminPassword,
      name: superAdminName,
      role: UserRole.SUPER_ADMIN,
    });
    console.log(`\n  Super Admin created:`);
    console.log(`    Email:    ${superAdminEmail}`);
    console.log(`    Password: ${superAdminPassword}`);
    console.log(`  (Change these via env vars: SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD, SUPERADMIN_NAME)\n`);
  }

  // Enable CORS for frontend
  app.enableCors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  });

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      forbidNonWhitelisted: false,
      exceptionFactory: (errors) => {
        const messages = errors.map((error) => {
          const constraints = error.constraints;
          if (constraints) {
            return Object.values(constraints).join(', ');
          }
          return `Trường '${error.property}' không hợp lệ`;
        });
        return new HttpException(
          {
            statusCode: 400,
            message: messages,
            error: 'Validation Failed',
          },
          400,
        );
      },
    }),
  );

  const port = process.env.PORT || 5000;
  await app.listen(port);
  console.log(`🚀 Backend running on http://localhost:${port}`);
  console.log(`📁 Upload directory: ${uploadDir}`);
}
bootstrap();
