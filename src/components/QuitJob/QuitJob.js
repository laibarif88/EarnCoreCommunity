import React,{useEffect} from 'react';
import { Box, Button, Text, Center } from '@chakra-ui/react';
import '../HiringGame/HiringGame.css';
import { Link } from 'react-router-dom';

const QuitJob = () => {
  useEffect(() => {
    window.scrollTo(0, 0); 
  }, []);
  return (
    <Box className="hiring-game-container">
      {/* Header Section */}
      <Box className="hiring-game-header">
        <h1>How to Quit Your Job</h1>
        <h5>Even When You Don't Have One Lined Up</h5>
      </Box>

      {/* Main Content Section */}
      <Box className="hiring-game-content">
        <Text className="course-description">
        Do you want to quit your job even though you don't have one lined up?
        </Text>
        <Text className="course-description">
        This free course will show you how.
        </Text>
        <Text className="course-discovery">
          You will discover…..
        </Text>

        {/* Key Points List */}
        <ul className="discovery-list" style={{ marginLeft: 40 }}>
          <li>How To Prepare To Leave Your Job</li>
          <li>What To Do While You Are Jobless</li>
          <li>How To Earn Money While You're Unemployed</li>
        </ul>
      </Box>

      {/* CTA Button */}
      <div className="cta-container">
        <Link to="/quit-job-details" style={{ textAlign: Center }}>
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

export default QuitJob;