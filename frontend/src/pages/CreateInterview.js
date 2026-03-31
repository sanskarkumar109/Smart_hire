import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ClipLoader } from 'react-spinners';
import './CreateInterview.css';

const CreateInterview = () => {
  const [formData, setFormData] = useState({
    jobTitle: '',
    jobDescription: '',
    role: '',
    experience: '',
    skills: '',
    difficulty: 'Medium'
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/api/interviews', formData);
      toast.success('Interview created successfully!');

      // Navigate to start the interview
      navigate(`/interview/${response.data.interviewId}`);
    } catch (error) {
      console.error('Error creating interview:', error);
      toast.error('Failed to create interview. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-interview">
      <div className="form-container">
        <div className="form-header">
          <h1>Create New Interview</h1>
          <p>Fill in the job details to generate personalized AI interview questions</p>
        </div>

        <form onSubmit={handleSubmit} className="interview-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="jobTitle">Job Title *</label>
              <input
                type="text"
                id="jobTitle"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                required
                placeholder="e.g., Software Engineer, Product Manager"
              />
            </div>

            <div className="form-group">
              <label htmlFor="role">Role</label>
              <input
                type="text"
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                placeholder="e.g., Frontend Developer, Senior Analyst"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="jobDescription">Job Description</label>
            <textarea
              id="jobDescription"
              name="jobDescription"
              value={formData.jobDescription}
              onChange={handleChange}
              rows="4"
              placeholder="Describe the job responsibilities, requirements, and company information..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="experience">Experience Level</label>
              <input
                type="text"
                id="experience"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                placeholder="e.g., 2-3 years, Mid-level, Senior"
              />
            </div>

            <div className="form-group">
              <label htmlFor="difficulty">Difficulty Level</label>
              <select
                id="difficulty"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="skills">Required Skills</label>
            <input
              type="text"
              id="skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="e.g., JavaScript, React, Node.js, Python (comma-separated)"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="cancel-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-btn"
              disabled={loading || !formData.jobTitle.trim()}
            >
              {loading ? (
                <>
                  <ClipLoader size={20} color="#fff" />
                  Generating Interview...
                </>
              ) : (
                'Generate Interview Questions'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateInterview;