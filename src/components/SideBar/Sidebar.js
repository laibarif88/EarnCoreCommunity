import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Icon, Drawer, DrawerBody, DrawerHeader, DrawerContent, DrawerCloseButton, DrawerOverlay,
  Button, Box, VStack, Text, Flex, Divider, Input, Spacer, useBreakpointValue
} from '@chakra-ui/react';
import { HamburgerIcon } from '@chakra-ui/icons';
import {
  FaChevronDown, FaPlus, FaUsers, FaBook, FaSearch, FaHashtag, FaHandshake, FaBullhorn,
  FaGraduationCap, FaShoppingCart, FaCloud, FaDollarSign, FaGavel, FaComments, FaNetworkWired,
  FaRobot, FaCoins, FaCode, FaThumbsUp, FaCogs, FaCheck, FaShieldAlt, FaChalkboardTeacher,
  FaUserTie, FaHeart, FaExchangeAlt, FaLightbulb, FaRocket, FaPen, FaBriefcase, FaChartLine,
  FaSmile
} from 'react-icons/fa';
import { GiShop, GiSpeedometer, GiHighGrass, GiCutDiamond, GiGamepad } from 'react-icons/gi';
import { IoMdBusiness } from 'react-icons/io';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faList } from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import CreatePostModal from '../CreatePostModal/CreatePostModal';
import { useSearch } from '../../searchContext';

