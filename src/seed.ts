import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Restaurant } from './restaurants/restaurant.schema';

const SAMPLE_RESTAURANTS = [
  {
    name: 'Phở Hàng Bè',
    address: '14 Hàng Bè, Quận 1, TP.HCM',
    latitude: 10.7701,
    longitude: 106.7053,
    imageUrl: 'https://images.unsplash.com/photo-1583224964978-2257b960c3d3?w=400',
    cuisineType: 'Vietnamese',
    openingTime: '06:00',
    closingTime: '21:00',
    isOpen: true,
    averageRating: 4.5,
    reviewCount: 128,
  },
  {
    name: 'Bún Chả Hương Liên',
    address: '24 Lê Văn Hưu, Quận 1, TP.HCM',
    latitude: 10.7755,
    longitude: 106.6982,
    imageUrl: 'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?w=400',
    cuisineType: 'Vietnamese',
    openingTime: '11:00',
    closingTime: '21:00',
    isOpen: true,
    averageRating: 4.8,
    reviewCount: 256,
  },
  {
    name: 'Bánh Mì Huỳnh Hoa',
    address: '26 Lê Thị Riêng, Quận 1, TP.HCM',
    latitude: 10.7695,
    longitude: 106.6912,
    imageUrl: 'https://images.unsplash.com/photo-1600688640154-9619e002df30?w=400',
    cuisineType: 'Vietnamese',
    openingTime: '17:00',
    closingTime: '23:00',
    isOpen: true,
    averageRating: 4.6,
    reviewCount: 342,
  },
  {
    name: 'Cơm Tấm Kiều Giang',
    address: '339 Nguyễn Trãi, Quận 1, TP.HCM',
    latitude: 10.7632,
    longitude: 106.6876,
    imageUrl: 'https://images.unsplash.com/photo-1569058242567-93de6f36f8eb?w=400',
    cuisineType: 'Vietnamese',
    openingTime: '06:30',
    closingTime: '20:30',
    isOpen: true,
    averageRating: 4.3,
    reviewCount: 89,
  },
  {
    name: 'Bún Bò Huế Ba Ghiền',
    address: '18 Nguyễn Huệ, Quận 1, TP.HCM',
    latitude: 10.7726,
    longitude: 106.7038,
    imageUrl: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400',
    cuisineType: 'Vietnamese',
    openingTime: '06:00',
    closingTime: '14:00',
    isOpen: false,
    averageRating: 4.2,
    reviewCount: 167,
  },
  {
    name: 'Cà Phê Trung Nguyên',
    address: '45 Đồng Khởi, Quận 1, TP.HCM',
    latitude: 10.7786,
    longitude: 106.6993,
    imageUrl: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=400',
    cuisineType: 'Coffee',
    openingTime: '07:00',
    closingTime: '22:00',
    isOpen: true,
    averageRating: 4.4,
    reviewCount: 203,
  },
  {
    name: 'Quán Ăn Ngon',
    address: '123 Nguyễn Huệ, Quận 1, TP.HCM',
    latitude: 10.7715,
    longitude: 106.7019,
    imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400',
    cuisineType: 'Vietnamese',
    openingTime: '10:00',
    closingTime: '22:00',
    isOpen: true,
    averageRating: 4.0,
    reviewCount: 156,
  },
  {
    name: 'Lẩu Cá Kèo Ông Già',
    address: '88 Đinh Tiên Hoàng, Quận 1, TP.HCM',
    latitude: 10.7803,
    longitude: 106.7098,
    imageUrl: 'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=400',
    cuisineType: 'Seafood',
    openingTime: '16:00',
    closingTime: '23:00',
    isOpen: true,
    averageRating: 4.7,
    reviewCount: 98,
  },
];

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const restaurantModel: Model<Restaurant> = app.get(getModelToken(Restaurant.name));

  await restaurantModel.deleteMany({});
  await restaurantModel.insertMany(SAMPLE_RESTAURANTS);

  console.log(`✅ Seeded ${SAMPLE_RESTAURANTS.length} restaurants`);
  await app.close();
}

seed();
