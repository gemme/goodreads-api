import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createReviewDto: CreateReviewDto, @Request() req: any) {
    return this.reviewsService.create(createReviewDto, req.user._id);
  }

  @Get()
  findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('bookId') bookId?: string,
    @Query('userId') userId?: string,
  ) {
    return this.reviewsService.findAll(
      parseInt(page),
      parseInt(limit),
      bookId,
      userId,
    );
  }

  @Get('book/:bookId')
  getBookReviews(
    @Param('bookId') bookId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.reviewsService.getBookReviews(
      bookId,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get('user/:userId')
  getUserReviews(
    @Param('userId') userId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.reviewsService.getUserReviews(
      userId,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
    @Request() req: any,
  ) {
    return this.reviewsService.update(id, updateReviewDto, req.user._id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @Request() req: any) {
    return this.reviewsService.remove(id, req.user._id);
  }

  @Post(':id/like')
  @UseGuards(JwtAuthGuard)
  likeReview(@Param('id') id: string, @Request() req: any) {
    return this.reviewsService.likeReview(id, req.user._id);
  }

  @Post(':id/dislike')
  @UseGuards(JwtAuthGuard)
  dislikeReview(@Param('id') id: string, @Request() req: any) {
    return this.reviewsService.dislikeReview(id, req.user._id);
  }
}