const Sidebar = ({ onCommunityClick, onCreatePostClick, addPost, isLoggedIn, username, handleLogout }) => {
  console.log("Sidebar isLoggedIn:", isLoggedIn); // Debugging
  console.log("Sidebar username:", username);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const [communities, setCommunities] = useState([]);
  const [courses, setCourses] = useState([]);
  const [userRole, setUserRole] = useState('');
  const [userID, setUserID] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { setSearchGlobalQuery } = useSearch(); // ✅ Get search function
  const [localQuery, setLocalQuery] = useState(""); // ✅ Store input locally

  const handleSearchChange = (e) => {
    setLocalQuery(e.target.value); // ✅ Update local state as user types
  };

  const handleSearchSubmit = (e) => {
    if (e.key === "Enter") {
      setSearchGlobalQuery(localQuery.toLowerCase()); // ✅ Save search query globally
      setIsDrawerOpen(false); // ✅ Close sidebar on Enter
      setLocalQuery(""); // ✅ Reset input field
    }
  };


  // Fetch user data from localStorage
  useEffect(() => {
    const role = localStorage.getItem('userRole');
    const id = localStorage.getItem('userID');

    if (role && id) {
      setUserRole(role);
      setUserID(id);
    }
  }, []);

  // Fetch communities and courses
  useEffect(() => {
    fetchCommunities();
    fetchCourses();
  }, []);

  const fetchCommunities = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/communities/`);
      setCommunities(response.data);
    } catch (error) {
      console.error('Error fetching communities:', error);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/courses/`);
      const activeCourses = response.data.filter(course => course.status === 'active');
      setCourses(activeCourses);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  // Icon mapping for communities and courses
  const iconMapping = {
    gamepad: GiGamepad,
    smile: FaSmile,
    thumbsUp: FaThumbsUp,
    gear: FaCogs,
    check: FaCheck,
    support: FaShieldAlt,
    grass: GiHighGrass,
    lightbulb: FaLightbulb,
    rocket: FaRocket,
    bullhorn: FaBullhorn,
    cloud: FaCloud,
    dollar: FaDollarSign,
    gavel: FaGavel,
    handshake: FaHandshake,
    cart: FaShoppingCart,
    shop: GiShop,
    speedometer: GiSpeedometer,
    business: IoMdBusiness,
    chalkboard: FaChalkboardTeacher,
    userTie: FaUserTie,
    heart: FaHeart,
    exchange: FaExchangeAlt,
    graduationCap: FaGraduationCap,
    chart: FaChartLine,
    pen: FaPen,
    briefcase: FaBriefcase,
    diamond: GiCutDiamond,
    users: FaUsers,
    book: FaBook,
    comments: FaComments,
    network: FaNetworkWired,
    robot: FaRobot,
    coins: FaCoins,
    code: FaCode,
  };

  // Handle dropdown toggle
  const handleDropdownToggle = (item) => {
    setOpenDropdown((prev) => (prev === item ? null : item));
  };

  // Handle navigation
  const handleNavigation = (path, keyword = null) => {
    if (keyword) {
      onCommunityClick(keyword);
    }else {
      handleFeedClick(); // This will show all posts
    }
    navigate(path);
    setOpenDropdown(null);
    setIsDrawerOpen(false); // Close drawer on small screens
  };

  // Handle create post click
  const handleCreatePostClick = () => {
    setIsModalOpen(true);
    setIsDrawerOpen(false); // Close drawer on small screens
  };

  // Handle modal close
  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  // Define dropdown items dynamically
  const dropdownItems = {
    Communities: communities.map((community) => {
      const IconComponent = iconMapping[community.icon_name] || FaUsers;
      return {
        label: community.label,
        keyword: community.keyword,
        path: '/',
        icon: <Icon as={IconComponent} style={{ color: community.icon_color }} />,
      };
    }),
    Courses: courses.map((course) => {
      const IconComponent = iconMapping[course.icon_name] || FaBook;
      return {
        label: course.label,
        path: `/courses/${course.id}`,
        icon: <Icon as={IconComponent} style={{ color: course.icon_color }} />,
      };
    }),
    Contact: [
      {
        label: 'Contact Us',
        path: '/contact-us',
        icon: <Icon as={FaHandshake} color="blue.400" />,
      },
      {
        label: 'Media Kit',
        path: '/media-kit',
        icon: <Icon as={FaBullhorn} color="orange.400" />,
      },
    ],
  };

  // Responsive values
  const drawerWidth = useBreakpointValue({ base: '100%', md: '300px' });
  // const handleFeedClick = () => {
  //   setSearchGlobalQuery(""); // ✅ Clear search query
  //   navigate("/"); // ✅ Navigate to home
  //   setIsDrawerOpen(false); // ✅ Close sidebar
  // };
  const handleFeedClick = () => {
    setSearchGlobalQuery(""); // Clear search query
    onCommunityClick("");
    window.dispatchEvent(new CustomEvent('resetFeed'));
    navigate("/"); // Navigate to home
    setIsDrawerOpen(false); // Close sidebar
  };

  return (
    <>
      {/* Hamburger Menu for Small Screens */}
      <Button
        display={{ base: "block", md: "none" }}
        onClick={() => setIsDrawerOpen(true)}
        position="fixed"
        top="15px"
        right="15px"
        bg="white"
        color="#f05b33"
        _hover={{ bg: "#d94d2e" }}
        zIndex="1200"
        size="lg"
        p="1px"
        w="40px"
        h="40px"
      >
        <HamburgerIcon boxSize={8} /> {/* Increases icon size */}
      </Button>


      {/* Drawer for Small Screens */}
      <Drawer isOpen={isDrawerOpen} placement="right" onClose={() => setIsDrawerOpen(false)}>
        <DrawerOverlay />
        <DrawerContent bg="white" width={drawerWidth} height="100%">
          <DrawerCloseButton />
          <DrawerHeader color="#f05b33">Menu</DrawerHeader>
          <Box w="96%" px="20px" mb="10px">
            <Flex align="center" p="1" borderRadius="md" bg="gray.100">
              <FaSearch color="#f05b33" />
              <Input
                type="text"
                placeholder="Search here..."
                value={localQuery}
                onChange={handleSearchChange}
                onKeyDown={handleSearchSubmit}
                ml="2"
                border="none"
                bg="transparent"
                _focus={{ outline: "none" }}
              />
            </Flex>
          </Box>
          <Divider />
          <DrawerBody overflowY="auto">
            <Flex direction="column" height="100%">
              <VStack align="start" spacing={4} mt="20px">
                {/* Feed Link with faList Icon */}
                <NavLink
                  to="/"
                  onClick={handleFeedClick}
                  style={{ textDecoration: 'none' }}
                  _hover={{ textDecoration: 'none' }}
                >
                  <Flex
                    align="center"
                    p="10px"
                    borderRadius="md"
                    width="260px"
                    bg="#f05b33"
                    color="white"
                    height="45px"
                    style={{ marginTop: '-4px' }}
                  >
                    <FontAwesomeIcon icon={faList} style={{ marginRight: '8px', color: 'white', marginTop: '1px' }} />
                    <Text fontWeight="bold" fontSize="lg" color="white" style={{ marginTop: '22px', marginRight: '45px' }}>Feed</Text>
                  </Flex>
                </NavLink>
                <Divider />

                {/* Dropdown Items */}
                {Object.keys(dropdownItems).map((category) => (
                  <Box w="100%" key={category}>
                    <Flex
                      align="center"
                      cursor="pointer"
                      onClick={() => handleDropdownToggle(category)}
                      _hover={{ bg: '#f05b33', color: 'white' }}
                      transition="all 0.2s"
                      p={1}
                      mt={1}
                      mb={0}
                      height="50px"
                      borderRadius="md"
                    >
                      <Text mt="4" fontSize="1rem" fontWeight="bold" _hover={{ color: 'white' }} color="inherit">{category}</Text>
                      <Icon style={{ marginTop: '-5px' }} as={FaChevronDown} ml="auto" />
                    </Flex>
                    {openDropdown === category && (
                      <VStack pl={2} align="start" spacing="0"> {/* Reduced spacing to 0 */}
                        {dropdownItems[category].map((item) => (
                          <Flex
                            key={item.label}
                            align="center"
                            _hover={{ bg: '#f05b33', color: 'white', cursor: "pointer" }}
                            transition="all 0.2s"
                            p={5}
                            mt={2}
                            height="52px"
                            width="200px"
                            borderRadius="md"
                            onClick={() => handleNavigation(item.path, item.keyword)}
                          >
                            <Box mt="-2">{item.icon}</Box>
                            <Text
                              ml={2}
                              mt="3"
                              fontSize="1rem"
                              _hover={{ color: 'white' }} // Explicitly set hover color for text
                              color="inherit" // Inherit color from parent
                            >
                              {item.label}
                            </Text>
                          </Flex>
                        ))}
                      </VStack>
                    )}
                  </Box>
                ))}
                <Divider />
              </VStack>

              {/* Spacer to push Create Post Button to the bottom */}
              <Spacer />

              {/* Create Post Button */}
              <Button
                onClick={handleCreatePostClick}
                bg="#f05b33"
                color="white"
                _hover={{ bg: 'white', color: '#f05b33', border: '1px solid #f05b33' }}
                leftIcon={<FaPlus />}
                transition="all 0.2s"
                width="100%"
                borderRadius="md"
                sx={{
                  height: { base: '40px', md: 'auto' }, // Increased height for small screens
                }}
                mb={4} // Margin bottom for spacing
              >
                Create Post
              </Button>
            </Flex>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      {/* Sidebar for Large Screens */}
      <Box
        display={{ base: 'none', md: 'block' }}
        width="250px"
        bg="white"
        color="black"
        height="calc(100vh - 71px)"
        position="fixed"
        left="0"
        top="71px"
        p="3"
        borderRight="2px solid #f05b33"
        overflowY="auto"
      >
        <Flex direction="column" height="100%">
          <VStack align="start" spacing={1}>
           {/* Feed Link with faList Icon */}
            <NavLink
              to="/"
              onClick={handleFeedClick}
              style={{ textDecoration: 'none' }}
              _hover={{ textDecoration: 'none' }}
            >
              <Flex
                align="center"
                p="10px"
                borderRadius="md"
                width="220px"
                bg="#f05b33"
                color="white"
                height="45px"
                style={{ marginTop: '19px' }}
              >
                <FontAwesomeIcon icon={faList} style={{ marginRight: '8px', color: 'white', marginTop: '1px' }} />
                <Text fontWeight="bold" fontSize="lg" color="white" style={{ marginTop: '22px', marginRight: '45px' }}>Feed</Text>
              </Flex>
            </NavLink>
            <Divider />

            {/* Dropdown Items */}
            {Object.keys(dropdownItems).map((category) => (
              <Box w="100%" key={category}>
                <Flex
                  align="center"
                  cursor="pointer"
                  onClick={() => handleDropdownToggle(category)}
                  _hover={{ bg: '#f05b33', color: 'white' }}
                  transition="all 0.2s"
                  p={2}
                  mt={2}
                  height="50px"
                  borderRadius="md"
                >
                  <Text mt="4" fontWeight="bold" _hover={{ color: 'white' }} color="inherit" >{category}</Text>
                  <Icon style={{ marginTop: '-5px' }} as={FaChevronDown} ml="auto" />
                </Flex>
                {openDropdown === category && (
                  <VStack pl={2} align="start" spacing="0"> {/* Reduced spacing to 0 */}
                    {dropdownItems[category].map((item) => (
                      <Flex
                        key={item.label}
                        align="center"
                        _hover={{ bg: '#f05b33', color: 'white', cursor: "pointer" }}
                        transition="all 0.2s"
                        p={5}
                        mt={2}
                        height="52px"
                        width="200px"
                        borderRadius="md"
                        onClick={() => handleNavigation(item.path, item.keyword)}
                      >
                        <Box mt="0">{item.icon}</Box>
                        <Text
                          ml={2}
                          mt="5"
                          _hover={{ color: 'white' }} // Explicitly set hover color for text
                          color="inherit" // Inherit color from parent
                        >
                          {item.label}
                        </Text>
                      </Flex>
                    ))}
                  </VStack>
                )}
              </Box>
            ))}
            <Divider />
          </VStack>

          {/* Spacer to push Create Post Button to the bottom */}
          <Spacer />

          {/* Create Post Button */}
          <Button
            onClick={handleCreatePostClick}
            bg="#f05b33"
            color="white"
            _hover={{ bg: 'white', color: '#f05b33', border: '1px solid #f05b33' }}
            leftIcon={<FaPlus />}
            transition="all 0.2s"
            width="100%"
            borderRadius="md"
            height={"45px"} // Increased height for small screens
            mb={4} // Margin bottom for spacing
          >
            Create Post
          </Button>
        </Flex>
      </Box>

      {/* Create Post Modal */}
      <CreatePostModal isOpen={isModalOpen} onClose={handleModalClose} userRole={userRole} userID={userID} addPost={addPost} />
    </>
  );
};

export default Sidebar;