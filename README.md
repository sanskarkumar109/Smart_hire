# Smart Hire

A full-stack web application that uses AI to generate personalized mock interviews based on job requirements. Built with Node.js, Express, MySQL, and Groq API.

## Features

- **User Authentication**: Secure signup/login with JWT tokens
- **Personalized Interviews**: AI-generated questions based on job details
- **Real-time Feedback**: Instant evaluation of answers using AI
- **Progress Tracking**: Save and review past interviews
- **Multiple Question Types**: Technical, behavioral, and scenario-based questions
- **Difficulty Levels**: Easy, Medium, Hard
- **Analytics Dashboard**: Track performance and usage

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Frontend**: Vanilla JavaScript, HTML, CSS
- **AI**: Groq API (LLaMA/Mixtral models)
- **Authentication**: JWT, bcrypt
- **Validation**: express-validator

## Project Structure

```
smart-hire/
├── backend/
│   ├── controllers/
│   │   ├── AuthController.js
│   │   ├── InterviewController.js
│   │   └── AnalyticsController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Interview.js
│   │   └── Analytics.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── interviews.js
│   │   └── analytics.js
│   ├── middleware/
│   │   └── auth.js
│   ├── config/
│   │   └── database.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── public/
├── database/
│   └── schema.sql
├── .env
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MySQL (v8 or higher)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sanskarkumar109/Smart_hire.git
cd smart-hire
```

### 2. Database Setup

1. Install MySQL and create a database:
```sql
CREATE DATABASE ai_interviewer;
```

2. Run the schema file:
```bash
mysql -u root -p ai_interviewer < database/schema.sql
```

### 3. Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
Create a `.env` file in the backend directory with:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=ai_interviewer
DB_PORT=3306

JWT_SECRET=your_jwt_secret_key_here

GROQ_API_KEY=your_groq_api_key_here
GROQ_BASE_URL=https://api.groq.com/openai/v1

PORT=3000
NODE_ENV=development
```

4. Start the backend server:
```bash
npm run dev
```

### 4. Frontend Setup

1. Navigate to frontend directory:
```bash
cd ../frontend
npm start
```

2. Serve the frontend (you can use any static server):
```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

### 5. Access the Application

- Frontend: http://localhost:8080
- Backend API: http://localhost:3000

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Interviews
- `POST /api/interviews` - Create new interview
- `GET /api/interviews` - Get user's interviews
- `GET /api/interviews/:id` - Get interview details
- `POST /api/interviews/answer` - Submit answer

### Analytics
- `GET /api/analytics/user` - Get user analytics
- `GET /api/analytics/interview/:id` - Get interview analytics
- `GET /api/analytics/overall` - Get overall analytics

## Groq API Integration

The application uses Groq API for:
- Generating personalized interview questions
- Evaluating user answers and providing feedback

Make sure to:
1. Sign up for Groq API at https://groq.com
2. Get your API key
3. Add it to the `.env` file

## Development

### Running Tests
```bash
cd backend
npm test
```

### Code Linting
```bash
cd backend
npm run lint
```

## Deployment

### Backend Deployment
1. Set `NODE_ENV=production` in `.env`
2. Use a process manager like PM2:
```bash
npm install -g pm2
pm2 start server.js --name "smart-hire"
```

### Database Deployment
- Use a cloud MySQL service (AWS RDS, Google Cloud SQL, etc.)
- Update connection settings in `.env`

### Frontend Deployment
- Deploy to any static hosting service (Netlify, Vercel, etc.)
- Update API base URL in `app.js` to point to deployed backend

## Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens for session management
- Input validation using express-validator
- CORS enabled for cross-origin requests
- Environment variables for sensitive data

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License 

## Support

For support, email 0703krsanskar@gmail.com or create an issue in the repository.
