# 🎟️ Event Ticket Booking System

A full-stack event discovery and ticket booking platform built with **React, Node.js, Express.js, PostgreSQL, and Prisma ORM**. The application enables users to discover upcoming events, search and filter listings, book tickets, manage reservations, and securely access their booking history. Administrators can manage events, update event details, and control ticket availability.

> **Incubyte TDD Kata — Full-Stack Event Ticket Booking System**

[![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-Backend-000000?logo=express)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)
[![JWT](https://img.shields.io/badge/JWT-Authentication-black?logo=jsonwebtokens)](https://jwt.io/)
[![Jest](https://img.shields.io/badge/Jest-Testing-C21325?logo=jest)](https://jestjs.io/)

---

## 📌 Table of Contents

- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [Application Architecture](#-application-architecture)
- [Project Structure](#-project-structure)
- [Database Design](#-database-design)
- [API Documentation](#-api-documentation)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [Testing and Code Quality](#-testing-and-code-quality)
- [Screenshots](#-screenshots)
- [Engineering Decisions](#-engineering-decisions)
- [Test-Driven Development](#-test-driven-development)
- [My AI Usage](#-my-ai-usage)
- [AI Conversation History](#-ai-conversation-history)
- [Future Improvements](#-future-improvements)
- [Author](#-author)

---

## 🚀 Project Overview

The Event Ticket Booking System is designed to provide a complete event management and ticket reservation experience.

The platform addresses two primary user groups:

**1. Regular Users**

Users can:
- Create an account and authenticate securely.
- Browse upcoming events.
- Search events by name, venue, and category.
- Filter events using date and ticket price ranges.
- View event information and available seats.
- Book multiple tickets.
- View their booking history.
- Cancel eligible bookings.

**2. Administrators**

Administrators can:
- Create new events.
- Update existing event information.
- Delete events.
- Add additional seats to existing events.
- Manage event availability.

The backend enforces business rules to ensure that ticket reservations and cancellations remain consistent, authorized, and reliable.

### Project Objectives

- Develop a RESTful backend API.
- Implement secure JWT-based authentication and role-based authorization.
- Maintain persistent relational data using PostgreSQL.
- Apply database transactions to critical booking operations.
- Build a responsive React single-page application.
- Implement meaningful automated tests.
- Follow clean coding principles and maintainable project architecture.
- Practice Test-Driven Development (TDD).

---

## ✨ Key Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Protected API routes.
- Role-based access control.
- Admin-only event management operations.

### Event Management
- Create, retrieve, update, and delete events.
- Unique event codes.
- Event categories and venue information.
- Event date and time management.
- Ticket pricing and seat availability.

### Event Discovery
- Browse upcoming events.
- Search by event name.
- Search by venue.
- Filter by category.
- Filter by date range.
- Filter by price range.

### Ticket Booking
- Book one or multiple tickets.
- Validate ticket quantities.
- Prevent overbooking.
- Automatically update available seats.
- Store booking-time ticket prices.
- Maintain booking status and timestamps.

### Booking Cancellation
- Users can cancel their own eligible bookings.
- Cancellation is restricted after an event starts.
- Cancelled bookings cannot be cancelled again.
- Seats are restored after successful cancellation.
- Booking ownership is verified before cancellation.

### Admin Dashboard
- Event creation and management.
- Event updates and deletion.
- Additional seat allocation.
- Administrative controls protected by authorization.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Styling | HTML5, CSS3, Tailwind CSS |
| Frontend Tooling | Vite |
| Backend | Node.js |
| API Framework | Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcrypt |
| Backend Testing | Jest |
| API Testing | Supertest |
| Frontend Testing | Document actual configured test framework |
| API Development | REST |
| Version Control | Git and GitHub |

---

## 🏗️ Application Architecture

The application follows a client-server architecture with clearly separated frontend, backend, and database responsibilities.

```text
                  CLIENT
                    |
                    v
             React Application
                    |
              HTTP / REST API
                    |
                    v
              Express Server
                    |
              Middleware Layer
                    |
        +-----------+-----------+
        |           |           |
        v           v           v
   Authentication Validation  Authorization
        |           |           |
        +-----------+-----------+
                    |
                    v
              Route Handlers
                    |
                    v
               Controllers
                    |
                    v
                Services
                    |
                    v
              Prisma ORM
                    |
                    v
               PostgreSQL
```

### Architectural Responsibilities

**Frontend**
- User interface and navigation.
- Authentication state management.
- API communication.
- Event discovery and booking interactions.
- Admin and user dashboards.

**Backend**
- HTTP request handling.
- Input validation.
- Authentication and authorization.
- Event and booking business logic.
- Error handling.
- Database operations.

**Database**
- Persistent user records.
- Event information.
- Booking records.
- Referential integrity and relational constraints.

---

## 📁 Project Structure

The repository is organized into separate frontend and backend applications.

```text
Event-Ticket-Booking-System/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   │   ├── unit/
│   │   └── integration/
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   └── package.json
│
├── prompts/
│   └── [Complete, unedited AI conversation exports]
│
├── screenshots/
│   ├── home.png
│   ├── events.png
│   ├── login.png
│   ├── register.png
│   ├── bookings.png
│   └── admin-dashboard.png
│
├── docs/
│   └── test-report.md
│
├── .gitignore
└── README.md
```

*Note: This illustrates the intended organization. Adjust paths to match the actual committed repository structure.*

---

## 🗄️ Database Design

PostgreSQL is used as the persistent relational database, with Prisma ORM handling database access and schema management.

### Core Entities

**User**
- Unique user ID.
- Name.
- Email address.
- Hashed password.
- Role.
- Account timestamps.

**Event**
- Unique event ID.
- Unique event code.
- Event name.
- Venue.
- Category.
- Event date and time.
- Ticket price.
- Available seats.

**Booking**
- Unique booking ID.
- User reference.
- Event reference.
- Number of tickets.
- Total booking price.
- Booking timestamp.
- Booking status.

### Relationships

- One user can create multiple bookings.
- One event can have multiple bookings.
- Every booking belongs to one user and one event.

### Important Database Considerations

- Unique constraints prevent duplicate event codes.
- Foreign keys maintain relational integrity.
- Transactions protect critical booking and cancellation operations.
- Booking prices preserve the ticket price at the time of reservation.
- Booking status distinguishes confirmed and cancelled reservations.

---

## 🔌 API Documentation

All endpoints use the `/api` prefix.

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a user | Public |
| POST | `/api/auth/login` | Authenticate a user | Public |

### Events

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/events` | Retrieve upcoming events | Authenticated |
| GET | `/api/events/search` | Search and filter events | Authenticated |
| POST | `/api/events` | Create an event | Admin |
| PUT | `/api/events/:id` | Update an event | Admin |
| DELETE | `/api/events/:id` | Delete an event | Admin |
| POST | `/api/events/:id/add-seats` | Add available seats | Admin |

### Bookings

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/events/:id/book` | Book event tickets | Authenticated |
| GET | `/api/bookings/me` | Retrieve personal bookings | Authenticated |
| POST | `/api/bookings/:id/cancel` | Cancel a booking | Booking owner |

### Example: Book Tickets

Request:

```http
POST /api/events/ EVENT_ID /book
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

Request body:

```json
{
  "tickets": 2
}
```

The backend validates the ticket quantity and available seats before creating the booking.

### Example: Cancel a Booking

```http
POST /api/bookings/BOOKING_ID/cancel
Authorization: Bearer YOUR_JWT_TOKEN
```

A successful cancellation updates the booking status and restores the corresponding seats.

---

## ⚙️ Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Install the following:

- Node.js (LTS recommended).
- npm.
- PostgreSQL.
- Git.

Verify the installations:

```bash
node --version
npm --version
psql --version
git --version
```

### 1. Clone the Repository

```bash
git clone https://github.com/Papai-2005/Event-Ticket-Booking-System.git

cd Event-Ticket-Booking-System
```

### 2. Backend Setup

Navigate to the backend:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a PostgreSQL database for the application.

Create a `.env` file using the backend `.env.example` file as a reference.

Configure the database connection and authentication secrets.

Generate the Prisma Client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate deploy
```

For local development when creating new migrations, use:

```bash
npx prisma migrate dev
```

Start the backend development server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Create the frontend `.env` file using `.env.example` as a reference.

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

## 🔐 Environment Variables

Never commit actual credentials, database passwords, or JWT secrets.

### Backend `.env`

Configure the variables according to the names used in the backend configuration:

```env
PORT=5000
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/event_booking"
JWT_SECRET="YOUR_SECURE_SECRET"
NODE_ENV=development
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:5000/api
```

**Important:** These are example configurations. Ensure variable names, ports, database names, and API URL match the actual implementation before publishing.

---

## ▶️ Running the Application

Start both applications in separate terminals.

**Terminal 1 — Backend**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm run dev
```

The frontend communicates with the backend through REST API requests.

---

## 🧪 Testing and Code Quality

Testing is a major part of this project.

The backend uses Jest and Supertest to verify business logic, API behavior, validation, authorization, and error handling.

### Run Backend Tests

```bash
cd backend

npm test
```

### Run Tests with Coverage

```bash
npm run test:coverage
```

### Recorded Backend Test Results

The latest recorded backend test run during development:

| Metric | Result |
|---|---:|
| Test suites passed | 10 |
| Tests passed | 101 |
| Statements | 100% |
| Branches | 94.82% |
| Functions | 100% |
| Lines | 100% |

These figures represent the recorded backend test run and should be refreshed against the final submitted commit.

### Testing Areas

- User registration and login.
- Password and authentication validation.
- JWT authentication.
- Role-based access control.
- Event creation and updates.
- Duplicate event code prevention.
- Event search and filtering.
- Ticket quantity validation.
- Insufficient seat availability.
- Booking ownership.
- Booking cancellation.
- Seat restoration.
- Error handling and invalid requests.

### Code Quality

The development workflow also includes:

- ESLint for code-quality checks.
- Prettier for consistent formatting.
- Meaningful naming conventions.
- Separation of responsibilities.
- Reusable middleware and services.
- Automated regression testing.

---

## 📸 Screenshots

Screenshots of the final application should be included here to demonstrate the actual working frontend.

### 1. Home / Landing Page

![Home Page](screenshots/home.png)

### 2. Event Discovery

![Event Discovery](screenshots/events.png)

### 3. User Registration

![Registration Page](screenshots/register.png)

### 4. User Login

![Login Page](screenshots/login.png)

### 5. My Bookings

![My Bookings](screenshots/bookings.png)

### 6. Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

*Replace these image paths with actual screenshots committed to the repository. Do not leave placeholder images in the final submission.*

---

## 🧠 Engineering Decisions

### 1. Relational Database

PostgreSQL was selected because event bookings involve structured relationships between users, events, and reservations.

### 2. Prisma ORM

Prisma provides type-safe database access, schema management, and migration support.

### 3. JWT Authentication

JWT allows protected API endpoints to identify authenticated users without relying on server-side session storage.

### 4. Role-Based Authorization

Administrative operations are restricted to authorized administrators, while ordinary users can access only permitted functionality.

### 5. Transactional Booking Operations

Ticket booking and cancellation involve multiple related database changes.

Database transactions help ensure that booking records and available seat counts remain consistent when an operation succeeds or fails.

### 6. Automated Testing

Unit and integration tests help detect regressions and verify important business rules independently of manual testing.

---

## 🔴 Test-Driven Development

This project follows the principles of Test-Driven Development.

The intended development cycle is:

```text
       RED
        |
        v
 Write a failing test
        |
        v
       GREEN
        |
        v
 Implement minimum code
        |
        v
      REFACTOR
        |
        v
 Improve code quality
        |
        v
 Repeat the cycle
```

The goal is to develop functionality through small, testable changes rather than relying exclusively on manual testing.

Git commit history should provide evidence of this development process through meaningful test-first, implementation, and refactoring commits.

---

## 🤖 My AI Usage

AI tools were used as development assistants throughout the project. They supported implementation, debugging, testing, documentation, and problem-solving.

### AI Tools Used

**ChatGPT**

Used as an engineering assistant for:

- Discussing application architecture and backend design.
- Planning API endpoints and implementation phases.
- Understanding Prisma ORM and PostgreSQL integration.
- Debugging backend and frontend issues.
- Reviewing validation and error-handling logic.
- Developing and debugging Jest and Supertest test cases.
- Improving test coverage.
- Understanding database relationships and transaction handling.
- Reviewing code quality and maintainability.
- Preparing technical documentation and the README.

**Additional tools:** List GitHub Copilot, Gemini, or any other AI tools here only if they were actually used during this assessment.

### How AI Was Used

AI assistance was incorporated into the development workflow as a supporting tool rather than an unquestioned source of implementation.

The development process involved:

1. Identifying a requirement or technical problem.
2. Discussing possible implementation approaches.
3. Reviewing generated suggestions.
4. Adapting the solution to the existing project architecture.
5. Running the application and automated tests.
6. Debugging failures and verifying the final implementation.

### Reflection on AI-Assisted Development

Using AI tools improved the speed of researching unfamiliar concepts, exploring implementation approaches, and identifying potential issues.

However, generated code was not treated as automatically correct.

Implementation decisions were evaluated against the project requirements, existing codebase, database behavior, and automated test results.

The most important lesson was that AI is most useful when combined with engineering judgment, code review, testing, and a clear understanding of the system being developed.

AI accelerated parts of the workflow, but responsibility for the final implementation and its correctness remained with the developer.

---

## 💬 AI Conversation History

As required by the assessment, the repository includes a `prompts/` directory containing the complete AI conversation histories used during development.

```text
prompts/
├── chatgpt/
│   ├── conversation-01.md
│   ├── conversation-02.md
│   └── ...
│
└── [other-tools-if-used]/
```

**Important:** Submit complete original conversation exports or complete saved transcripts. Do not replace them with summaries, edited transcripts, or selectively shortened conversations.

Redact credentials, personal information, and local file paths where necessary, as permitted by the assessment.

---

## 🚧 Future Improvements

Potential improvements include:

- Payment gateway integration.
- Email booking confirmations.
- QR-code-based ticket verification.
- Event image uploads.
- Advanced analytics for administrators.
- Pagination and optimized event discovery.
- Rate limiting and additional security hardening.
- Production deployment and monitoring.

---

## 👨‍💻 Author

**Gourab Kundu**

Backend Developer | Full-Stack Developer

- GitHub: [Papai-2005](https://github.com/Papai-2005)
- Project Repository: [Event Ticket Booking System](https://github.com/Papai-2005/Event-Ticket-Booking-System)

---

## 📄 Assessment Information

**Assessment:** Incubyte — TDD Kata: Event Ticket Booking System

**Focus Areas:**
- RESTful API Development
- Database Management
- Full-Stack Development
- Test-Driven Development
- Clean Code Practices
- Git and Version Control
- Responsible AI-Assisted Development

---

⭐ If you find this project interesting, feel free to explore the repository and its implementation.
