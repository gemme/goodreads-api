import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { BooksService } from '../modules/books/books.service';
import axios from 'axios';

interface OpenLibraryBook {
  title: string;
  author_name?: string[];
  isbn?: string[];
  subject?: string[];
  description?: string | { value: string };
  publisher?: string[];
  publish_date?: string;
  number_of_pages?: number;
  language?: string[];
  cover_i?: number;
  key: string;
}

interface OpenLibrarySearchResult {
  docs: OpenLibraryBook[];
  num_found: number;
}

class BookSeeder {
  private booksService: BooksService;
  private processedBooks = 0;
  private successfulInserts = 0;
  private errors = 0;

  constructor(booksService: BooksService) {
    this.booksService = booksService;
  }

  async seedBooks(targetCount: number = 4000): Promise<void> {
    console.log(`🚀 Starting to seed ${targetCount} books...`);

    // Popular book search queries to get diverse books
    const searchQueries = [
      'fiction',
      'fantasy',
      'science fiction',
      'mystery',
      'romance',
      'thriller',
      'biography',
      'history',
      'self help',
      'business',
      'technology',
      'cooking',
      'travel',
      'health',
      'psychology',
      'philosophy',
      'religion',
      'art',
      'music',
      'sports',
      'politics',
      'economics',
      'mathematics',
      'physics',
      'chemistry',
      'biology',
    ];

    let totalBooksProcessed = 0;

    for (const query of searchQueries) {
      if (totalBooksProcessed >= targetCount) break;

      console.log(`\n📚 Searching for books with query: "${query}"`);
      const booksFromQuery = await this.searchBooks(
        query,
        Math.min(50, targetCount - totalBooksProcessed),
      );

      for (const bookData of booksFromQuery) {
        try {
          await this.createBook(bookData);
          totalBooksProcessed++;

          if (totalBooksProcessed >= targetCount) break;
        } catch (error) {
          console.error(
            `❌ Error creating book: ${error instanceof Error ? error.message : 'Unknown error'}`,
          );
          this.errors++;
        }
      }

      // Small delay to be respectful to the API
      await this.delay(500);
    }

    console.log('\n📊 Seeding Summary:');
    console.log(`✅ Successfully inserted: ${this.successfulInserts} books`);
    console.log(`❌ Errors: ${this.errors} books`);
    console.log(`📈 Total processed: ${this.processedBooks} books`);
  }

  private async searchBooks(
    query: string,
    limit: number = 50,
  ): Promise<OpenLibraryBook[]> {
    try {
      const response = await axios.get<OpenLibrarySearchResult>(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit}&fields=title,author_name,isbn,subject,description,publisher,publish_date,number_of_pages,language,cover_i,key`,
      );

      return response.data.docs || [];
    } catch (error) {
      console.error(
        `Error searching books for query "${query}":`,
        error instanceof Error ? error.message : 'Unknown error',
      );
      return [];
    }
  }

  private async createBook(bookData: OpenLibraryBook): Promise<void> {
    this.processedBooks++;

    // Skip if no title or author
    if (!bookData.title || !bookData.author_name?.length) {
      return;
    }

    // Skip if no cover image available
    if (!bookData.cover_i) {
      console.log(`⏭️  Skipping book without cover: "${bookData.title}"`);
      return;
    }

    // Check if book already exists
    const existingBooks = await this.booksService.search(bookData.title, 1, 1);
    if (existingBooks.length > 0) {
      console.log(`⏭️  Skipping duplicate: "${bookData.title}"`);
      return;
    }

    const bookDto = {
      title: bookData.title,
      author: bookData.author_name[0], // Primary author
      authors: bookData.author_name, // All authors
      isbn: bookData.isbn?.[0], // Primary ISBN
      isbn13: bookData.isbn?.[1], // ISBN-13 if available
      genres: this.extractGenres(bookData.subject),
      description: this.extractDescription(bookData.description),
      publisher: bookData.publisher?.[0],
      publicationDate: this.parsePublicationDate(bookData.publish_date),
      pageCount: bookData.number_of_pages,
      language: bookData.language?.[0],
      coverImage: bookData.cover_i
        ? `https://covers.openlibrary.org/b/id/${bookData.cover_i}-L.jpg`
        : undefined,
    };

    try {
      await this.booksService.create(bookDto);
      this.successfulInserts++;
      console.log(
        `✅ Created: "${bookData.title}" by ${bookData.author_name[0]}`,
      );
    } catch (error) {
      console.error(
        `❌ Failed to create "${bookData.title}":`,
        error instanceof Error ? error.message : 'Unknown error',
      );
      throw error;
    }
  }

  private extractGenres(subjects?: string[]): string[] {
    if (!subjects) return [];

    // Filter and clean genre subjects
    const commonGenres = [
      'Fiction',
      'Fantasy',
      'Science Fiction',
      'Mystery',
      'Romance',
      'Thriller',
      'Biography',
      'History',
      'Self Help',
      'Business',
      'Technology',
      'Cooking',
      'Travel',
      'Health',
      'Psychology',
      'Philosophy',
      'Religion',
      'Art',
      'Music',
      'Sports',
      'Politics',
      'Economics',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
    ];

    return subjects
      .filter(
        (subject) =>
          subject.length > 2 &&
          subject.length < 50 &&
          !subject.includes('Accessible book') &&
          !subject.includes('Protected DAISY') &&
          !subject.includes('In library') &&
          !subject.includes('OverDrive'),
      )
      .map((subject) => {
        // Capitalize first letter of each word
        return subject
          .split(' ')
          .map(
            (word) =>
              word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
          )
          .join(' ');
      })
      .filter((subject) =>
        commonGenres.some((genre) =>
          subject.toLowerCase().includes(genre.toLowerCase()),
        ),
      )
      .slice(0, 5); // Limit to 5 genres per book
  }

  private extractDescription(
    description?: string | { value: string },
  ): string | undefined {
    if (!description) return undefined;

    if (typeof description === 'string') {
      return description.length > 1000
        ? description.substring(0, 1000) + '...'
        : description;
    }

    if (typeof description === 'object' && description.value) {
      const desc = description.value;
      return desc.length > 1000 ? desc.substring(0, 1000) + '...' : desc;
    }

    return undefined;
  }

  private parsePublicationDate(publishDate?: string): string | undefined {
    if (!publishDate) return undefined;

    try {
      // Handle various date formats from Open Library
      // Some dates might be just years (e.g., "1995")
      // Some might be invalid formats

      // If it's just a 4-digit year, convert to January 1st of that year
      if (/^\d{4}$/.test(publishDate)) {
        const year = parseInt(publishDate);
        if (year >= 1000 && year <= new Date().getFullYear() + 10) {
          return new Date(year, 0, 1).toISOString();
        }
      }

      // Try parsing as a regular date
      const date = new Date(publishDate);
      if (!isNaN(date.getTime())) {
        return date.toISOString();
      }

      // If all else fails, return undefined
      return undefined;
    } catch {
      return undefined;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

async function main() {
  try {
    console.log('🔧 Initializing NestJS application...');
    const app = await NestFactory.createApplicationContext(AppModule);

    const booksService = app.get(BooksService);
    const seeder = new BookSeeder(booksService);

    const targetCount = process.argv[2] ? parseInt(process.argv[2]) : 4000;
    await seeder.seedBooks(targetCount);

    await app.close();
    console.log('\n🎉 Book seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('💥 Error during seeding:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  void main();
}

export { BookSeeder };
