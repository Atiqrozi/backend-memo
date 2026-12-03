import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OutgoingLetter, OutgoingLetterSchema, NumberCounter, NumberCounterSchema, Unit, UnitSchema, User, UserSchema } from '../../database/schemas';
import { AuthModule } from '../auth/auth.module';
import { PdfModule } from '../pdf/pdf.module';
import { OutgoingLettersController } from './outgoing-letters.controller';
import { OutgoingLettersService } from './outgoing-letters.service';

@Module({
  imports: [MongooseModule.forFeature([
    { name: OutgoingLetter.name, schema: OutgoingLetterSchema },
    { name: NumberCounter.name, schema: NumberCounterSchema },
    { name: Unit.name, schema: UnitSchema },
    { name: User.name, schema: UserSchema },
  ]), AuthModule, PdfModule],
  controllers: [OutgoingLettersController],
  providers: [OutgoingLettersService],
})
export class OutgoingLettersModule {}
