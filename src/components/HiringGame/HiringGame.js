import React,{useEffect} from 'react';
import { Box, Button, Text, Stack, Center } from '@chakra-ui/react';
import './HiringGame.css';
import { Link } from 'react-router-dom';

const HiringGame = () => {
  useEffect(() => {
    window.scrollTo(0, 0); 
  }, []);
  return (
    <Box className="hiring-game-container">
      {/* Header Section */}
      <Box className="hiring-game-header">
        <h1>Mastering The Hiring Game</h1>
        <h5>How To Hire Top Talent</h5>
      </Box>

      {/* Main Content Section */}
      <Box className="hiring-game-content">
        <Text className="course-description">
          Do you know how to consistently hire top talent?
        </Text>
        <Text className="course-description">
          Most business owners don’t. This free course will show you how.
        </Text>
        <Text className="course-discovery">
          You will discover…..
        </Text>

        {/* Key Points List */}
        <ul className="discovery-list" style={{ marginLeft: 40 }}>
          <li>How To Find the Top Talent Before Your Competitors Do</li>
          <li>How To Avoid Hiring The Wrong People</li>
          <li>How To Avoid Being Fooled By Interviewees</li>
        </ul>
      </Box>

      {/* CTA Button */}
      <div className="cta-container">
        <Link to="/hiring-game-details" style={{ textAlign: Center }}>
          <Button
            className="hiring-game-cta"
          >
            👉 Tap Here To Unlock This Course - FREE
          </Button>
        </Link>
      </div>
    </Box >
  );
};

export default HiringGame;
