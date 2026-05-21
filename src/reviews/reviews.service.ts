import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { RestaurantsService } from '../restaurants/restaurants.service';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    private readonly restaurantsService: RestaurantsService,
  ) {}

  async create(createDto: CreateReviewDto): Promise<Review> {
    const review = new this.reviewModel(createDto);
    const saved = await review.save();

    // Link review to restaurant
    const restaurant = await this.restaurantsService.findOne(createDto.restaurantId);
    if (!restaurant.reviews.includes(saved._id as any)) {
      await this.restaurantsService.addReview(createDto.restaurantId, saved._id as any);
    }

    // Update restaurant rating
    await this.restaurantsService.updateRating(createDto.restaurantId);

    return saved;
  }

  async findAll(): Promise<Review[]> {
    return this.reviewModel.find().sort({ createdAt: -1 }).exec();
  }

  async findByRestaurant(restaurantId: string): Promise<Review[]> {
    return this.reviewModel
      .find({ restaurantId: new Types.ObjectId(restaurantId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Review> {
    const review = await this.reviewModel.findById(id).exec();
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }
    return review;
  }

  async update(id: string, updateDto: UpdateReviewDto): Promise<Review> {
    const review = await this.reviewModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    // Update restaurant rating
    await this.restaurantsService.updateRating(review.restaurantId.toString());
    return review;
  }

  async remove(id: string): Promise<void> {
    const review = await this.reviewModel.findById(id).exec();
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    const restaurantId = review.restaurantId.toString();
    await this.reviewModel.findByIdAndDelete(id).exec();

    // Update restaurant rating
    await this.restaurantsService.updateRating(restaurantId);
  }

  async incrementViewCount(id: string): Promise<Review> {
    return this.reviewModel
      .findByIdAndUpdate(id, { $inc: { viewCount: 1 } }, { new: true })
      .exec() as Promise<Review>;
  }

  async likeReview(id: string): Promise<Review> {
    return this.reviewModel
      .findByIdAndUpdate(id, { $inc: { likeCount: 1 } }, { new: true })
      .exec() as Promise<Review>;
  }
}
