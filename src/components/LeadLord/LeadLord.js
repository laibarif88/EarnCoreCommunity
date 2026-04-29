import React,{useEffect} from 'react';
import { Box, Button, Text, Stack, Center } from '@chakra-ui/react';
import '../HiringGame/HiringGame.css';
import { Link } from 'react-router-dom';

const LeadLord = () => {
  useEffect(() => {
    window.scrollTo(0, 0); 
  }, []);
  return (
    <Box className="hiring-game-container">
      {/* Header Section */}
      <Box className="hiring-game-header">
        <h1>Lead Lord</h1>
        <h5>How To Traffic Leads For Profit</h5>
      </Box>

      {/* Main Content Section */}
      <Box className="hiring-game-content">
        <Text className="course-description">
        Do you want to know how to generate a list of leads and make money from them?
        </Text>
        <Text className="course-description">
        This free course will show you how.
        </Text>
        <Text className="course-discovery">
          You will discover…..
        </Text>

        {/* Key Points List */}
        <ul className="discovery-list" style={{ marginLeft: 40 }}>
          <li>How Businesses Make Millions From a List of Leads</li>
          <li>How You Can Create Your Own List of Leads</li>
          <li>How You Can Profit From Selling Leads</li>
        </ul>
      </Box>

      {/* CTA Button */}
      <div className="cta-container">
        <Link to="/lead-lord-details" style={{ textAlign: Center }}>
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

export default LeadLord;