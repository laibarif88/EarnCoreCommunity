import { useState, useEffect } from "react";
import { Box, Input, Textarea, Button, FormControl, FormLabel, VStack, Heading, Text, useToast } from "@chakra-ui/react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const ContactPage = () => {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const storedEmail = localStorage.getItem("email");
    if (!storedEmail) {
      navigate("/login"); // Redirect if not logged in
    } else {
      setEmail(storedEmail);
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // ✅ Show loading
    const source = location.pathname.includes("contact-us") ? "contact-us" : "contact";

    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/contact-us/`, { email, subject, body, source });

      toast({
        title: "Message sent successfully!",
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "top-right",
        containerStyle: { marginTop: "80px", marginRight: "20px" },
      });

      setSubject("");
      setBody("");


      setShowThankYou(true);
    } catch (error) {
      toast({
        title: "Failed to send message.",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "top-right",
        containerStyle: { marginTop: "80px", marginRight: "20px" },
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      minH="70vh"
      display="flex"
      alignItems="center"
      justifyContent={{ base: "flex-start", md: "flex-end" }}
      px={{ base: "0", md: "0" }} 
      bg="white"
      w={{ base: "300px", md: "100%" }}
      maxW="100vw"
      ml={{ base: "-130px", md: "-360px" }} 
      mr={{ base: "0", md: "0" }}
      overflowX="hidden"
    >
      <Box
        maxW={{ base: "300px", md: "500px" }} 
        w="100%" 
        p={8}
        bg="white"
        borderWidth="1px"
        borderRadius="lg"
        boxShadow="md"
        textAlign="left"
        mx="0"
      >

        {showThankYou ? (

          <VStack spacing={2} animation="fadeIn 1s">
            <Heading fontSize="2xl" color="orange.500"> Thank You! </Heading>
            <Text fontSize="lg" color="gray.600">
              We will respond you soon!
            </Text>
            <Button color="orange.500" onClick={() => navigate('/media-kit')}>
              Back
            </Button>
          </VStack>
        ) : (
          <>
            <VStack spacing={4}>
              <Heading fontSize="2xl" color="orange.500">Need Help?</Heading>
              <Text fontSize="md" color="gray.600">
                Need assistance? Fill out the form below, and our team will reach out to you soon!
              </Text>
            </VStack>

            <form onSubmit={handleSubmit} style={{ marginTop: "15px" }}>
              <VStack spacing={4}>
                <FormControl isRequired>
                  <FormLabel fontWeight="bold">Your Email</FormLabel>
                  <Input value={email} isReadOnly variant="filled" bg="gray.100" />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontWeight="bold">Subject</FormLabel>
                  <Input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Enter subject"
                    focusBorderColor="orange.400"
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontWeight="bold">Query</FormLabel>
                  <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Enter your query"
                    focusBorderColor="orange.400"
                    rows={5}
                  />
                </FormControl>

                <Button
                  type="submit"
                  colorScheme="orange"
                  size="lg"
                  width="full"
                  isLoading={isLoading} // ✅ Show loading spinner
                  loadingText="Sending..." // ✅ Change text to "Sending..."
                  isDisabled={isLoading} // ✅ Disable button while submitting
                  _hover={{ bg: "orange.600", transform: "scale(1.05)", transition: "0.3s ease-in-out" }}
                >
                  Send Query
                </Button>
              </VStack>
            </form>
          </>
        )}
      </Box>
    </Box>
  );
};

export default ContactPage;