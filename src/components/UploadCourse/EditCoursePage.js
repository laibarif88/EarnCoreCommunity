import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import CourseUploadForm from './CourseUploadForm';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/courses/`;

const EditCoursePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [courseData, setCourseData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        let data;
        if (location.state?.course) {
          data = location.state.course;
        } else {
          const response = await fetch(`${API_URL}${id}/`);
          data = await response.json();
        }

        setCourseData(data);
      } catch (error) {
        console.error('Error fetching course:', error);
        navigate('/courses');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourse();
  }, [id, location.state, navigate]);

  if (isLoading) return <div>Loading...</div>;
  if (!courseData) return <div>Course not found</div>;

  return <CourseUploadForm initialData={courseData} isEditMode={true} />;
};

export default EditCoursePage;