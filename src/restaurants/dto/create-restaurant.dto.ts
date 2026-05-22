import { IsString, IsNumber, IsOptional, Min, Max, IsBoolean, IsIn, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateRestaurantDto {
  @IsString()
  @IsNotEmpty({ message: 'Tên nhà hàng không được để trống' })
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Địa chỉ không được để trống' })
  address: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.trim() || '')
  district?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.trim() || 'TP. Hồ Chí Minh')
  city?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsNumber()
  @Min(-90, { message: 'Vĩ độ phải từ -90 đến 90' })
  @Max(90, { message: 'Vĩ độ phải từ -90 đến 90' })
  latitude: number;

  @IsNumber()
  @Min(-180, { message: 'Kinh độ phải từ -180 đến 180' })
  @Max(180, { message: 'Kinh độ phải từ -180 đến 180' })
  longitude: number;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsString()
  @IsOptional()
  cuisineType?: string;

  @IsIn(['$', '$$', '$$$', '$$$$'])
  @IsOptional()
  priceRange?: '$' | '$$' | '$$$' | '$$$$';

  @IsString()
  @IsOptional()
  openingTime?: string;

  @IsString()
  @IsOptional()
  closingTime?: string;

  @IsBoolean()
  @IsOptional()
  isOpen?: boolean;
}
