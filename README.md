# Goodreads API

A comprehensive REST API for a Goodreads-like application built with NestJS, MongoDB, and JWT authentication.

## Features

- **Authentication**: JWT-based user authentication with access tokens
- **Books Management**: Full CRUD operations for books with search and filtering
- **Reviews System**: User reviews with ratings, comments, and social features
- **Security**: Input validation, JWT protection, and secure password hashing
- **Search & Filtering**: Advanced search capabilities for books and reviews

## Tech Stack

- **Framework**: NestJS (Node.js)
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: class-validator
- **Password Hashing**: bcryptjs

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/goodreads-api
   JWT_SECRET=your-super-secret-jwt-key
   CORS_ORIGIN=http://localhost:3000
   PORT=3000
   ```

5. Start MongoDB locally or update the connection string for your MongoDB instance

6. Run the application:
   ```bash
   npm run start:dev
   ```

## Docker Setup

### Prerequisites

- Docker
- Docker Compose

### Quick Start with Docker

1. Clone the repository and navigate to the project directory

2. Start the application with Docker Compose:
   ```bash
   docker-compose up -d
   ```

   This will:
   - Build the NestJS application image
   - Start MongoDB database
   - Start the API server on `http://localhost:3000`

3. Check the logs:
   ```bash
   docker-compose logs -f
   ```

4. Stop the application:
   ```bash
   docker-compose down
   ```

### Docker Commands

```bash
# Start services in detached mode
docker-compose up -d

# Build and start services
docker-compose up --build

# Stop services
docker-compose down

# Stop services and remove volumes (⚠️ This will delete your database data)
docker-compose down -v

# View logs
docker-compose logs

# View logs for specific service
docker-compose logs app
docker-compose logs mongodb

# Execute commands in running containers
docker-compose exec app sh
docker-compose exec mongodb mongosh
```

### Environment Configuration

The Docker setup includes the following default configuration:

- **MongoDB**: Username: `admin`, Password: `password`, Database: `goodreads-api`
- **API Port**: `3000`
- **MongoDB Port**: `27017`

To customize these settings, create a `.env` file in the project root:

```env
# MongoDB Configuration
MONGO_ROOT_USERNAME=your_username
MONGO_ROOT_PASSWORD=your_password
MONGO_DATABASE=your_database_name

# Application Configuration
PORT=3000
JWT_SECRET=your-super-secret-jwt-key
CORS_ORIGIN=*
NODE_ENV=production
```

### Docker Development

For development with hot reload and file watching:

1. Use the development compose file (if available):
   ```bash
   docker-compose -f docker-compose.dev.yml up
   ```

2. Or mount your source code as a volume by modifying `docker-compose.yml`:
   ```yaml
   app:
     volumes:
       - ./src:/app/src
       - ./dist:/app/dist
   ```

### Troubleshooting

- **Port conflicts**: If ports 3000 or 27017 are already in use, modify the port mapping in `docker-compose.yml`
- **Database connection issues**: Ensure MongoDB container is healthy before the app starts
- **Build failures**: Clear Docker cache with `docker system prune`

## Book Data Population

The application includes several scripts to populate your database with book data. Choose the method that best fits your needs:

### Available Methods

#### 1. Open Library API Seeder (RECOMMENDED)
Uses the free and legal Open Library API to fetch book data. This is the safest and most reliable option.

```bash
# Seed 200 books (default)
npm run seed:books

# Seed custom number of books
npm run seed:books 500

# Or run directly
npx ts-node src/scripts/book-seeder.ts 300
```

#### 2. Universal Population Script
A flexible script that supports multiple data sources with built-in safety checks.

```bash
# Show help
npm run populate:books:help

# Auto mode (uses Open Library by default)
npm run populate:books

# Explicitly use Open Library
npm run populate:books openlibrary 200

# Use Goodreads scraper (⚠️ check terms of service)
npm run populate:books goodreads 100
```

#### 3. Goodreads Web Scraper (USE WITH CAUTION)
A template scraper for Goodreads with legal warnings. **Only use if you understand and accept the legal implications.**

```bash
# ⚠️ Read the warnings in the script first
npm run scrape:goodreads

# Or run directly
npx ts-node src/scripts/goodreads-scraper.ts 200
```

### Script Features

- ✅ **Duplicate Prevention**: Automatically skips books that already exist
- ✅ **Error Handling**: Continues processing even if some books fail
- ✅ **Progress Tracking**: Shows real-time progress and statistics
- ✅ **Rate Limiting**: Respectful delays to avoid overwhelming APIs
- ✅ **Genre Diversity**: Fetches books from multiple genres for variety
- ✅ **Data Validation**: Ensures data quality before insertion

### Sample Book Data

The scripts populate books with the following information:
- Title and author(s)
- ISBN and ISBN-13
- Genres and categories
- Description and publisher
- Publication date and page count
- Language and cover images
- Average ratings (when available)

### Docker Usage

