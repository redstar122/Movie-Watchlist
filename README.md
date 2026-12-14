# Midterm Movie System 🎬

A Movie Watchlist API (Express + MongoDB) with **User Authentication**:
Sign Up / Sign In, password encryption with **bcryptjs**, and **JSON Web Token** (jsonwebtoken).

## How to run

```bash
npm install
npx nodemon app.js
```

Then open **http://localhost:1337** in your browser (Sign In page),
or import `Midterm-Movie-System.postman_collection.json` into Postman.

## Folder structure (MVC)

```
midterm-movie-system/
├── app.js                     # Main file: server, DB connection, routes
├── auth.js                    # JWT: create token + verify token (middleware)
├── models/
│   ├── Movie.js               # Movie schema
│   └── User.js                # User schema (email + hashed password)
├── controllers/
│   ├── movieController.js     # Movie logic (CRUD, archive, stats)
│   └── userController.js      # Sign Up, Sign In, Profile logic
├── routes/
│   ├── movieRoutes.js         # /api/movies  (all need a token)
│   └── userRoutes.js          # /api/users
└── public/                    # Front-end pages
    ├── index.html             # Sign In
    ├── register.html          # Sign Up
    ├── movies.html            # My Watchlist
    ├── css/style.css
    └── js/ (signin.js, signup.js, movies.js)
```

## How authentication works

1. **Sign Up** – `POST /api/users/register`
   The password is turned into a hash with `bcrypt.hashSync(password, 10)`.
   Only the hash is saved in MongoDB, never the real password.
2. **Sign In** – `POST /api/users/login`
   `bcrypt.compareSync()` checks the typed password against the saved hash.
   If correct, the server creates a token with `jwt.sign()` and sends it back as `access`.
3. **Using the token** – every movie request sends the header
   `Authorization: Bearer <token>`.
   `auth.verify` checks it with `jwt.verify()`. No token or a bad token → **401 Unauthorized**.

## Endpoints

### Users
| Method | Endpoint | Token? | Description |
|---|---|---|---|
| POST | `/api/users/register` | No | Sign Up |
| POST | `/api/users/login` | No | Sign In (returns token) |
| GET | `/api/users/details` | Yes | Signed-in user's details |

### Movies (all need a token)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/movies` | Add a movie |
| GET | `/api/movies?fields=title,audienceScore` | Get all movies (optional field selection) |
| GET | `/api/movies/:id` | Get one movie |
| PATCH | `/api/movies/:id` | Update (watch status, personal score, notes) |
| DELETE | `/api/movies/:id` | Soft delete (sets `deletedAt`) |
| PATCH | `/api/movies/:id/restore` | Restore a soft-deleted movie |
| POST | `/api/movies/archive-watched` | Archive all Watched movies |
| GET | `/api/movies/archived` | Get archived movies |
| GET | `/api/movies/stats` | Analytics per genre |
| DELETE | `/api/movies/:id/hard` | Permanently delete |

## UI principles used

- **Consistency** – same colors, buttons and messages on every page.
- **Feedback** – green success / red error messages; buttons say "Signing in..." while loading.
- **Error prevention** – required fields, 8-character password rule, "Confirm password", and a confirm box before deleting.
- **Simplicity** – one main task per page (Sign In, Sign Up, Watchlist).
- **Accessibility** – every input has a label, visible focus outline, status shown with text and color, works on mobile.
