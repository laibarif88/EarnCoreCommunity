import { useState, useEffect } from "react";
import { Box, Input, Textarea, Button, FormControl, FormLabel, useToast, VStack, Heading, Text } from "@chakra-ui/react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const ContactForm = () => {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const storedEmail = localStorage.getItem("email");
    if (!storedEmail) {
      navigate("/login");
    } else {
      setEmail(storedEmail);
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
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
      ml={{ base: "-110px", md: "-390px" }} 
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
        <VStack spacing={4}>
          <Heading fontSize="2xl" color="orange.500">Contact Us</Heading>
          <Text fontSize="md" color="gray.600">
            Have a question or feedback? Fill out the form below, and we'll get back to you!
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
              <FormLabel fontWeight="bold">Message</FormLabel>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Enter your message"
                focusBorderColor="orange.400"
                rows={5}
              />
            </FormControl>

            <Button
              type="submit"
              colorScheme="orange"
              size="lg"
              width="full"
              isLoading={isLoading}
              loadingText="Sending..."
              isDisabled={isLoading}
              _hover={{ bg: "orange.600", transform: "scale(1.05)", transition: "0.3s ease-in-out" }}
            >
              Send Message
            </Button>
          </VStack>
        </form>
      </Box>
    </Box>
  );
};

export default ContactForm;
