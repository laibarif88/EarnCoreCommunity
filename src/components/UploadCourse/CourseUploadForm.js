import React, { useState, useEffect } from 'react';
import {
  Box, Button, Input, Textarea, FormControl,
  FormLabel, VStack, HStack, useToast,
  Heading, IconButton, SimpleGrid, Text, Select,
  useBreakpointValue, Stack, Flex
} from '@chakra-ui/react';
import { AddIcon, DeleteIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import {
  FaSmile, FaThumbsUp, FaCheck, FaShieldAlt, FaLightbulb,
  FaRocket, FaBullhorn, FaCloud, FaDollarSign, FaGavel,
  FaHandshake, FaShoppingCart, FaChalkboardTeacher, FaUserTie,
  FaHeart, FaExchangeAlt, FaGraduationCap, FaChartLine, FaPen,
  FaBriefcase, FaUsers, FaBook, FaComments, FaNetworkWired,
  FaRobot, FaCoins, FaCode
} from 'react-icons/fa';
import {
  GiGamepad, GiHighGrass, GiShop, GiSpeedometer,
  GiCutDiamond
} from 'react-icons/gi';
import { IoMdBusiness } from 'react-icons/io';

const iconMapping = {
  gamepad: GiGamepad,
  smile: FaSmile,
  thumbsUp: FaThumbsUp,
  gear: FaShieldAlt,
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

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/courses/`;

const CourseUploadForm = ({ initialData, isEditMode = false }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [courseData, setCourseData] = useState({
    label: '',
    icon_name: 'gamepad',
    icon_color: '#2c3e50',
    description: '',
    subtitle: '',
    key_points: [],
    steps: [],
    resource_sheets: []
  });
  const [currentStep, setCurrentStep] = useState({
    title: '',
    description: '',
    videos: []
  });
  const [currentVideo, setCurrentVideo] = useState({
    title: '',
    url: ''
  });
  const [currentResourceSheet, setCurrentResourceSheet] = useState({
    title: '',
    url: ''
  });
  const toast = useToast();
  const navigate = useNavigate();
  const isMobile = useBreakpointValue({ base: true, md: false });
  const gridColumns = useBreakpointValue({ base: 1, md: 2 });

  useEffect(() => {
    if (initialData) {
      // Transform data to match frontend expectations
      const formattedData = {
        ...initialData,
        key_points: initialData.key_points?.map(kp => kp.text) || [],
        steps: initialData.steps?.map(step => ({
          title: step.title,
          description: step.description,
          videos: step.videos
        })) || [],
        resource_sheets: initialData.resource_sheets || []
      };
      setCourseData(formattedData);
    }
  }, [initialData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCourseData(prev => ({ ...prev, [name]: value }));
  };

  const addKeyPoint = () => {
    const keyPoint = document.getElementById('key-point-input').value;
    if (keyPoint.trim()) {
      setCourseData(prev => ({
        ...prev,
        key_points: [...prev.key_points, keyPoint]
      }));
      document.getElementById('key-point-input').value = '';
    }
  };

  const removeKeyPoint = (index) => {
    setCourseData(prev => ({
      ...prev,
      key_points: prev.key_points.filter((_, i) => i !== index)
    }));
  };

  const addVideoToStep = () => {
    if (currentVideo.title && currentVideo.url) {
      setCurrentStep(prev => ({
        ...prev,
        videos: [...prev.videos, currentVideo]
      }));
      setCurrentVideo({ title: '', url: '' });
    }
  };

  const removeVideoFromStep = (index) => {
    setCurrentStep(prev => ({
      ...prev,
      videos: prev.videos.filter((_, i) => i !== index)
    }));
  };

  const addResourceSheet = () => {
    if (currentResourceSheet.title && currentResourceSheet.url) {
      setCourseData(prev => ({
        ...prev,
        resource_sheets: [...prev.resource_sheets, currentResourceSheet]
      }));
      setCurrentResourceSheet({ title: '', url: '' });
      toast({
        title: 'Success',
        description: 'Resource sheet added',
        status: 'success',
        duration: 2000,
        isClosable: true,
      });
    }
  };

  const removeResourceSheet = (index) => {
    setCourseData(prev => ({
      ...prev,
      resource_sheets: prev.resource_sheets.filter((_, i) => i !== index)
    }));
  };

  const addStep = () => {
    if (currentStep.title) {
      setCourseData(prev => ({
        ...prev,
        steps: [...prev.steps, currentStep]
      }));
      setCurrentStep({
        title: '',
        description: '',
        videos: []
      });
    }
  };

  const removeStep = (index) => {
    setCourseData(prev => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index)
    }));
  };

  const validateCourseData = () => {
    if (!courseData.label) return 'Course title is required';
    if (!courseData.description) return 'Description is required';
    if (courseData.steps.length === 0) return 'At least one step is required';
    return null;
  };

  const submitCourse = async () => {
    const validationError = validateCourseData();
    if (validationError) {
      toast({ title: 'Validation Error', description: validationError, status: 'error' });
      return;
    }
  
    setIsLoading(true);
    try {
      // Prepare complete course data
      const completeCourseData = {
        label: courseData.label,
        icon_name: courseData.icon_name,
        icon_color: courseData.icon_color,
        description: courseData.description,
        subtitle: courseData.subtitle,
        key_points: courseData.key_points.map(text => ({ text })),
        steps: courseData.steps.map(step => ({
          title: step.title,
          description: step.description,
          videos: step.videos
        })),
        resource_sheets: courseData.resource_sheets
      };
  
      const method = isEditMode ? 'PUT' : 'POST';
      const endpoint = isEditMode ? `${API_URL}${courseData.id}/` : API_URL;
  
      // For new courses, send everything in one request
      if (!isEditMode) {
        const response = await fetch(endpoint, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(completeCourseData)
        });
  
        if (!response.ok) {
          const errorData = await response.json();
          console.error('Error details:', errorData);
          throw new Error('Failed to create course');
        }
  
        const course = await response.json();
        toast({
          title: 'Success',
          description: 'Course created successfully',
          status: 'success'
        });
        navigate('/courses');
        return;
      }
  
      // For editing, first update course basic info
      const { key_points, steps, resource_sheets, ...coursePayload } = completeCourseData;
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(coursePayload)
      });
  
      if (!response.ok) throw new Error('Failed to update course');
      const course = await response.json();
  
      // Then update nested resources through separate endpoints
      const updatePromises = [];
      
      if (key_points && key_points.length > 0) {
        updatePromises.push(
          fetch(`${API_URL}${course.id}/key_points/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key_points })
          })
        );
      }
  
      if (steps && steps.length > 0) {
        updatePromises.push(
          fetch(`${API_URL}${course.id}/steps/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ steps })
          })
        );
      }
  
      if (resource_sheets && resource_sheets.length > 0) {
        updatePromises.push(
          fetch(`${API_URL}${course.id}/resource_sheets/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resource_sheets })
          })
        );
      }
  
      await Promise.all(updatePromises);
      toast({
        title: 'Success',
        description: 'Course updated successfully',
        status: 'success'
      });
      navigate('/courses');
    } catch (error) {
      console.error('Error:', error);
      toast({ 
        title: 'Error', 
        description: error.message, 
        status: 'error',
        duration: 5000
      });
    } finally {
      setIsLoading(false);
    }
  };

  const CurrentIcon = iconMapping[courseData.icon_name] || GiGamepad;

  return (
    <Box 
      p={{ base: 1, md: 5 }} 
      maxW="1200px" 
      mx={{ base: 0, md: 'auto' }}
      ml={{ base: '-10px', md: 'auto' }}
      mr={{ base: '-10px', md: 'auto' }}
    >
      <Heading mb={6} fontSize={{ base: 'xl', md: '2xl' }} pl={{ base: 3, md: 0 }}>
        {isEditMode ? 'Edit Course' : 'Create New Course'}
      </Heading>

      <SimpleGrid columns={gridColumns} spacing={{ base: 3, md: 10 }}>
        {/* Left Column - Course Info */}
        <Box>
          <Box p={{ base: 2, md: 5 }} shadow="md" borderWidth="1px" borderRadius="md" mb={6}>
            <Heading size="md" mb={4}>Course Information</Heading>

            <FormControl isRequired mb={4}>
              <FormLabel>Course Title</FormLabel>
              <Input
                name="label"
                value={courseData.label}
                onChange={handleInputChange}
                placeholder="Enter course title"
              />
            </FormControl>

            <FormControl mb={4}>
              <FormLabel>Subtitle</FormLabel>
              <Input
                name="subtitle"
                value={courseData.subtitle}
                onChange={handleInputChange}
                placeholder="Enter course subtitle"
              />
            </FormControl>

            <FormControl isRequired mb={4}>
              <FormLabel>Description</FormLabel>
              <Textarea
                name="description"
                value={courseData.description}
                onChange={handleInputChange}
                rows={4}
                placeholder="Enter detailed course description"
              />
            </FormControl>

            <Stack direction={{ base: 'column', md: 'row' }} spacing={4} align={{ md: 'flex-end' }}>
              <FormControl>
                <FormLabel>Icon</FormLabel>
                <Select
                  name="icon_name"
                  value={courseData.icon_name}
                  onChange={handleInputChange}
                >
                  {Object.keys(iconMapping).map((iconKey) => (
                    <option key={iconKey} value={iconKey}>
                      {iconKey}
                    </option>
                  ))}
                </Select>
              </FormControl>
              <FormControl width={{ base: '100%', md: '100px' }}>
                <FormLabel>Color</FormLabel>
                <Flex align="center">
                  <Input
                    name="icon_color"
                    type="color"
                    value={courseData.icon_color}
                    onChange={handleInputChange}
                    p={1}
                    list={null}
                    style={{ appearance: "none", border: "none", cursor: "pointer", width: "50px", height: "30px" }}
                  />
                  {!isMobile && (
                    <Box ml={3}>
                      <CurrentIcon
                        size={26}
                        color={courseData.icon_color}
                      />
                    </Box>
                  )}
                </Flex>
              </FormControl>
              {isMobile && (
                <Box>
                  <FormLabel>Preview</FormLabel>
                  <CurrentIcon
                    size={26}
                    color={courseData.icon_color}
                  />
                </Box>
              )}
            </Stack>
          </Box>

          <Box p={{ base: 2, md: 5 }} shadow="md" borderWidth="1px" borderRadius="md">
            <Heading size="md" mb={4}>Key Points</Heading>
            <FormControl>
              <FormLabel>What students will learn</FormLabel>
              <HStack>
                <Input id="key-point-input" placeholder="Enter key point" />
                <IconButton
                  bg="#f05b33"
                  color="white"
                  _hover={{ bg: "#d94d2e" }}
                  aria-label="Add key point"
                  icon={<AddIcon />}
                  onClick={addKeyPoint}
                />
              </HStack>
              <VStack mt={2} align="stretch">
                {courseData.key_points.map((point, index) => (
                  <HStack key={index} p={2} bg="gray.100" borderRadius="md" justify="space-between">
                    <Text fontSize="sm">
                      {typeof point === 'object' ? point.text : point}
                    </Text>
                    <IconButton
                      aria-label="Remove key point"
                      icon={<DeleteIcon />}
                      size="sm"
                      colorScheme="red"
                      onClick={() => removeKeyPoint(index)}
                    />
                  </HStack>
                ))}
              </VStack>
            </FormControl>
          </Box>

          {/* Resource Sheets Section */}
          <Box p={{ base: 2, md: 5 }} shadow="md" borderWidth="1px" borderRadius="md" mt={6}>
            <Heading size="md" mb={4}>Resource Sheets</Heading>
            <FormControl mb={4}>
              <FormLabel>Title</FormLabel>
              <Input
                placeholder="Resource sheet title"
                value={currentResourceSheet.title}
                onChange={(e) => setCurrentResourceSheet({ ...currentResourceSheet, title: e.target.value })}
              />
            </FormControl>
            <FormControl mb={4}>
              <FormLabel>URL</FormLabel>
              <Input
                placeholder="PDF or document URL"
                value={currentResourceSheet.url}
                onChange={(e) => setCurrentResourceSheet({ ...currentResourceSheet, url: e.target.value })}
              />
            </FormControl>
            <Button
              leftIcon={<AddIcon />}
              bg="#f05b33"
              color="white"
              _hover={{ bg: "#d94d2e" }}
              onClick={addResourceSheet}
              isDisabled={!currentResourceSheet.title || !currentResourceSheet.url}
              w="100%"
            >
              Add Resource Sheet
            </Button>

            {courseData.resource_sheets.length > 0 && (
              <Box mt={4}>
                <Text fontWeight="semibold" mb={2}>Added Resource Sheets:</Text>
                <VStack align="stretch">
                  {courseData.resource_sheets.map((sheet, index) => (
                    <HStack key={index} p={2} bg="gray.100" borderRadius="md" justify="space-between">
                      <Text fontSize="sm" isTruncated>{sheet.title}</Text>
                      <IconButton
                        aria-label="Remove resource sheet"
                        icon={<DeleteIcon />}
                        size="sm"
                        colorScheme="red"
                        onClick={() => removeResourceSheet(index)}
                      />
                    </HStack>
                  ))}
                </VStack>
              </Box>
            )}
          </Box>
        </Box>

        {/* Right Column - Steps */}
        <Box>
          <Box p={{ base: 2, md: 5 }} shadow="md" borderWidth="1px" borderRadius="md" mb={6}>
            <Heading size="md" mb={4}>Add New Step</Heading>

            <FormControl isRequired mb={4}>
              <FormLabel>Step Title</FormLabel>
              <Input
                value={currentStep.title}
                onChange={(e) => setCurrentStep(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter step title"
              />
            </FormControl>

            <FormControl mb={4}>
              <FormLabel>Step Description</FormLabel>
              <Textarea
                value={currentStep.description}
                onChange={(e) => setCurrentStep(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                placeholder="Enter step description"
              />
            </FormControl>

            <Box mb={4}>
              <FormLabel>Add Video</FormLabel>
              <VStack spacing={2}>
                <Input
                  placeholder="Video Title"
                  value={currentVideo.title}
                  onChange={(e) => setCurrentVideo(prev => ({ ...prev, title: e.target.value }))}
                />
                <Input
                  placeholder="Embedded Video URL"
                  value={currentVideo.url}
                  onChange={(e) => setCurrentVideo(prev => ({ ...prev, url: e.target.value }))}
                />
                <Button
                  leftIcon={<AddIcon />}
                  bg="#f05b33"
                  color="white"
                  _hover={{ bg: "#d94d2e" }}
                  onClick={addVideoToStep}
                  isDisabled={!currentVideo.title || !currentVideo.url}
                  w="100%"
                >
                  Add Video
                </Button>
              </VStack>

              {currentStep.videos.length > 0 && (
                <Box mt={2}>
                  {currentStep.videos.map((video, index) => (
                    <HStack key={index} p={2} bg="gray.100" mb={1} borderRadius="md" justify="space-between">
                      <Text fontSize="sm" isTruncated>
                        {typeof video === 'object' ? video.title : video}
                      </Text>
                      <IconButton
                        aria-label="Remove video"
                        icon={<DeleteIcon />}
                        size="sm"
                        colorScheme="red"
                        onClick={() => removeVideoFromStep(index)}
                      />
                    </HStack>
                  ))}
                </Box>
              )}
            </Box>

            <Button
              colorScheme="green"
              leftIcon={<AddIcon />}
              onClick={addStep}
              isDisabled={!currentStep.title}
              w="100%"
            >
              Add Step to Course
            </Button>
          </Box>

          {/* Course Steps Preview */}
          {courseData.steps.length > 0 && (
            <Box p={{ base: 2, md: 5 }} shadow="md" borderWidth="1px" borderRadius="md">
              <Heading size="md" mb={4}>Course Steps ({courseData.steps.length})</Heading>
              <VStack spacing={4} align="stretch">
                {courseData.steps.map((step, index) => (
                  <Box key={index} p={4} borderWidth="1px" borderRadius="md" position="relative">
                    <IconButton
                      aria-label="Remove step"
                      icon={<DeleteIcon />}
                      size="sm"
                      colorScheme="red"
                      onClick={() => removeStep(index)}
                      position="absolute"
                      top={2}
                      right={2}
                    />
                    <Text fontWeight="bold" isTruncated>{step.title}</Text>
                    <Text mb={2} fontSize="sm">{step.description}</Text>
                    {step.videos.length > 0 && (
                      <Box>
                        <Text fontSize="sm" fontWeight="semibold">Videos:</Text>
                        {step.videos.map((video, vidIndex) => (
                          <Text key={vidIndex} fontSize="sm" ml={2} isTruncated>
                            - {typeof video === 'object' ? video.title : video}
                          </Text>
                        ))}
                      </Box>
                    )}
                  </Box>
                ))}
              </VStack>
            </Box>
          )}
        </Box>
      </SimpleGrid>

      {/* Submit Button */}
      <Box mt={6} textAlign="center">
        <Button
          bg="#f05b33"
          color="white"
          _hover={{ bg: "#d94d2e" }}
          size="lg"
          onClick={submitCourse}
          isLoading={isLoading}
          loadingText={isEditMode ? "Updating..." : "Creating..."}
          isDisabled={isLoading}
        >
          {isEditMode ? "Update Course" : "Create Course"}
        </Button>
      </Box>
    </Box>
  );
};

export default CourseUploadForm;