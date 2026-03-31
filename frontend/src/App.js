import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Components
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import HomePage from './pages/HomePage';
import Dashboard from './pages/Dashboard';
import CreateInterview from './pages/CreateInterview';
import Interview from './pages/Interview';
import Results from './pages/Results';

// Context
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Styles
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="App">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/home" element={<PrivateRoute><HomePage /></PrivateRoute>} />
                <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                <Route path="/create-interview" element={<PrivateRoute><CreateInterview /></PrivateRoute>} />
                <Route path="/interview/:id" element={<PrivateRoute><Interview /></PrivateRoute>} />
                <Route path="/results/:id" element={<PrivateRoute><Results /></PrivateRoute>} />
              </Routes>
            </main>
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return user ? children : <Navigate to="/login" />;
}

function Landing() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/home" />;
  }

  return (
    <div className="landing">
      <div className="landing-hero">
        <h1>Smart Hire</h1>
        <p>Practice interviews with personalized AI-generated questions and get instant feedback.</p>
        <div className="landing-buttons">
          <Link to="/signup" className="btn btn-primary">Get Started</Link>
          <Link to="/login" className="btn btn-secondary">Login</Link>
        </div>
      </div>

      <div className="features">
        <div className="feature-card">
          <h3>AI-Generated Questions</h3>
          <p>Get personalized interview questions based on your job requirements.</p>
        </div>
        <div className="feature-card">
          <h3>Instant Feedback</h3>
          <p>Receive detailed feedback and scoring on your answers.</p>
        </div>
        <div className="feature-card">
          <h3>Track Progress</h3>
          <p>Monitor your interview performance and improvement over time.</p>
        </div>
      </div>
    </div>
  );
}

export default App;
