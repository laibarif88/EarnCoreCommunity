import React, { useState, useEffect } from 'react';
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    Input,
    Flex,
    Avatar,
    Text,
    Box,
    Spinner,
    useToast
} from '@chakra-ui/react';
import { FaSearch } from 'react-icons/fa';
import logo from "../../assets/default_pic.png";
import axios from 'axios';

const NewChatModal = ({ isOpen, onClose, onSelectUser }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const toast = useToast();
    const userId = localStorage.getItem('userID');

    useEffect(() => {
        const searchUsers = async () => {
            if (searchQuery.trim() === '') {
                setUsers([]);
                return;
            }

            try {
                setLoading(true);
                const response = await axios.get(
                    `${process.env.REACT_APP_BACKEND_URL}/api/accounts/search/`,
                    {
                        params: {
                            q: searchQuery,
                            current_user_id: userId
                        }
                    }
                );
                setUsers(response.data);
            } catch (error) {
                toast({
                    title: 'Error searching users',
                    description: error.message,
                    status: 'error',
                    duration: 5000,
                    isClosable: true,
                });
            } finally {
                setLoading(false);
            }
        };

        const debounceTimer = setTimeout(() => {
            searchUsers();
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [searchQuery, userId, toast]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="md">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>New Chat</ModalHeader>
                <ModalCloseButton />
                <ModalBody pb={6}>
                    <Flex align="center" bg="gray.50" borderRadius="md" p={2} mb={4}>
                        <FaSearch color="gray.500" />
                        <Input
                            ml={2}
                            variant="unstyled"
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            autoFocus
                        />
                    </Flex>

                    {loading ? (
                        <Flex justify="center" py={4}>
                            <Spinner />
                        </Flex>
                    ) : users.length === 0 ? (
                        <Text textAlign="center" py={4} color="gray.500">
                            {searchQuery.trim() === '' ? 'Start typing to search users' : 'No users found'}
                        </Text>
                    ) : (
                        <Box maxH="400px" overflowY="auto">
                            {users.map(user => (
                                <Flex
                                    key={user.user_id}
                                    p={3}
                                    borderRadius="md"
                                    _hover={{ bg: 'gray.100' }}
                                    cursor="pointer"
                                    onClick={() => {
                                        onSelectUser(user);
                                        onClose();
                                    }}
                                    align="center"
                                >
                                    <Avatar
                                        src={
                                            user.userpic
                                                ? user.userpic.startsWith("http")
                                                    ? user.userpic
                                                    : `http://${user.userpic}`
                                                : logo
                                        }
                                        name={user.username}
                                        size="sm"
                                        mr={3}
                                    />
                                    <Box>
                                        <Text fontWeight="bold">{user.username}</Text>
                                        <Text fontSize="sm" color="gray.500">{user.full_name}</Text>
                                    </Box>
                                </Flex>
                            ))}
                        </Box>
                    )}
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default NewChatModal;