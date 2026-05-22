import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RestaurantDocument = Restaurant & Document;

@Schema({ timestamps: true })
export class Restaurant {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  address: string;

  @Prop({ default: '' })
  district: string;

  @Prop({ default: 'TP. Hồ Chí Minh' })
  city: string;

  @Prop({ default: '' })
  phone: string;

  @Prop({ required: true })
  latitude: number;

  @Prop({ required: true })
  longitude: number;

  @Prop({ default: '' })
  imageUrl: string;

  @Prop({ default: 0 })
  averageRating: number;

  @Prop({ default: 0 })
  reviewCount: number;

  @Prop({ default: 'Vietnamese' })
  cuisineType: string;

  @Prop({ type: String, enum: ['$', '$$', '$$$', '$$$$'], default: '$$' })
  priceRange: '$' | '$$' | '$$$' | '$$$$';

  @Prop({ type: String, default: '09:00' })
  openingTime: string;

  @Prop({ type: String, default: '22:00' })
  closingTime: string;

  @Prop({ default: false })
  isOpen: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Review' }], default: [] })
  reviews: Types.ObjectId[];
}

export const RestaurantSchema = SchemaFactory.createForClass(Restaurant);

RestaurantSchema.index({ latitude: 1, longitude: 1 });
RestaurantSchema.index({ district: 1 });
RestaurantSchema.index({ cuisineType: 1 });
