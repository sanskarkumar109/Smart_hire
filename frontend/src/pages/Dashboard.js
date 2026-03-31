import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ClipLoader } from 'react-spinners';
import { FaPlus, FaRegFileAlt } from 'react-icons/fa';
import './Dashboard.css';

const Dashboard = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const response = await axios.get('/api/interviews');
      setInterviews(response.data.interviews);
    } catch (error) {
      console.error('Error fetching interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader size={50} color="#667eea" />
        <p>Loading your interviews...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Your Interview Dashboard</h1>
        <p>Manage your AI-powered interview practice sessions</p>
      </div>

      <div className="dashboard-actions">
        <Link to="/create-interview" className="create-interview-btn">
          <span className="icon"><FaPlus aria-hidden="true" /></span>
          Create New Interview
        </Link>
      </div>

      <div className="interviews-section">
        <h2>Your Interviews</h2>

        {interviews.length === 0 ? (
          <div className="no-interviews">
            <div className="no-interviews-icon"><FaRegFileAlt aria-hidden="true" /></div>
            <h3>No interviews yet</h3>
            <p>Start your first AI-powered interview practice session!</p>
            <Link to="/create-interview" className="create-first-btn">
              Create Your First Interview
            </Link>
          </div>
        ) : (
          <div className="interviews-grid">
            {interviews.map((interview) => (
              <div key={interview.id} className="interview-card">
                <div className="interview-header">
                  <h3>{interview.job_title}</h3>
                  <span className={`difficulty ${interview.difficulty.toLowerCase()}`}>
                    {interview.difficulty}
                  </span>
                </div>

                <div className="interview-details">
                  {interview.role && (
                    <p><strong>Role:</strong> {interview.role}</p>
                  )}
                  {interview.experience && (
                    <p><strong>Experience:</strong> {interview.experience}</p>
                  )}
                  <p><strong>Created:</strong> {new Date(interview.created_at).toLocaleDateString()}</p>
                </div>

                <div className="interview-actions">
                  <Link
                    to={`/interview/${interview.id}`}
                    className="action-btn primary"
                  >
                    Start Interview
                  </Link>
                  <Link
                    to={`/results/${interview.id}`}
                    className="action-btn secondary"
                  >
                    View Results
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
