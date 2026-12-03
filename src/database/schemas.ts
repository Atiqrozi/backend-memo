import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';
import { MemoStatus, Priority, Role } from '../common/domain';

@Schema({ timestamps: true, collection: 'users' })
export class User { @Prop({ required:true }) fullName!:string; @Prop({ required:true, unique:true, lowercase:true, trim:true }) username!:string; @Prop({ unique:true, sparse:true, lowercase:true }) email?:string; @Prop({ required:true, select:false }) passwordHash!:string; @Prop({ enum:Object.values(Role), required:true, index:true }) role!:Role; @Prop({ type:Types.ObjectId, ref:'Unit', index:true }) unitId?:Types.ObjectId; @Prop({ select:false }) signatureData?:string; @Prop({ default:true, index:true }) isActive!:boolean; @Prop({ select:false }) refreshTokenHash?:string; @Prop() lastLoginAt?:Date; }
export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);

@Schema({ timestamps:true, collection:'units' })
export class Unit { @Prop({ required:true, trim:true }) name!:string; @Prop({ required:true, unique:true, uppercase:true, trim:true }) code!:string; @Prop() description?:string; @Prop({ type:Types.ObjectId, ref:'User' }) headUserId?:Types.ObjectId; @Prop({ default:true, index:true }) isActive!:boolean; }
export const UnitSchema = SchemaFactory.createForClass(Unit);

@Schema({ timestamps:true, collection:'memos' })
export class Memo {
  @Prop({ unique:true, sparse:true, index:true }) memoNumber?:string;
  @Prop({ type:SchemaTypes.Mixed, default:{} }) numbering!:Record<string,unknown>;
  @Prop({ type:SchemaTypes.Mixed, required:true }) to!:Record<string,unknown>;
  @Prop({ type:Types.ObjectId, ref:'Unit', index:true }) fromUnitId?:Types.ObjectId;
  @Prop({ required:true }) fromUnitNameSnapshot!:string;
  @Prop({ type:Types.ObjectId, ref:'Unit' }) ccUnitId?:Types.ObjectId;
  @Prop() ccUnitNameSnapshot?:string;
  @Prop({ required:true, trim:true, index:'text' }) subject!:string;
  @Prop({ required:true }) memoDate!:Date;
  @Prop({ type:SchemaTypes.Mixed, required:true }) bodyDocument!:Record<string,unknown>;
  @Prop() bodyHtmlSnapshot?:string;
  @Prop({ type:[SchemaTypes.Mixed], default:[] }) signatories!:Record<string,unknown>[];
  @Prop({ type:[Types.ObjectId], ref:'MemoAttachment', default:[] }) attachmentIds!:Types.ObjectId[];
  @Prop({ type:Types.ObjectId, ref:'User', required:true, index:true }) creatorId!:Types.ObjectId;
  @Prop({ required:true }) creatorNameSnapshot!:string;
  @Prop({ enum:Object.values(MemoStatus), default:MemoStatus.DRAFT, index:true }) status!:MemoStatus;
  @Prop({ default:1 }) currentVersion!:number;
  @Prop() submittedAt?:Date;
  @Prop({ type:SchemaTypes.Mixed, default:{} }) sekhumReview!:Record<string,unknown>;
  @Prop() directorSubmittedAt?:Date;
  @Prop({ type:Types.ObjectId, ref:'MemoFile' }) finalPdfFileId?:Types.ObjectId;
  @Prop({ type:SchemaTypes.Mixed }) approvedSnapshot?:Record<string,unknown>;
}
export const MemoSchema = SchemaFactory.createForClass(Memo);
MemoSchema.index({ status:1, submittedAt:1 }); MemoSchema.index({ creatorId:1, createdAt:-1 }); MemoSchema.index({ fromUnitId:1, createdAt:-1 }); MemoSchema.index({ memoDate:-1 });

@Schema({ timestamps:true, collection:'memo_versions' })
export class MemoVersion { @Prop({ type:Types.ObjectId, ref:'Memo', required:true, index:true }) memoId!:Types.ObjectId; @Prop({ required:true }) version!:number; @Prop({ type:SchemaTypes.Mixed, required:true }) snapshot!:Record<string,unknown>; @Prop({ type:Types.ObjectId, ref:'User', required:true }) changedBy!:Types.ObjectId; @Prop({ required:true }) changeType!:string; @Prop() changeNote?:string; }
export const MemoVersionSchema = SchemaFactory.createForClass(MemoVersion);

@Schema({ timestamps:true, collection:'memo_attachments' })
export class MemoAttachment { @Prop({ type:Types.ObjectId, ref:'Memo', index:true }) memoId?:Types.ObjectId; @Prop({ required:true }) originalName!:string; @Prop({ required:true }) fileName!:string; @Prop({ required:true }) mimeType!:string; @Prop({ required:true }) size!:number; @Prop({ required:true }) imagekitFileId!:string; @Prop({ required:true }) imagekitUrl!:string; @Prop({ required:true }) imagekitPath!:string; @Prop({ type:Types.ObjectId, ref:'User', required:true }) uploadedBy!:Types.ObjectId; @Prop() deletedAt?:Date; }
export const MemoAttachmentSchema = SchemaFactory.createForClass(MemoAttachment);

