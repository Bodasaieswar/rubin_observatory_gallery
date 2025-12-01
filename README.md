# Vera C. Rubin Observatory Gallery

This project is a full-stack web application similar to the [Rubin Observatory Gallery](https://rubinobservatory.org/gallery). It contains three main pages:

## 1. Gallery Page

The Gallery page displays a collection of uploaded photos. Each photo card shows:

- The image
- Title
- Description
- The uploader's email
- A download button

## 2. Upload Page

The Upload page provides a form with four fields:

- **Email** – must belong to the admin-approved whitelist. Only whitelisted users are allowed to upload images.
- **Title** – the title of the image.
- **Description** – short description of the image.
- **Photo** – the actual image file to upload.

If the user's email is not whitelisted, they cannot upload an image.

## 3. Admin Page

The Admin page is protected by a simple authentication. After logging in, the admin has access to two management sections:

### a. Whitelisted Emails

- Displays all approved email addresses.
- Supports full CRUD operations: create, read, update, delete.
- Admin can add new email IDs or remove existing ones.

### b. Manage Photos

- Displays the complete list of images uploaded by users.
- Also supports full CRUD operations on the photos.

---

## Technical Details

### Frontend (Next.js)

The frontend is built with Next.js using a hybrid rendering approach:

- **Gallery Page** uses server-side rendering (SSR) so images and metadata load efficiently and stay SEO-friendly.
- **Upload Page** is client-side rendered because it has interactive form components and validation logic.
- **Admin Page** is also client-side rendered due to dynamic state updates, auth checks, and real-time CRUD interactions.

For styling, I used Tailwind CSS. Some of the basic form and layout components were referenced from Tailwind UI docs.

### Backend (FastAPI)

The backend is built with FastAPI. It handles:

- Photo uploads with file type and size validation
- Whitelist checks before allowing uploads
- Admin authentication with JWT tokens
- CRUD operations for photos and whitelisted emails

Passwords are hashed with bcrypt. All responses follow REST conventions.

### Database (PostgreSQL + Prisma)

PostgreSQL stores:

- Photo metadata (title, description, filename, uploader)
- Whitelisted email records
- Admin credentials

Prisma is the ORM layer, giving us type-safe queries and easy schema migrations.

### API Communication

Frontend talks to backend via REST APIs. All data is JSON. Endpoints cover image uploads, metadata, admin operations, and gallery queries.

### Docker Setup

Since the app uses PostgreSQL, I went with Docker to keep everything self-contained. No need to install Postgres locally or worry about version mismatches. The whole stack runs in containers, so anyone can spin it up with one command.

There are two compose files:

**docker-compose.dev.yml** (Development)

- Hot reload for both frontend and backend
- Exposes ports for local debugging
- Includes Prisma Studio for database browsing

**docker-compose.yml** (Production)

- Optimized builds
- Minimal image sizes
- Clean environment variable handling

Run everything with:

```bash
docker compose up --build
```

---

## Running Locally

### Development

```bash
docker compose -f docker-compose.dev.yml build --no-cache && docker compose -f docker-compose.dev.yml up
```

- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Prisma Studio: http://localhost:5555

### Production

```bash
docker compose build --no-cache && docker compose up
```

## Default Credentials

- **Admin**: admin / admin123
- **Demo uploader**: bodasaieswar@outlook.com

---

## Author

Sai Eswar Boda - bodasaieswar@outlook.com
