# FinTrack AI - AI-Powered Expense Tracker

A modern full-stack web application for tracking income, expenses, budgets, and financial insights using AI-powered analytics.

## Tech Stack

### Frontend
- **React.js** (v18) with Hooks & Context API
- **Tailwind CSS** for responsive styling & dark mode
- **React Router** for client-side routing
- **Framer Motion** for smooth animations
- **Recharts** for interactive charts
- **Axios** for HTTP requests
- **React Icons** for UI icons

### Backend
- **Node.js** with **Express.js**
- **MongoDB** with **Mongoose** ODM
- **JWT Authentication** with bcrypt password hashing
- **OpenAI API** for AI-powered insights
- **Socket.io** for real-time notifications
- **PDFKit** for PDF report generation
- **express-rate-limit** for API security

### Deployment
- Frontend: **Vercel**
- Backend: **Render**
- Database: **MongoDB Atlas**

## Features

### Core Features
- User authentication (email/password + Google OAuth)
- Dashboard with financial overview and charts
- Income & expense management with categories
- Budget management with progress tracking
- AI-powered financial insights and recommendations
- PDF/CSV report export
- Dark/Light mode
- Responsive mobile-friendly design

### Advanced Features
- AI chatbot financial assistant
- Monthly expense prediction
- Financial health score calculation
- Spending pattern analysis
- Category-wise budget alerts
- Real-time notifications via Socket.io
- Multi-currency support

## Project Structure

```
fintrack-ai/
├── client/                     # React frontend
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── ai/            # AI insight components
│       │   ├── budgets/       # Budget components
│       │   ├── common/        # Shared components (Navbar, Modal, etc.)
│       │   ├── dashboard/     # Dashboard widgets (StatsCard, Charts)
│       │   └── transactions/  # Transaction components
│       ├── contexts/          # React contexts (Auth, Theme)
│       ├── hooks/             # Custom hooks
│       ├── layouts/           # Page layouts
│       ├── pages/             # Route pages
│       ├── services/          # API service layer
│       └── utils/             # Helpers and constants
├── server/                    # Express backend
│   ├── config/               # Database config
│   ├── controllers/          # Route controllers
│   ├── middleware/           # Auth, validation, error handling
│   ├── models/              # Mongoose schemas
│   ├── routes/              # API routes
│   ├── services/            # OpenAI, Email services
│   └── utils/               # Helper utilities
└── ...
```

## Database Models

### User
- name, email, password (hashed), googleId, avatar, currency, monthlyBudget
- Password reset token support

### Transaction
- user (ref), type (income/expense), category, amount, description, date
- Recurring transaction support (isRecurring, recurringInterval)
- Receipt URL support

### Budget
- user (ref), category, limit, month, year, spent (computed)
- Unique compound index on user+category+month+year

### Notification
- user (ref), type (budget_alert/milestone/reminder/insight), title, message
- Read/unread tracking

### FinancialGoal
- user (ref), title, targetAmount, currentAmount, deadline, category
- Auto-completion when target reached

### AIInsight
- user (ref), type (spending_pattern/saving_tip/unusual_spending/prediction/health_score/recommendation)
- title, message, severity (info/warning/success/danger), metadata

## API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login user |
| POST | `/google` | Google OAuth login |
| GET | `/me` | Get current user |
| PUT | `/profile` | Update profile |
| POST | `/forgot-password` | Send reset email |
| PUT | `/reset-password/:token` | Reset password |
| DELETE | `/delete` | Delete account |

### Transactions (`/api/transactions`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List transactions (with filters/pagination) |
| GET | `/summary` | Monthly summary (income, expenses, categories) |
| GET | `/monthly` | Yearly monthly breakdown |
| GET | `/:id` | Get single transaction |
| POST | `/` | Create transaction |
| PUT | `/:id` | Update transaction |
| DELETE | `/:id` | Delete transaction |

### Budgets (`/api/budgets`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List budgets (with spent computation) |
| POST | `/` | Create budget |
| PUT | `/:id` | Update budget |
| DELETE | `/:id` | Delete budget |

### AI Insights (`/api/ai`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/insights` | Get saved insights |
| POST | `/insights/generate` | Generate new AI insights |
| GET | `/health-score` | Get financial health score |
| POST | `/chat` | Chat with AI assistant |
| GET | `/predict` | Get expense prediction |

### Reports (`/api/reports`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/monthly` | Monthly financial report |
| GET | `/csv` | Export transactions as CSV |
| GET | `/pdf` | Export monthly report as PDF |

### Notifications (`/api/notifications`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List notifications |
| PUT | `/read/:id` | Mark as read |
| PUT | `/read-all` | Mark all as read |
| DELETE | `/:id` | Delete notification |

### Financial Goals (`/api/goals`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List goals |
| POST | `/` | Create goal |
| PUT | `/:id` | Update goal |
| PUT | `/:id/progress` | Add progress |
| DELETE | `/:id` | Delete goal |

## Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- OpenAI API key (for AI features)
- Google OAuth credentials (for Google login)

### 1. Clone the repository
```bash
git clone <repository-url>
cd fintrack-ai
```

### 2. Install dependencies
```bash
npm run install-all
```

### 3. Configure environment variables

**Backend** (`server/.env`):
```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/fintrack
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=30d
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
OPENAI_API_KEY=your_openai_api_key
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password
FRONTEND_URL=http://localhost:3000
PORT=5000
```

**Frontend** (`client/.env`):
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id
```

### 4. Run the application

**Development mode** (both frontend & backend):
```bash
npm run dev
```

**Or run separately:**
```bash
# Backend
cd server && npm run dev

# Frontend
cd client && npm start
```

The app will be available at `http://localhost:3000`.

## Deployment

### MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a database user and whitelist your IP
3. Get your connection string and add it to `server/.env`

### Backend on Render
1. Push code to GitHub
2. Create a new **Web Service** on [Render](https://render.com)
3. Connect your repository
4. Configure:
   - Build command: `cd server && npm install`
   - Start command: `cd server && node server.js`
   - Add all environment variables from `server/.env`

### Frontend on Vercel
1. Push code to GitHub
2. Import project on [Vercel](https://vercel.com)
3. Configure:
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `build`
   - Add environment variables from `client/.env`

## AI Features

The AI module uses OpenAI's GPT model to analyze spending patterns and generate personalized insights:

- **Spending Pattern Analysis**: Compares current vs previous month spending
- **Category Analysis**: Identifies top spending categories
- **Saving Tips**: Generates personalized saving recommendations
- **Unusual Spending Detection**: Flags abnormal spending patterns
- **Expense Prediction**: Predicts next month's expenses using trend analysis
- **Financial Health Score**: Calculates score (0-100) based on income/expense ratio
- **AI Chat Assistant**: Conversational AI for financial advice

Without an OpenAI API key, the system falls back to deterministic rule-based insights.

## Testing

```bash
# Backend
cd server && npm test

# Frontend
cd client && npm test
```

## Contributing

Contributions are welcome! Please read the contributing guidelines before submitting PRs.

## License

MIT License - see LICENSE file for details.
