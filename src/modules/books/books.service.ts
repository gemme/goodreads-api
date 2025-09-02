import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Book, BookDocument } from '../../schemas/book.schema';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(@InjectModel(Book.name) private bookModel: Model<BookDocument>) {}

  async create(createBookDto: CreateBookDto): Promise<Book> {
    const book = new this.bookModel(createBookDto);
    return book.save();
  }

  async findAll(page: number = 1, limit: number = 10): Promise<Book[]> {
    const skip = (page - 1) * limit;
    return this.bookModel
      .find({ isActive: true })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async findOne(id: string): Promise<Book> {
    const book = await this.bookModel.findById(id);
    if (!book || !book.isActive) {
      throw new NotFoundException('Book not found');
    }
    return book;
  }

  async update(id: string, updateBookDto: UpdateBookDto): Promise<Book> {
    const book = await this.bookModel.findByIdAndUpdate(id, updateBookDto, {
      new: true,
    });
    if (!book || !book.isActive) {
      throw new NotFoundException('Book not found');
    }
    return book;
  }

  async remove(id: string): Promise<Book> {
    const book = await this.bookModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true },
    );
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    return book;
  }

  async search(
    query: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<Book[]> {
    const skip = (page - 1) * limit;
    return this.bookModel
      .find({
        isActive: true,
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { author: { $regex: query, $options: 'i' } },
          { authors: { $in: [new RegExp(query, 'i')] } },
          { genres: { $in: [new RegExp(query, 'i')] } },
        ],
      })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async findByGenre(
    genre: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<Book[]> {
    const skip = (page - 1) * limit;
    return this.bookModel
      .find({
        isActive: true,
        genres: { $in: [new RegExp(genre, 'i')] },
      })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async findByAuthor(
    author: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<Book[]> {
    const skip = (page - 1) * limit;
    return this.bookModel
      .find({
        isActive: true,
        $or: [
          { author: { $regex: author, $options: 'i' } },
          { authors: { $in: [new RegExp(author, 'i')] } },
        ],
      })
      .skip(skip)
      .limit(limit)
      .exec();
  }
}
