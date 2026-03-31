import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ClipLoader } from 'react-spinners';
import './Results.css';

const Results = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    try {
      const response = await axios.get(`/api/interviews/${id}`);
      setInterview(response.data.interview);
      setAnswers(response.data.answers);
    } catch (error) {
      console.error('Error fetching results:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader size={50} color="#667eea" />
        <p>Loading your results...</p>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="error-container">
        <h2>Results not found</h2>
        <p>The interview results you're looking for don't exist.</p>
        <Link to="/dashboard" className="back-btn">Back to Dashboard</Link>
      </div>
    );
  }

  const totalScore = answers.reduce((sum, answer) => sum + Number(answer.score || 0), 0);
  const averageScore = answers.length > 0 ? (totalScore / answers.length).toFixed(1) : 0;

  const getScoreColor = (score) => {
    if (score >= 8) return '#4caf50';
    if (score >= 6) return '#ff9800';
    return '#f44336';
  };

  const getScoreLabel = (score) => {
    if (score >= 8) return 'Excellent';
    if (score >= 6) return 'Good';
    return 'Needs Improvement';
  };

  return (
    <div className="results-page">
      <div className="results-container">
        {/* Header */}
        <div className="results-header">
          <h1>Interview Results</h1>
          <p>{interview.job_title}</p>
          {interview.role && <p className="role">{interview.role}</p>}
        </div>

        {/* Overall Score */}
        <div className="overall-score">
          <div className="score-circle" style={{ backgroundColor: getScoreColor(averageScore) }}>
            <div className="score-number">{averageScore}</div>
            <div className="score-out-of">/10</div>
          </div>
          <div className="score-info">
            <h2>{getScoreLabel(averageScore)}</h2>
            <p>Overall Performance</p>
            <p className="score-details">
              {answers.length} questions answered | Average score: {averageScore}/10
            </p>
          </div>
        </div>

        {/* Detailed Results */}
        <div className="detailed-results">
          <h3>Detailed Feedback</h3>

          {answers.length === 0 ? (
            <div className="no-answers">
              <p>You haven't completed any questions in this interview yet.</p>
              <Link to={`/interview/${id}`} className="continue-btn">
                Continue Interview
              </Link>
            </div>
          ) : (
            <div className="answers-list">
              {answers.map((answer, index) => (
                <div key={answer.id} className="answer-card">
                  <div className="answer-header">
                    <h4>Question {index + 1}</h4>
                    <div className="question-type">{answer.type}</div>
                    <div
                      className="answer-score"
                      style={{ backgroundColor: getScoreColor(Number(answer.score || 0)) }}
                    >
                      {answer.score !== null && answer.score !== undefined ? `${answer.score}/10` : 'Pending'}
                    </div>
                  </div>

                  <div className="question-text">
                    <strong>Question:</strong> {answer.question_text}
                  </div>

                  <div className="user-answer">
                    <strong>Your Answer:</strong>
                    <p>{answer.user_answer}</p>
                  </div>

                  <div className="ai-feedback">
                    <strong>AI Feedback:</strong>
                    <p>{answer.ai_feedback || 'Feedback is still being generated.'}</p>
                  </div>

                  <div className="answer-date">
                    Answered on {new Date(answer.created_at).toLocaleDateString()} at{' '}
                    {new Date(answer.created_at).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="results-actions">
          <Link to={`/interview/${id}`} className="action-btn primary">
            {answers.length === 0 ? 'Start Interview' : 'Continue Interview'}
          </Link>
          <Link to="/create-interview" className="action-btn secondary">
            Create New Interview
          </Link>
          <Link to="/dashboard" className="action-btn tertiary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Results;
