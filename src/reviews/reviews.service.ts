import { Injectable, NotFoundException, Inject, forwardRef, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { UsersService } from '../users/users.service';

export interface AuthUser {
  userId: string;
  email: string;
  role: string;
}

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    private readonly restaurantsService: RestaurantsService,
    @Inject(forwardRef(() => UsersService)) private usersService: UsersService,
  ) {}

  async create(createDto: CreateReviewDto, user: AuthUser): Promise<ReviewDocument> {
    const dbUser = await this.usersService.findById(user.userId);
    if (!dbUser) {
      throw new NotFoundException('User not found');
    }

    const review = new this.reviewModel({
      ...createDto,
      userId: user.userId,
      userName: dbUser.name,
      isApproved: false,
    });
    const saved = await review.save();

    return saved;
  }

  async findAll(includeUnapproved = false): Promise<Review[]> {
    const query = includeUnapproved ? {} : { isApproved: true };
    return this.reviewModel.find(query).sort({ createdAt: -1 }).exec();
  }

  async findByRestaurant(restaurantId: string, includeUnapproved = false): Promise<Review[]> {
    const query: Record<string, unknown> = { restaurantId: new Types.ObjectId(restaurantId) };
    if (!includeUnapproved) query.isApproved = true;
    return this.reviewModel.find(query).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Review> {
    const review = await this.reviewModel.findById(id).exec();
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }
    return review;
  }

  async findPending(): Promise<Review[]> {
    return this.reviewModel.find({ isApproved: false }).sort({ createdAt: -1 }).exec();
  }

  async approve(id: string): Promise<Review> {
    const review = await this.reviewModel.findByIdAndUpdate(
      id,
      { isApproved: true },
      { new: true },
    ).exec();
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }
    await this.restaurantsService.updateRating(review.restaurantId.toString());
    return review;
  }

  async update(id: string, updateDto: UpdateReviewDto): Promise<Review> {
    const review = await this.reviewModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }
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
    await this.restaurantsService.updateRating(restaurantId);
  }

  async verifyOwnership(reviewId: string, userId: string, isAdmin = false): Promise<void> {
    const review = await this.reviewModel.findById(reviewId).exec();
    if (!review) {
      throw new NotFoundException('Review not found');
    }
    if (isAdmin) return;
    if (review.userId !== userId) {
      throw new ForbiddenException('You can only modify your own reviews');
    }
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