When using Docker, run the scripts from within the container:

```bash
# Access the running container
docker-compose exec app sh

# Then run any of the population scripts
npm run seed:books 200
```

### Legal and Ethical Considerations

- **Open Library API**: ✅ Completely legal and recommended
- **Web Scraping**: ⚠️ May violate website terms of service
- Always respect API rate limits and website terms
- Consider contributing to open data initiatives

### Troubleshooting Population

- **API Connection Issues**: Check your internet connection
- **Duplicate Books**: The script automatically handles duplicates
- **Memory Issues**: For large datasets, increase Node.js memory: `NODE_OPTIONS="--max-old-space-size=4096"`
- **Rate Limiting**: The scripts include built-in delays to be respectful

## API Endpoints

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <jwt-token>
```

### Books

#### Get All Books
```http
GET /api/books?page=1&limit=10
```

#### Search Books
```http
GET /api/books/search?q=harry&page=1&limit=10
```

#### Get Books by Genre
```http
GET /api/books/genre/fantasy?page=1&limit=10
```

#### Get Books by Author
```http
GET /api/books/author/jk-rowling?page=1&limit=10
```

#### Get Book by ID
```http
GET /api/books/:id
```

#### Create Book
```http
POST /api/books
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "title": "Harry Potter and the Philosopher's Stone",
  "author": "J.K. Rowling",
  "genres": ["Fantasy", "Adventure"],
  "description": "A young wizard's journey...",
  "isbn": "9780747532699",
  "pageCount": 223
}
```

#### Update Book
```http
PATCH /api/books/:id
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "description": "Updated description..."
}
```

#### Delete Book
```http
DELETE /api/books/:id
Authorization: Bearer <jwt-token>
```

### Reviews

#### Get All Reviews
```http
GET /api/reviews?page=1&limit=10
```

#### Get Reviews for a Book
```http
GET /api/reviews/book/:bookId?page=1&limit=10
```

#### Get Reviews by User
```http
GET /api/reviews/user/:userId?page=1&limit=10
```

#### Create Review
```http
POST /api/reviews
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "bookId": "book-id-here",
  "rating": 5,
  "comment": "Amazing book!",
  "title": "My Review Title"
}
```

#### Update Review
```http
PATCH /api/reviews/:id
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "rating": 4,
  "comment": "Updated review..."
}
```

#### Delete Review
```http
DELETE /api/reviews/:id
Authorization: Bearer <jwt-token>
```

#### Like Review
```http
POST /api/reviews/:id/like
Authorization: Bearer <jwt-token>
```

#### Dislike Review
```http
POST /api/reviews/:id/dislike
Authorization: Bearer <jwt-token>
```

## Data Models

### User
- `email`: string (unique, required)
- `password`: string (hashed, required)
- `firstName`: string (required)
- `lastName`: string (required)
- `bio`: string (optional)
- `role`: string (default: 'user')
- `isActive`: boolean (default: true)
- `avatar`: string (optional)
- `favoriteGenres`: string[] (optional)
- `lastLogin`: Date (optional)

### Book
- `title`: string (required)
- `author`: string (required)
- `authors`: string[] (optional)
- `isbn`: string (optional)
- `isbn13`: string (optional)
- `genres`: string[] (optional)
- `description`: string (optional)
- `publisher`: string (optional)
- `publicationDate`: Date (optional)
- `pageCount`: number (optional)
- `language`: string (optional)
- `coverImage`: string (optional)
- `averageRating`: number (auto-calculated)
- `ratingsCount`: number (auto-calculated)
- `reviews`: string[] (review IDs)
- `isActive`: boolean (default: true)

### Review
- `user`: ObjectId (reference to User)
- `book`: ObjectId (reference to Book)
- `rating`: number (1-5, required)
- `title`: string (optional)
- `comment`: string (required)
- `isActive`: boolean (default: true)
- `likes`: string[] (user IDs)
- `dislikes`: string[] (user IDs)
- `isSpoiler`: boolean (default: false)
- `readDate`: Date (optional)
- `visibility`: string ('public', 'friends', 'private')

## Security Features

- **JWT Authentication**: Bearer token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Comprehensive validation using class-validator
- **CORS Protection**: Configurable CORS settings
- **Request Sanitization**: Whitelist validation to prevent malicious input

## Development

### Available Scripts

- `npm run start` - Start production server
- `npm run start:dev` - Start development server with hot reload
- `npm run build` - Build the application
- `npm run test` - Run tests
- `npm run lint` - Run ESLint

### Project Structure

```
src/
├── database/           # Database configuration
├── modules/           # Feature modules
│   ├── auth/         # Authentication module
│   ├── books/        # Books module
│   └── reviews/      # Reviews module
├── schemas/          # Mongoose schemas
└── app.module.ts     # Main application module
```

## Deployment

1. Build the application:
   ```bash
   npm run build
   ```

2. Set production environment variables

3. Start the application:
   ```bash
   npm run start
   ```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
