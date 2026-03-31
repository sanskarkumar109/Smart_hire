import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaRobot, FaMoon, FaSun } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to={user ? '/home' : '/'} className="nav-logo">
          <FaRobot aria-hidden="true" />
          <span>Smart Hire</span>
        </Link>

        <div className="nav-menu">
          <a
            href="https://internshala.com"
            target="_blank"
            rel="noreferrer"
            className="nav-link"
          >
            Apply for Jobs
          </a>
          {user ? (
            <>
              <Link to="/home" className="nav-link">
                Home
              </Link>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link to="/create-interview" className="nav-link">
                Create Interview
              </Link>
              <span className="nav-user">Welcome, {user.name}</span>
              <button
                type="button"
                className="theme-toggle"
                onClick={toggleTheme}
                title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                {isDark ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
              </button>
              <button onClick={handleLogout} className="nav-button logout">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <button
                type="button"
                className="theme-toggle"
                onClick={toggleTheme}
                title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                {isDark ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
              </button>
              <Link to="/signup" className="nav-button signup">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
