import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { Exclude } from 'class-transformer';

export enum UserRole {
  SUPER_ADMIN = 'superadmin',
  ADMIN = 'admin',
  MEMBER = 'member',
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  @IsEmail()
  email: string;

  @Prop({ required: true })
  @IsNotEmpty()
  @MinLength(6)
  @Exclude()
  password: string;

  @Prop({ required: true })
  @IsString()
  name: string;

  @Prop({ type: String, enum: UserRole, default: UserRole.MEMBER })
  @IsEnum(UserRole)
  role: UserRole;

  @Prop({ default: '' })
  @IsOptional()
  @IsString()
  avatar: string;
}

export type UserDocument = User & Document;
export const UserSchema = SchemaFactory.createForClass(User);
