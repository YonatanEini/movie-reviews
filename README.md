# Movie Reviews API

Assignment 1, Advanced Topics in AI Systems (Colman). A REST API for movies, reviews, ratings and users.

**Students:** _Name 1 (ID)_, _Name 2 (ID)_

Stack: Node.js, Express 5, TypeScript, MongoDB + Mongoose, JWT, Swagger (OpenAPI 3), Jest + Supertest.

## Run it

You need Node 20+ and MongoDB on `localhost:27017`. To start MongoDB with Docker: `docker run -d -p 27017:27017 mongo:6`.

```bash
npm install
cp .env.example .env      # PORT, MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN
npm run dev               # or: npm run build && npm start
```

- API: http://localhost:3000
- Swagger UI: http://localhost:3000/api-docs (raw spec: `/api-docs.json`)

In Swagger: register, log in, copy the `token`, click **Authorize**, paste it, and you can call the protected endpoints.

## Tests

```bash
npm test
```

The tests use a separate database, `movie-reviews-test`, which they drop at the end, so your dev data is never touched. The tests were written first (TDD): the git history has a red `test:` commit before each `feat:` commit.

| Layer | Folder | What it covers |
|---|---|---|
| Unit | `tests/unit` | JWT middleware, owner-or-admin rule, movie search filter (no DB) |
| Integration | `tests/integration` | Mongoose models against a real MongoDB: validation, unique review index, average-rating aggregation |
| API | `tests/api` | Every endpoint over HTTP with Supertest: status codes, permissions, and that each endpoint is in the Swagger spec |

## Structure

```
src/
  app.ts          Express app: routes, Swagger, 404, error handler
  server.ts       connects to MongoDB and listens (reads .env)
  swagger.ts      OpenAPI definition; endpoint docs live as JSDoc in routes/
  routes/         URL -> middleware -> controller, plus Swagger docs
  controllers/    request handling and business rules
  models/         Mongoose schemas and validation (+ rating aggregation)
  middleware/     authenticate (JWT), requireAdmin, canModify, errorHandler
tests/            unit / integration / api, plus shared DB and login helpers
```

Each resource (auth, users, movies, reviews) has its own route, controller and test file, so two people can work in parallel without touching the same files.

## Endpoints

| Method | Path | Who |
|---|---|---|
| POST | `/auth/register` | anyone |
| POST | `/auth/login` | anyone, returns a JWT |
| GET | `/users/me` | logged in |
| GET | `/users` | admin |
| PATCH | `/users/:id/role` | admin |
| GET | `/movies?title=&genre=&director=&actor=&year=` | anyone (list + search) |
| GET | `/movies/:id` | anyone (includes `reviewCount` and `averageRating`) |
| POST | `/movies` | logged in |
| PUT / DELETE | `/movies/:id` | the movie's creator or an admin |
| GET | `/movies/:movieId/reviews` | anyone |
| POST | `/movies/:movieId/reviews` | logged in |
| GET | `/reviews/:id` | anyone |
| PUT / DELETE | `/reviews/:id` | the review's author or an admin |

## Decisions on the open points

The assignment leaves some details open on purpose. These are our choices; tests cover each one.

1. **Authentication.** Reading movies and reviews is public. Creating, editing or deleting anything needs a JWT (`Authorization: Bearer <token>`).
2. **Ownership is stored.** A movie stores `createdBy` (the user who added it) and a review stores `user` (its author). The server takes these from the token, so a client can't set or change them.
3. **Who can edit or delete.** Only the creator of a movie or the author of a review, or an admin. Anyone else gets `403`.
4. **Roles.** There are two roles: `user` and `admin`. The **first registered user becomes admin**, so a fresh system can be managed without seeding. After that, admins promote or demote users with `PATCH /users/:id/role`. A `role` sent at registration is ignored. The role is inside the JWT, so a role change takes effect at the user's next login.
5. **One review per user per movie.** A unique index enforces this, and a second review gets `409`. Users edit their existing review instead.
6. **Rating** is an integer from 1 to 10. The review `text` is required (up to 2000 characters).
7. **Movie rating** (`reviewCount` and `averageRating`) is computed with a MongoDB aggregation each time movie details are requested, so it is always in sync with the reviews. The average is rounded to 2 decimals and is `null` when a movie has no reviews.
8. **Deleting a movie deletes its reviews.**
9. **Search.** Use query parameters on `GET /movies`. `title`, `genre`, `director` and `actor` match partially and ignore case. `year` must match exactly. Filters combine with AND. User input is regex-escaped. Results are sorted by title, with no pagination.
10. **Movie fields.** Required: `title`, `genre`, `director`, and `year` (from 1888 to 10 years ahead). Optional: `actors` (a list) and `description`.
11. **PUT is a partial update.** Send only the fields to change. Unknown and server-owned fields (`createdBy`, `user`, `movie`, `role`) are ignored. The schema validators check the result.
12. **Errors** are JSON `{ "message": ... }`: `400` for invalid data, a malformed id or bad JSON; `401` for no or invalid token; `403` for not allowed; `404` for not found; `409` for a duplicate (email or review).
13. **Passwords** are hashed with bcrypt and never returned. Tokens expire after `JWT_EXPIRES_IN` (default 1h).
14. **Configuration** comes only from environment variables (`PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`), so the same code runs on a server with an authenticated MongoDB URI.

Not built, because Assignment 1 doesn't ask for it: refresh tokens, social login, pagination, deleting user accounts.
