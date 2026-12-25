# Blood Donation Application — Backend

A RESTful backend API for a blood donation platform that connects blood donors with people in need of blood. The application provides secure authentication, role-based access control, donation request management, donor search, funding, dashboard analytics, and an AI-powered chatbot.

## Features

- User registration and login with Better Auth
- JWT-based authentication and role-based authorization
- Three user roles: Donor, Volunteer, and Admin
- User profile management
- Donor search by blood group, district, and upazila
- Donation request creation and management
- Donation request acceptance and status tracking
- Admin user management (block/unblock and role management)
- Dashboard statistics and donation analytics
- Stripe payment integration for funding
- Stripe webhook for payment event handling
- AI-powered blood donation chatbot using Google Gemini
- API validation, error handling, and rate limiting
- CORS configuration for frontend integration

## Technologies Used

- **Runtime:** Node.js
- **Backend Framework:** Express.js
- **Database:** MongoDB
- **Authentication:** Better Auth, JWT, JOSE
- **Payment Gateway:** Stripe
- **AI Integration:** Google Gemini AI (`@google/genai`)
- **Middleware:** CORS, Express Rate Limit
- **Environment Variables:** dotenv
- **Development:** Nodemon

## Project Structure

```text
src/
├── config/
│   ├── betterAuth.js
│   ├── db.js
│   ├── gemini.js
│   └── stripe.js
│
├── middleware/
│   ├── chatbotRateLimit.js
│   ├── verifyActiveUser.js
│   ├── verifyJWT.js
│   └── verifyRole.js
│
├── modules/
│   ├── chatbot/
│   │   ├── chatbot.controller.js
│   │   ├── chatbot.route.js
│   │   └── chatbot.service.js
│   │
│   ├── dashboard/
│   │   ├── dashboard.controller.js
│   │   ├── dashboard.route.js
│   │   └── dashboard.service.js
│   │
│   ├── donations/
│   │   ├── donation.controller.js
│   │   ├── donation.route.js
│   │   └── donation.service.js
│   │
│   ├── funding/
│   │   ├── funding.controller.js
│   │   ├── funding.route.js
│   │   ├── funding.service.js
│   │   └── funding.webhook.js
│   │
│   └── users/
│       ├── user.controller.js
│       ├── user.route.js
│       └── user.service.js
│
├── app.js
└── server.js
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/mdsakiblabs/blood-donation-server.git
```

### 2. Navigate to the Project Directory

```bash
cd blood-donation-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory using `.env.example` as a reference.

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string
DB_NAME=your_database_name

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:5000

CLIENT_URL=http://localhost:3000

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder values with your own credentials.

**Important:** Never commit your `.env` file or expose secret keys publicly.

### 5. Start the Development Server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

## API Documentation

### Base URL

```text
http://localhost:5000
```

### Authentication

Authentication is handled by Better Auth.

| Method | Endpoint      | Description                          |
| ------ | ------------- | ------------------------------------ |
| ALL    | `/api/auth/*` | Better Auth authentication endpoints |

Protected routes require a valid JWT token and an active user account. Access to certain endpoints also depends on the user's role.

### User Routes

Base path: `/api/users`

| Method | Endpoint      | Access        | Description                 |
| ------ | ------------- | ------------- | --------------------------- |
| GET    | `/search`     | Public        | Search donors               |
| GET    | `/me`         | Authenticated | Get current user profile    |
| PATCH  | `/me`         | Authenticated | Update current user profile |
| GET    | `/`           | Admin         | Get all users               |
| PATCH  | `/:id/status` | Admin         | Update user status          |
| PATCH  | `/:id/role`   | Admin         | Update user role            |

### Donation Routes

Base path: `/api/donations`

| Method | Endpoint      | Access                  | Description                          |
| ------ | ------------- | ----------------------- | ------------------------------------ |
| GET    | `/`           | Public                  | Get pending donation requests        |
| POST   | `/`           | Donor, Admin            | Create a donation request            |
| GET    | `/my`         | Authenticated           | Get current user's donation requests |
| GET    | `/all`        | Admin, Volunteer        | Get all donation requests            |
| GET    | `/:id`        | Authenticated           | Get donation request details         |
| PATCH  | `/:id`        | Donor, Admin, Volunteer | Update a donation request            |
| PATCH  | `/:id/accept` | Donor                   | Accept a donation request            |
| DELETE | `/:id`        | Donor, Admin            | Delete a donation request            |

### Dashboard Routes

Base path: `/api/dashboard`

| Method | Endpoint               | Access           | Description                                        |
| ------ | ---------------------- | ---------------- | -------------------------------------------------- |
| GET    | `/stats`               | Admin, Volunteer | Get dashboard statistics                           |
| GET    | `/donation-statistics` | Admin, Volunteer | Get daily, weekly, and monthly donation statistics |

### Funding Routes

Base path: `/api/funding`

| Method | Endpoint                   | Access           | Description                        |
| ------ | -------------------------- | ---------------- | ---------------------------------- |
| POST   | `/create-checkout-session` | Donor            | Create a Stripe checkout session   |
| GET    | `/my`                      | Donor            | Get current user's funding history |
| GET    | `/all`                     | Admin, Volunteer | Get all funding records            |
| POST   | `/webhook`                 | Stripe           | Handle Stripe payment events       |

### Chatbot Route

Base path: `/api/chatbot`

| Method | Endpoint | Access | Description                      |
| ------ | -------- | ------ | -------------------------------- |
| POST   | `/`      | Public | Send a message to the AI chatbot |

## User Roles and Permissions

| Feature                        | Donor | Volunteer | Admin |
| ------------------------------ | :---: | :-------: | :---: |
| Search donors                  |   ✓   |     ✓     |   ✓   |
| Create donation request        |   ✓   |     —     |   ✓   |
| Manage own donation requests   |   ✓   |     —     |   ✓   |
| Accept donation request        |   ✓   |     —     |   —   |
| View all donation requests     |   —   |     ✓     |   ✓   |
| View dashboard statistics      |   —   |     ✓     |   ✓   |
| Manage users                   |   —   |     —     |   ✓   |
| Manage funding records         |   —   |     ✓     |   ✓   |
| Make donations through funding |   ✓   |     —     |   —   |

## External Services

- **MongoDB:** Stores application data.
- **Better Auth:** Handles authentication and session management.
- **Stripe:** Processes funding payments and payment events.
- **Google Gemini AI:** Powers the blood donation chatbot.

## Live API URL

Will be added after deployment.

## Frontend Repository

[Blood Donation Application — Frontend](https://github.com/mdsakiblabs/blood-donation-client)

## Author

**Md. Sakib Hasan**
