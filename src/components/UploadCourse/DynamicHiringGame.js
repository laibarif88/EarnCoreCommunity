import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Button, Text, Link } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import '../HiringGame/HiringGame.css';
import axios from 'axios';

const DynamicHiringGame = () => {
  const { courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchCourseData = async () => {
      try {
        // Add validation for courseId
        if (!courseId) {
          throw new Error("Course ID is missing");
        }
        
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/accounts/courses/${courseId}/`
        );
        setCourseData(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCourseData();
  }, [courseId]);

  if (loading) return (
    <div className="load-spinner-container">
      <div className="load-spinner"></div>
      <p>Loading course details...</p>
    </div>
  );;
  if (error) return <Box>Error loading course: {error}</Box>;
  if (!courseData) return <Box>Course not found</Box>;

  return (
    <Box className="hiring-game-container">
      {/* Header Section */}
      <Box className="hiring-game-header">
        <h1>{courseData.label}</h1>
        <h5>{courseData.subtitle}</h5>
      </Box>

      {/* Main Content Section */}
      <Box className="hiring-game-content">
        <Text className="course-description">
          {courseData.description.split('\n').map((paragraph, index) => (
            <span key={index}>
              {paragraph}
              <br />
            </span>
          ))}
        </Text>
        <Text className="course-discovery">
          You will discover…..
        </Text>

        {/* Key Points List */}
        <ul className="discovery-list" style={{ marginLeft: 40 }}>
          {courseData.key_points.map((point, index) => (
            <li key={index}>{point.text}</li>
          ))}
        </ul>
      </Box>

      {/* CTA Button */}
      <div className="cta-container">
        <RouterLink to={`/course-details/${courseId}`} style={{ textAlign: 'center' }}>
          <Button className="hiring-game-cta">
            👉 Tap Here To Unlock This Course - FREE
          </Button>
        </RouterLink>
      </div>
    </Box>
  );
};

export default DynamicHiringGame;