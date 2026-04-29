import React, { useEffect } from 'react';
import { Box, Button, Text, Center, Image } from '@chakra-ui/react';
import './MediaKit.css';
import { Link } from 'react-router-dom';

const MediaKit = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    return (
        <Box className="media-game-container">
            {/* Header Section */}
            <Box className="media-game-header">
                <h1>Chris Gray's Media Kit </h1>
            </Box>

            <Center>
                <Image
                    src="/chrisMedia.jpg"
                    alt="Chris Gray"
                    width="680px" 
                    height="580px"
                    objectFit="cover"
                    mt={2}
                    mb={4}
                    borderRadius="10px"
                />
            </Center>

            {/* Main Content Section */}
            <Box className="media-game-content">
                <Text className="media-course-description">
                    If you're here, you're probably looking for a podcast guest, a speaker for your virtual or in person event, or a value packed training for your membership. We genuinely appreciate your visit!
                </Text>
                <h1 className='media-header'>About Chris</h1>
                <Text className="media-course-description">
                    Chris Gray is the co-owner of Red Palm Studios. A forward thinking marketing agency dedicated to serving big brands and small businesses within the trades industry. An entrepreneur at heart, Chris turned a personal passion into a thriving business with Bald Buck Seasoning. He continues to innovate through the Bald Buck Newsletter, a go to resource for senior citizens seeking relevant updates on the topics that matter most to them. As the founder of the EARN CORE COMMUNITY, Chris has brought together over 4,000 entrepreneurs, fostering collaboration and learning in a vibrant network. In addition, Chris is co-host of the Big Life Podcast, where he and Dmitri Smirnoff interview successful entrepreneurs.
                </Text>
                <Text className="media-course-description">
                    Away from the work, Chris is a devoted husband and father, a committed Brazilian jiu-jitsu practitioner, and an “undercover geek.” Whether he’s helping clients elevate their brand, perfecting a new seasoning blend, or sharpening his mediocre Jiu Jitsu skills, Chris brings unbridled passion and determination to every facet of his life.
                </Text>
            </Box>

            {/* CTA Button */}
            <div className="media-cta-container">
                <Link
                    to="https://www.dropbox.com/scl/fi/2i02qu2cyhwmuc8qalngv/profilepic1.heic?rlkey=iulrx5k1thhogn82snwo1h9vc&e=1&st=sxofyytb&dl=0"
                    style={{ textAlign: "center" }}
                    target="_blank" // This will open the link in a new tab
                >
                    <Button
                        className="media-cta"
                    >
                        👉 Click Here For His Profile Image
                    </Button>
                </Link>
            </div>
            <h1 className='media-list-header'>Discussion Topics Include But Are Not Limited To:</h1>
            <ul className="media-list" >
                <li>Entrepreneurship</li>
                <li>Jiu Jitsu</li>
                <li>Business</li>
                <li>Marketing (Digital, Social Media, Paid, Email etc)</li>
                <li>AI</li>
                <li>Lead Generation </li>
                <li>Family </li>
                <li>Community Building </li>
                <li>Newsletters</li>
            </ul>
            <h1 className='media-footer-header'>What Does Chris Want From You</h1>
            <Text className="media-course-description">
                Chris wants to add value to your followers by having an authentic yet tactical conversation with you. The goal is for your followers to walk away with a tip they can implement today. Chris will then post any assets you give on his social media and to his community.
            </Text>
            <Text className="media-course-description">
                For any further questions, please contact us <Link to="/contact" style={{ color: "#f05b33", fontWeight: 500 }}>Marisol@redpalm.us</Link>.
            </Text>
        </Box >
    );
};

export default MediaKit;
