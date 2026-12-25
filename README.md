# FlipPlay

FlipPlay is a Laravel JSON API with a static HTML, CSS, and JavaScript frontend. Visitors can browse media; registered users can save a personal collection; creators can manage media and upload images.

## Requirements

- PHP 8.2+ with PDO SQLite enabled (for the default database and tests)
- Composer
- SQLite (or another Laravel-supported database)
- Node.js is optional unless rebuilding the Tailwind stylesheet

## Setup

1. Install PHP dependencies:

   ```powershell
   composer install
   ```

2. Create the local environment file and generate application/JWT secrets:

   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   php artisan key:generate
   php artisan jwt:secret
   ```

3. Configure the database. `.env.example` uses SQLite by default. For SQLite, create the database file and migrate:

   ```powershell
   if (-not (Test-Path database/database.sqlite)) { New-Item -ItemType File -Path database/database.sqlite }
   php artisan migrate
   ```

   For the MySQL setup used in the live demo, start MySQL and create the database:

   ```sql
   CREATE DATABASE flipplay_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

   Set the following values in `.env` using your own local MySQL credentials:

   ```dotenv
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=flipplay_db
   DB_USERNAME=your_local_username
   DB_PASSWORD=your_local_password
   ```

   Then clear cached configuration and migrate:

   ```powershell
   php artisan config:clear
   php artisan migrate
   ```

4. Create the public storage link for uploaded images:

   ```powershell
   php artisan storage:link
   ```

5. Start the API:

   ```powershell
   php artisan serve --host 127.0.0.1 --port 8000
   ```

6. Serve `index.html` from the project directory using VS Code Live Server (port 5500 by default). Open `index.html` or `the-vibe-grid.html` in the browser.

The API base URL is centralized in `api-config.js` as `window.FLIPPLAY_API_URL`. Change it there when running the API on a different host or port. Set `CORS_ALLOWED_ORIGINS` in `.env` to the exact frontend origin(s), comma-separated.

## Authentication and roles

- Registration assigns the `user` role. Public registration cannot select a creator role.
- JWTs are returned by login and sent as `Authorization: Bearer <token>`.
- Creator Studio endpoints require an authenticated account with the `creator` role. Assign that role through a trusted administrative process, not through public registration.
- Expired or invalid tokens receive HTTP 401; authenticated non-creators receive HTTP 403.

### Creating a demo creator account

Register the account normally from the frontend first. Then, from the project directory, promote that account locally with Tinker:

```powershell
php artisan tinker
```

At the Tinker prompt, replace the email with the registered demo account:

```php
App\Models\User::where('email', 'creator@example.test')->update(['role' => 'creator']);
```

Log out and back in so the frontend reloads the account role. Do not add a public role-selection field to registration.

## API endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a user |
| POST | `/api/auth/login` | Public | Login and receive a JWT |
| GET | `/api/auth/me` | Authenticated | Get the current user |
| POST | `/api/auth/logout` | Authenticated | Invalidate the current JWT |
| GET | `/api/media` | Public | List media |
| GET | `/api/media/{id}` | Public | Show media |
| GET/POST | `/api/creator/media` | Creator | List or create media |
| GET/PUT/DELETE | `/api/creator/media/{id}` | Creator | Show, update, or delete media |
| GET | `/api/collection` | Authenticated | List the current user's saved media |
| POST | `/api/collection` | Authenticated | Save media (`media_id`) |
| DELETE | `/api/collection/{mediaId}` | Authenticated | Remove media from the current user's collection |

Creator media requests accept `title`, `jenis`, `genre`, `tahun`, `description`, and an optional `image` file. Uploads accept JPG, JPEG, PNG, or WEBP up to 2 MB; send multipart form data.

## Testing

Run the API feature tests with:

```powershell
php artisan test
```

Tests use an in-memory SQLite database and do not modify the local application database.

Import `postman/FlipPlay.postman_collection.json` into Postman to exercise the API. Set the collection's `email` and `password`, run Login to store a token, and use a creator account for the Creator media requests.
