import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CourseCard from './CourseCard';
import './CoursePage.css';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/courses/`;

const CoursePage = () => {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch courses from the backend
  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      console.log('Fetched courses:', data);

      if (Array.isArray(data)) {
        setCourses(data); // Handle array response
      } else if (data.data && Array.isArray(data.data)) {
        setCourses(data.data); // Handle nested "data" array
      } else {
        console.error('Invalid courses data format:', data);
        setCourses([]); // Default to an empty array for invalid formats
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Handle edit - navigate to edit page with course ID
  const handleEdit = (course) => {
    navigate(`/courses/edit/${course.id}`, { state: { course } });
  };

  // Handle delete
  const handleDeleteCourse = async (id) => {
    try {
      await fetch(`${API_URL}${id}/`, { method: 'DELETE' });
      setCourses((prevCourses) =>
        prevCourses.filter((course) => course.id !== id)
      );
      fetchCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  return (
    <div className="course-page">
      <h1>COURSES</h1>

      <button 
        className="course-add-button" 
        onClick={() => navigate('/courses/new')}
      >
        Add Course
      </button>

      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <div className="course-grid">
          {Array.isArray(courses) && courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEdit={() => handleEdit(course)}
              onDelete={() => handleDeleteCourse(course.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CoursePage;