import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks()
  const expressApp=app.getHttpAdapter().getInstance()
  expressApp.set('trust proxy',1)
  app.setGlobalPrefix('api')
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist:true
    })
  )
  const swaggerconfig=new DocumentBuilder()
  .setTitle('ERP')
  .setDescription('ERP platform for education centers')
  .setVersion('1.0.0')
  .build()
  const swaggerDocument=SwaggerModule.createDocument(app,swaggerconfig,{deepScanRoutes:true})
  SwaggerModule.setup('swagger',app,swaggerDocument,{
    useGlobalPrefix:true,
    customSiteTitle:'ERP EDUCATION',
    swaggerOptions:{
      persistAuthorization:true,
      displayRequestDuration:true
    }
  })
  const port=process.env.PORT ?? 4001
  await app.listen(port);
  console.log(`Backend on http://localhost:${port}/api`)
  console.log(`Swagger on http://localhost:${port}/api/swagger`)
}
bootstrap();
