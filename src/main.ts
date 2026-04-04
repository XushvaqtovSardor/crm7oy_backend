import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet'
import compression from 'compression'
import { json, urlencoded } from 'express';
import rateLimit from 'express-rate-limit'
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks()

  const expressApp = app.getHttpAdapter().getInstance()
  expressApp.set('trust proxy', 1)

  app.use(helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false
  }))

  app.use(
    compression({
      threshold: 1024,
      level: 6
    })
  )
  app.use(json({ limit: '300kb' }))
  app.use(urlencoded({ extended: true, limit: '300kb' }))

  app.setGlobalPrefix('api')
  const globalLimiter=rateLimit({
    windowMs:60*1000,
    max:Number(process.env.RATE_LIMIT_MAX ?? 300),
    standardHeaders: 'draft-8',
    legacyHeaders:false,
    message:{
      statusCode: 429,
      message: 'Sorovlar soni meyoridan oshdi birozdan song qayta urining'
    },
    skip:(req)=> req.path.includes('/docs')
  })
  app.use(globalLimiter)

  const authLimiter=rateLimit({
    windowMs:10*60*1000,
    max:Number(process.env.AUTH_RATE_LIMIT_MAX ?? 20),
    standardHeaders:'draft-8',
    legacyHeaders:false,
    keyGenerator:(req)=>{
      const email=String((req.body as {email? :string})?.email || 'anonymous')
        .trim()
        .toLowerCase()
      return `${req.ip}:${email}`
    },
    skipSuccessfulRequests:true,
    message:{
      statusCode : 429,
      message : 'Kirish urinishlari juda kop. Birozdan keyin qayta urinish'
    }
  })
  app.use('api/v1/auth/login',authLimiter)

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted:true,
      transform:true,
      transformOptions:{
        enableImplicitConversion:true
      }
    })
  )
  app.useGlobalFilters(new AllExceptionsFilter())
  app.useGlobalInterceptors(new Transform)
  const swaggerconfig = new DocumentBuilder()
    .setTitle('ERP')
    .setDescription('ERP platform for education centers')
    .setVersion('1.0.0')
    .build()
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerconfig, { deepScanRoutes: true })
  SwaggerModule.setup('swagger', app, swaggerDocument, {
    useGlobalPrefix: true,
    customSiteTitle: 'ERP EDUCATION',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true
    }
  })
  const port = process.env.PORT ?? 4001
  await app.listen(port);
  console.log(`Backend on http://localhost:${port}/api`)
  console.log(`Swagger on http://localhost:${port}/api/swagger`)
}
bootstrap();
