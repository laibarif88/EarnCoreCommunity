import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Flex, Text, Input, Avatar, Badge, useToast } from '@chakra-ui/react';
import { FaSearch } from 'react-icons/fa';
import axios from 'axios';
import logo from "../../assets/default_pic.png";

const ChatList = ({ onStartNewChat }) => {
    const [chatRooms, setChatRooms] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const toast = useToast();

    const userId = localStorage.getItem('userID');

    useEffect(() => {
        const fetchChatRooms = async () => {
            try {
                setLoading(true);
                const response = await axios.get(
                    `${process.env.REACT_APP_BACKEND_URL}/api/accounts/rooms/`,
                    { params: { user_id: userId } }
                );
                setChatRooms(response.data);
            } catch (error) {
                toast({
                    title: 'Error fetching chat rooms',
                    description: error.message,
                    status: 'error',
                    duration: 5000,
                    isClosable: true,
                });
            } finally {
                setLoading(false);
            }
        };

        fetchChatRooms();
    }, [userId, toast]);

    const filteredRooms = chatRooms.filter(room =>
        room.other_user.username.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <Box w="100%" h="100%" bg="white">
            <Flex p={4} borderBottom="1px solid" borderColor="gray.200" align="center">
                <Text fontSize="xl" fontWeight="bold">Chats</Text>
            </Flex>

            <Box p={2}>
                <Flex align="center" bg="gray.50" borderRadius="md" p={2}>
                    <FaSearch color="gray.500" />
                    <Input
                        ml={2}
                        variant="unstyled"
                        placeholder="Search chats..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </Flex>
            </Box>

            <Box overflowY="auto" h="calc(100% - 120px)">
                {loading ? (
                    <Flex justify="center" align="center" h="100%">
                        <Text>Loading chats...</Text>
                    </Flex>
                ) : filteredRooms.length === 0 ? (
                    <Flex justify="center" align="center" h="100%">
                        <Text>No chats found</Text>
                    </Flex>
                ) : (
                    filteredRooms.map(room => (
                        <Flex
                            key={room.room_name}
                            p={4}
                            borderBottom="1px solid"
                            borderColor="gray.100"
                            _hover={{ bg: 'gray.50' }}
                            cursor="pointer"
                            onClick={() => navigate(`/chat/${room.room_name}`)}
                        >
                            <Avatar
                                src={
                                    room.other_user.userpic
                                        ? room.other_user.userpic.startsWith("http")
                                            ? room.other_user.userpic
                                            : `http://${room.other_user.userpic}`
                                        : logo
                                }
                                name={room.other_user.username}
                            />
                            <Box ml={3} flex={1}>
                                <Flex justify="space-between" align="center">
                                    <Text fontWeight="bold">{room.other_user.username}</Text>
                                    <Text fontSize="sm" color="gray.500">
                                        {room.last_message && new Date(room.last_message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Text>
                                </Flex>
                                <Text fontSize="sm" color="gray.500" isTruncated>
                                    {room.last_message?.content}
                                </Text>
                            </Box>
                            {room.unread_count > 0 && (
                                <Badge ml={2} colorScheme="red" borderRadius="full">
                                    {room.unread_count}
                                </Badge>
                            )}
                        </Flex>
                    ))
                )}
            </Box>
        </Box>
    );
};

export default ChatList;