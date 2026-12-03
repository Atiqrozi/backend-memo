import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';
import { validateEnvironment } from './config/env.validation';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { UnitsModule } from './modules/units/units.module';
import { MemosModule } from './modules/memos/memos.module';
import { SekhumModule } from './modules/sekhum/sekhum.module';
import { DirectorModule } from './modules/director/director.module';
import { DispositionsModule } from './modules/dispositions/dispositions.module';
import { FilesModule } from './modules/files/files.module';
import { AuditModule } from './modules/audit/audit.module';
import { OutgoingLettersModule } from './modules/outgoing-letters/outgoing-letters.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env', validate: validateEnvironment }),
    MongooseModule.forRootAsync({ imports:[ConfigModule], inject:[ConfigService], useFactory:(config:ConfigService)=>({ uri:config.getOrThrow<string>('MONGODB_URI') }) }), ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    AuthModule, UsersModule, UnitsModule, MemosModule, SekhumModule, DirectorModule,
    DispositionsModule, FilesModule, AuditModule, OutgoingLettersModule],
})
export class AppModule {}
