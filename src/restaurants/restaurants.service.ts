import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Restaurant, RestaurantDocument } from './restaurant.schema';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000';

function transformRestaurant(restaurant: any): any {
  const obj = restaurant.toObject ? restaurant.toObject() : restaurant;
  if (obj.imageUrl && !obj.imageUrl.startsWith('http')) {
    obj.imageUrl = `${API_BASE_URL}${obj.imageUrl}`;
  }
  return obj;
}

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectModel(Restaurant.name) private restaurantModel: Model<RestaurantDocument>,
  ) {}

  async create(createDto: CreateRestaurantDto): Promise<Restaurant> {
    const restaurant = new this.restaurantModel(createDto);
    const saved = await restaurant.save();
    return transformRestaurant(saved);
  }

  async findAll(): Promise<Restaurant[]> {
    const restaurants = await this.restaurantModel.find().populate('reviews').exec();
    return restaurants.map(transformRestaurant);
  }

  async findOne(id: string): Promise<Restaurant> {
    const restaurant = await this.restaurantModel.findById(id).populate('reviews').exec();
    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${id} not found`);
    }
    return transformRestaurant(restaurant);
  }

  async findNearby(
    latitude: number,
    longitude: number,
    radiusKm: number = 5,
  ): Promise<Restaurant[]> {
    const latDelta = radiusKm / 111;
    const lonDelta = radiusKm / (111 * Math.cos(latitude * Math.PI / 180));

    const restaurants = await this.restaurantModel.find({
      latitude: { $gte: latitude - latDelta, $lte: latitude + latDelta },
      longitude: { $gte: longitude - lonDelta, $lte: longitude + lonDelta },
    }).populate('reviews').exec();
    return restaurants.map(transformRestaurant);
  }

  async update(id: string, updateDto: UpdateRestaurantDto): Promise<Restaurant> {
    const restaurant = await this.restaurantModel.findByIdAndUpdate(id, updateDto, { new: true }).exec();
    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${id} not found`);
    }
    return transformRestaurant(restaurant);
  }

  async remove(id: string): Promise<void> {
    const result = await this.restaurantModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Restaurant with ID ${id} not found`);
    }
  }

  async updateRating(id: string): Promise<void> {
    const restaurant = await this.restaurantModel.findById(id).populate('reviews').exec();
    if (restaurant && restaurant.reviews.length > 0) {
      const avgRating =
        (restaurant.reviews as any[]).reduce((sum, r) => sum + r.rating, 0) /
        restaurant.reviews.length;
      await this.restaurantModel.findByIdAndUpdate(id, {
        averageRating: Math.round(avgRating * 10) / 10,
        reviewCount: restaurant.reviews.length,
      });
    }
  }

  async addReview(restaurantId: string, reviewId: Types.ObjectId): Promise<void> {
    await this.restaurantModel.findByIdAndUpdate(restaurantId, {
      $push: { reviews: reviewId },
    });
  }
}
