import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { Public } from '../auth/decorators/public.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/user.schema';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Public()
  @Post()
  create(@Body() createDto: CreateReviewDto, @Request() req: any) {
    if (!req.user) {
      throw new ForbiddenException('You must be logged in to write a review');
    }
    return this.reviewsService.create(createDto, req.user);
  }

  @Public()
  @Get()
  findAll() {
    return this.reviewsService.findAll();
  }

  @Public()
  @Get('restaurant/:restaurantId')
  findByRestaurant(@Param('restaurantId') restaurantId: string) {
    return this.reviewsService.findByRestaurant(restaurantId);
  }

  @Public()
  @Get('pending')
  findPending() {
    return this.reviewsService.findPending();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Public()
  @Post(':id/view')
  incrementView(@Param('id') id: string) {
    return this.reviewsService.incrementViewCount(id);
  }

  @Public()
  @Post(':id/like')
  likeReview(@Param('id') id: string) {
    return this.reviewsService.likeReview(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @Post(':id/approve')
  approveReview(@Param('id') id: string) {
    return this.reviewsService.approve(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateDto: UpdateReviewDto, @Request() req: any) {
    const isAdmin = req.user?.role === UserRole.ADMIN || req.user?.role === UserRole.SUPER_ADMIN;
    await this.reviewsService.verifyOwnership(id, req.user.userId, isAdmin);
    return this.reviewsService.update(id, updateDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req: any) {
    const isAdmin = req.user?.role === UserRole.ADMIN || req.user?.role === UserRole.SUPER_ADMIN;
    await this.reviewsService.verifyOwnership(id, req.user.userId, isAdmin);
    return this.reviewsService.remove(id);
  }
}