@Schema({ timestamps:true, collection:'memo_files' })
export class MemoFile { @Prop({ type:Types.ObjectId, ref:'Memo', required:true, index:true }) memoId!:Types.ObjectId; @Prop({ required:true }) fileType!:string; @Prop({ required:true }) version!:number; @Prop({ required:true }) fileName!:string; @Prop({ default:'application/pdf' }) mimeType!:string; @Prop({ required:true }) size!:number; @Prop({ required:true }) imagekitFileId!:string; @Prop({ required:true }) imagekitUrl!:string; @Prop({ required:true }) imagekitPath!:string; @Prop({ type:Types.ObjectId, ref:'User', required:true }) generatedBy!:Types.ObjectId; @Prop({ required:true }) generatedAt!:Date; @Prop({ default:true }) isCurrent!:boolean; }
export const MemoFileSchema = SchemaFactory.createForClass(MemoFile);

@Schema({ timestamps:true, collection:'dispositions' })
export class Disposition { @Prop({ type:Types.ObjectId, ref:'Memo', required:true, index:true }) memoId!:Types.ObjectId; @Prop({ type:Types.ObjectId, ref:'User', required:true }) directorId!:Types.ObjectId; @Prop({ required:true }) instruction!:string; @Prop({ type:[SchemaTypes.Mixed], required:true }) recipients!:Record<string,unknown>[]; @Prop({ enum:Object.values(Priority), default:Priority.NORMAL }) priority!:Priority; @Prop() dueDate?:Date; @Prop({ enum:['ASSIGNED','IN_PROGRESS','COMPLETED'], default:'ASSIGNED' }) status!:string; }
export const DispositionSchema = SchemaFactory.createForClass(Disposition);
@Schema({ timestamps:{ createdAt:true, updatedAt:false }, collection:'disposition_updates' })
export class DispositionUpdate { @Prop({ type:Types.ObjectId, ref:'Disposition', required:true, index:true }) dispositionId!:Types.ObjectId; @Prop({ type:Types.ObjectId, ref:'User', required:true }) updatedBy!:Types.ObjectId; @Prop({ required:true }) note!:string; @Prop({ enum:['IN_PROGRESS','COMPLETED'], required:true }) progressStatus!:string; @Prop({ type:[Types.ObjectId], default:[] }) attachmentIds!:Types.ObjectId[]; }
export const DispositionUpdateSchema = SchemaFactory.createForClass(DispositionUpdate);

@Schema({ timestamps:{ createdAt:true, updatedAt:false }, collection:'memo_status_histories' })
export class MemoStatusHistory { @Prop({ type:Types.ObjectId, ref:'Memo', required:true, index:true }) memoId!:Types.ObjectId; @Prop() fromStatus?:string; @Prop({ required:true }) toStatus!:string; @Prop({ type:Types.ObjectId, ref:'User', required:true }) actorId!:Types.ObjectId; @Prop() note?:string; }
export const MemoStatusHistorySchema = SchemaFactory.createForClass(MemoStatusHistory);
@Schema({ timestamps:{ createdAt:true, updatedAt:false }, collection:'audit_logs' })
export class AuditLog { @Prop({ type:Types.ObjectId, ref:'User' }) actorId?:Types.ObjectId; @Prop({ required:true, index:true }) action!:string; @Prop({ required:true }) entityType!:string; @Prop({ type:Types.ObjectId }) entityId?:Types.ObjectId; @Prop({ type:SchemaTypes.Mixed }) metadata?:Record<string,unknown>; @Prop() ipAddress?:string; @Prop() userAgent?:string; }
export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
@Schema({ timestamps:true, collection:'notifications' })
export class Notification { @Prop({ type:Types.ObjectId, ref:'User', required:true, index:true }) userId!:Types.ObjectId; @Prop({ required:true }) type!:string; @Prop({ required:true }) title!:string; @Prop({ required:true }) message!:string; @Prop({ type:Types.ObjectId }) entityId?:Types.ObjectId; @Prop({ default:false }) isRead!:boolean; @Prop() readAt?:Date; }
export const NotificationSchema = SchemaFactory.createForClass(Notification);
@Schema({ collection:'number_counters', timestamps:true })
export class NumberCounter { @Prop({ required:true, unique:true }) key!:string; @Prop({ required:true, default:0 }) value!:number; }
export const NumberCounterSchema = SchemaFactory.createForClass(NumberCounter);

@Schema({ timestamps:true, collection:'outgoing_letters' })
export class OutgoingLetter {
  @Prop({ required:true, unique:true, index:true }) letterNumber!:string;
  @Prop({ required:true, trim:true }) recipient!:string;
  @Prop({ required:true, trim:true }) subject!:string;
  @Prop({ type:[{ type:Types.ObjectId, ref:'Unit' }], default:[] }) ccUnitIds!:Types.ObjectId[];
  @Prop({ type:[String], default:[] }) ccUnitNames!:string[];
  @Prop({ required:true }) body!:string;
  @Prop({ required:true }) letterDate!:Date;
  @Prop({ type:Types.ObjectId, ref:'User', required:true, index:true }) creatorId!:Types.ObjectId;
  @Prop({ required:true }) creatorNameSnapshot!:string;
  @Prop({ select:false }) signatureSnapshot?:string;
}
export const OutgoingLetterSchema = SchemaFactory.createForClass(OutgoingLetter);
OutgoingLetterSchema.index({ creatorId:1, createdAt:-1 });
