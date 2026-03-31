import React from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

const courses = [
  {
    id: 'rfscVS0vtbw',
    title: 'Learn Python - Full Course for Beginners [Tutorial]',
    channel: 'freeCodeCamp.org',
    thumbnail: 'https://i.ytimg.com/vi/rfscVS0vtbw/hqdefault.jpg',
    level: 'Beginner',
    topic: 'Python'
  },
  {
    id: 'kqtD5dpn9C8',
    title: 'Python for Beginners - Learn Coding with Python in 1 Hour',
    channel: 'Programming with Mosh',
    thumbnail: 'https://i.ytimg.com/vi/kqtD5dpn9C8/hqdefault.jpg',
    level: 'Beginner',
    topic: 'Python Fundamentals'
  },
  {
    id: 'WGJJIrtnfpk',
    title: 'Python Full Course - 12 Hours | Python For Beginners - Full Course | Python Tutorial | Edureka',
    channel: 'edureka!',
    thumbnail: 'https://i.ytimg.com/vi/WGJJIrtnfpk/hqdefault.jpg',
    level: 'Beginner to Intermediate',
    topic: 'Python Deep Dive'
  },
  {
    id: 'Oe421EPjeBE',
    title: 'Node.js and Express.js - Full Course',
    channel: 'freeCodeCamp.org',
    thumbnail: 'https://i.ytimg.com/vi/Oe421EPjeBE/hqdefault.jpg',
    level: 'Intermediate',
    topic: 'Backend Development'
  },
  {
    id: 'ysEN5RaKOlA',
    title: 'Learn web development as an absolute beginner',
    channel: 'Coder Coder',
    thumbnail: 'https://i.ytimg.com/vi/ysEN5RaKOlA/hqdefault.jpg',
    level: 'Beginner',
    topic: 'Web Development'
  },
  {
    id: '3PHXvlpOkf4',
    title: 'Build 15 JavaScript Projects - Vanilla JavaScript Course',
    channel: 'freeCodeCamp.org',
    thumbnail: 'https://i.ytimg.com/vi/3PHXvlpOkf4/hqdefault.jpg',
    level: 'Intermediate',
    topic: 'JavaScript Projects'
  }
];

const HomePage = () => {
  return (
    <div className="post-login-home">
      <section className="welcome-section">
        <h1>Welcome Back</h1>
        <p>Start an interview now or sharpen your skills with these technical courses.</p>
        <div className="quick-actions">
          <Link to="/create-interview" className="quick-action primary">Create Interview</Link>
          <Link to="/dashboard" className="quick-action secondary">Open Dashboard</Link>
        </div>
      </section>

      <section className="courses-section">
        <div className="section-head">
          <h2>Recommended Technical Courses</h2>
          <p>6 static YouTube picks to build stronger interview fundamentals.</p>
        </div>

        <div className="course-grid">
          {courses.map((course) => (
            <article key={course.id} className="course-card">
              <a
                href={`https://www.youtube.com/watch?v=${course.id}`}
                target="_blank"
                rel="noreferrer"
                className="thumb-link"
              >
                <img src={course.thumbnail} alt={course.title} className="course-thumb" loading="lazy" />
              </a>

              <div className="course-content">
                <div className="course-meta">
                  <span>{course.topic}</span>
                  <span>{course.level}</span>
                </div>
                <h3>{course.title}</h3>
                <p className="course-channel">Channel: {course.channel}</p>
                <a
                  href={`https://www.youtube.com/watch?v=${course.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="watch-link"
                >
                  Watch Course
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
