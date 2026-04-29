import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import AdminReplyModal from './AdminReplyModal';
import logo from "../../assets/default_pic.png";
import {
    Box,
    Flex,
    Text,
    Input,
    Button,
    Avatar,
    Badge,
    IconButton,
    useToast,
    useDisclosure,
    Spinner,
    Skeleton,
    SkeletonCircle,
    SkeletonText,
    Divider
} from '@chakra-ui/react';
import { FaPaperPlane, FaArrowLeft, FaComment, FaSearch, FaPlus } from 'react-icons/fa';
import axios from 'axios';
import io from 'socket.io-client';
import NewChatModal from './NewChatModal';

const Chat = () => {
    const socketRef = useRef();
    const { roomName } = useParams();
    const navigate = useNavigate();
    const toast = useToast();
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [chatRooms, setChatRooms] = useState([]);
    const [currentRoom, setCurrentRoom] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [roomsLoading, setRoomsLoading] = useState(true);
    const messagesEndRef = useRef(null);
    const [adminChats, setAdminChats] = useState([]);
    const [connectionRetries, setConnectionRetries] = useState(0);

    const [adminReplyModal, setAdminReplyModal] = useState({
        isOpen: false,
        roomName: null,
        fakeUser: null,
        realUser: null
    });
    const userId = localStorage.getItem('userID');
    const username = localStorage.getItem('username');
    const userpic = localStorage.getItem('userpic');
    const [isConnected, setIsConnected] = useState(false);

     const handleNewMessage = useCallback((message) => {
        const currentUserRole = localStorage.getItem('userRole');
        const currentUserId = localStorage.getItem('userID');

        const shouldShowMessage =
            message.room === roomName &&
            (!message.requires_admin_attention ||
                currentUserRole === 'admin' ||
                message.sender.user_id === currentUserId ||
                message.receiver.user_id === currentUserId);

        if (shouldShowMessage) {
            setMessages(prev => {
                // First check if this is a server confirmation of our optimistic update
                if (message.tempId) {
                    const existingIndex = prev.findIndex(m => m.tempId === message.tempId);
                    if (existingIndex !== -1) {
                        const newMessages = [...prev];
                        newMessages[existingIndex] = {
                            ...message,
                            isTemp: false // Mark as confirmed
                        };
                        return newMessages;
                    }
                }

                // Then check if this is a completely new message (not from us)
                if (message.sender.user_id !== currentUserId) {
                    // Make sure we don't already have this message
                    if (!prev.some(m => m.id === message.id || (m.tempId && m.tempId === message.tempId))) {
                        return [...prev, message];
                    }
                }

                return prev;
            });

            scrollToBottom();

            // Mark as read if it's the current user receiving
            if (message.receiver.user_id === currentUserId) {
                markMessageAsRead(message.room, message.id);
            }
        }

        // Update chat rooms list
        setChatRooms(prev => {
            const updatedRooms = [...prev];
            const roomIndex = updatedRooms.findIndex(r => r.room_name === message.room);

            if (roomIndex !== -1) {
                const room = updatedRooms[roomIndex];
                room.last_message = {
                    content: message.content,
                    timestamp: message.timestamp
                };

                if (roomName !== message.room) {
                    updatedRooms.splice(roomIndex, 1);
                    if (currentUserRole === 'admin' || !message.requires_admin_attention) {
                        updatedRooms.unshift(room);
                        if (message.receiver.user_id === currentUserId && !message.is_read) {
                            room.unread_count = (room.unread_count || 0) + 1;
                        }
                    }
                }
            }

            return updatedRooms;
        });
    }, [roomName, userId]);

    useEffect(() => {
        let reconnectTimeout;
        let isMounted = true;

        const connectWebSocket = () => {
            if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
                return; // Already connected
            }

            if (socketRef.current) {
                console.log('Closing existing WebSocket connection');
                socketRef.current.close();
            }

            const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
            const domain = 'api.earncorecommunity.com';
            const wsUrl = `${protocol}://${domain}/ws/chat/${roomName}/`;
            console.log(`Attempting to connect to: ${wsUrl}`);

            try {
                socketRef.current = new WebSocket(wsUrl);

                socketRef.current.onopen = () => {
                    if (!isMounted) return;
                    console.log('WebSocket connection established');
                    setIsConnected(true);
                    setConnectionRetries(0);
                };

                socketRef.current.onmessage = (event) => {
                    if (!isMounted) return;
                    console.log('WebSocket message received:', event.data);
                    try {
                        const data = JSON.parse(event.data);

                        // Handle different message types
                        if (data.type === 'chat_message') {
                            handleNewMessage(data);
                        } else if (data.type === 'message_ack') {
                            // Handle acknowledgments if your server sends them
                            setMessages(prev => prev.map(msg =>
                                msg.tempId === data.tempId ? { ...msg, id: data.newId, isTemp: false } : msg
                            ));
                        }
                    } catch (error) {
                        console.error('Error parsing message:', error);
                    }
                };

                socketRef.current.onclose = (event) => {
                    if (!isMounted) return;
                    setIsConnected(false);
                    if (reconnectTimeout) clearTimeout(reconnectTimeout);

                    const delay = Math.min(1000 * Math.pow(2, connectionRetries), 30000);
                    reconnectTimeout = setTimeout(() => {
                        if (connectionRetries < 5) {
                            setConnectionRetries(prev => prev + 1);
                            connectWebSocket();
                        }
                    }, delay);
                };

                socketRef.current.onerror = (error) => {
                    if (!isMounted) return;
                    console.error('WebSocket error:', error);
                    setIsConnected(false);
                };

            } catch (error) {
                console.error('Error creating WebSocket:', error);
            }
        };

        if (roomName) {
            connectWebSocket();
        }

        return () => {
            isMounted = false;
            if (socketRef.current) {
                socketRef.current.close();
            }
            if (reconnectTimeout) {
                clearTimeout(reconnectTimeout);
            }
        };
    }, [roomName, handleNewMessage]);

    // Add this function to your Chat component, right after the fetchMessages function
    const markMessageAsRead = async (roomName, messageId) => {
        try {
            await axios.post(
                `${process.env.REACT_APP_BACKEND_URL}/api/accounts/mark_message_read/`,
                {
                    room_name: roomName,
                    message_id: messageId,
                    user_id: userId
                }
            );

            // Update message in state
            setMessages(prev => prev.map(msg => {
                if (msg.id === messageId) {
                    return { ...msg, is_read: true };
                }
                return msg;
            }));
        } catch (error) {
            console.error('Error marking message as read:', error);
        }
    };



    // Fetch chat rooms and sort by last message time
    const fetchChatRooms = async () => {
        try {
            setRoomsLoading(true);
            const response = await axios.get(
                `${process.env.REACT_APP_BACKEND_URL}/api/accounts/rooms/`,
                { params: { user_id: userId } }
            );

            // Sort rooms by last message timestamp (newest first)
            const sortedRooms = response.data.sort((a, b) => {
                const timeA = a.last_message ? new Date(a.last_message.timestamp).getTime() : 0;
                const timeB = b.last_message ? new Date(b.last_message.timestamp).getTime() : 0;
                return timeB - timeA;
            });

            setChatRooms(sortedRooms);
            setAdminChats(sortedRooms.filter(room => room.requires_admin_attention));
        } catch (error) {
            toast({
                title: 'Error fetching chats',
                description: error.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        } finally {
            setRoomsLoading(false);
        }
    };

    // Fetch messages for a room and mark as read
    const fetchMessages = async () => {
        try {
            setLoading(true);
            const response = await axios.get(
                `${process.env.REACT_APP_BACKEND_URL}/api/accounts/messages/${roomName}/`,
                { params: { current_user_id: userId } }
            );
            setMessages(response.data);

            // Find the current room details
            const room = chatRooms.find(r => r.room_name === roomName);
            setCurrentRoom(room);

            // Mark messages as read when opening the chat
            if (room && room.unread_count > 0) {
                await axios.post(
                    `${process.env.REACT_APP_BACKEND_URL}/api/accounts/mark_read/`,
                    { room_name: roomName, user_id: userId }
                );

                setChatRooms(prev => prev.map(r => {
                    if (r.room_name === roomName) {
                        return { ...r, unread_count: 0 };
                    }
                    return r;
                }));
            }
        } catch (error) {
            // toast({
            //     title: 'Error fetching messages',
            //     description: error.message,
            //     status: 'error',
            //     duration: 5000,
            //     isClosable: true,
            // });
        } finally {
            setLoading(false);
        }
    };

    // Initial data loading
    useEffect(() => {
        fetchChatRooms();
    }, []);

    useEffect(() => {
        if (roomName) {
            const roomExists = chatRooms.some(r => r.room_name === roomName);
            if (roomExists) {
                fetchMessages();
            } else {
                // If room doesn't exist in chatRooms, wait a bit for it to load
                const timer = setTimeout(() => {
                    fetchMessages();
                }, 500);
                return () => clearTimeout(timer);
            }
        }
    }, [roomName, chatRooms]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async () => {
        
    if (!newMessage.trim() || !roomName || !socketRef.current) return;
setSending(true);
    if (socketRef.current.readyState !== WebSocket.OPEN) {
        toast({
            title: 'Connection not ready',
            description: 'Please wait while the chat connects...',
            status: 'warning',
            duration: 3000,
            isClosable: true,
        });
        return;
    }

    try {
        setSending(true);
        
        // Prepare the message data to send
        const wsMessage = {
            type: 'chat_message',
            message: newMessage,
            sender_id: userId,
            sender_username: username,
            sender_userpic: userpic,
            receiver_id: currentRoom.other_user.user_id,
            room_name: roomName,
            requires_admin_attention: currentRoom.requires_admin_attention || false
        };

        // Send via WebSocket
        socketRef.current.send(JSON.stringify(wsMessage));
        
        // Clear the input field
        setNewMessage('');
    } catch (error) {
        console.error('Error sending message:', error);
        toast({
            title: 'Error sending message',
            description: error.message,
            status: 'error',
            duration: 5000,
            isClosable: true,
        });
    } finally {
         setTimeout(() => setSending(false), 4000); 
       
    }
};

    const startNewChat = async (user) => {
        try {
            if (!roomName) setLoading(true);
            const response = await axios.post(
                `${process.env.REACT_APP_BACKEND_URL}/api/accounts/start/`,
                {
                    user1_id: userId,
                    user2_id: user.user_id,
                }
            );

            // Immediately update the chatRooms state with the new room
            const newRoom = {
                room_name: response.data.room_name,
                other_user: user,  // This is the key fix
                last_message: null,
                unread_count: 0
            };

            setChatRooms(prev => [newRoom, ...prev]);
            setCurrentRoom(newRoom);  // Set the current room immediately
            navigate(`/chat/${response.data.room_name}`);
        } catch (error) {
            toast({
                title: 'Error starting chat',
                description: error.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        } finally {
            setLoading(false);
        }
    };

    const filteredRooms = chatRooms.filter(room =>
        room.other_user.username.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <>
            {adminReplyModal.isOpen && (
                <AdminReplyModal
                    isOpen={adminReplyModal.isOpen}
                    onClose={() => setAdminReplyModal({ ...adminReplyModal, isOpen: false })}
                    roomName={adminReplyModal.roomName}
                    fakeUser={adminReplyModal.fakeUser}
                    realUser={adminReplyModal.realUser}
                />
            )}
            <Flex mt="15px" bg="gray.50" height="83vh">
                {/* Sidebar - Maintained original structure */}
                <Box
                    w={{ base: '100%', md: '350px' }}
                    borderRight="1px solid"
                    borderColor="gray.200"
                    bg="white"
                    boxShadow="md"
                    display={roomName ? { base: 'none', md: 'block' } : 'block'}
                    position="relative"
                >
                    <Flex
                        p={3}
                        borderBottom="1px solid"
                        borderColor="gray.200"
                        align="center"
                        justify="space-between"
                        bg="#f05b33"
                        color="white"
                    >
                        <Link to="/chat">
                            <Text fontSize="xl" fontWeight="bold" color="white" position="relative" top="8px">
                                Messages
                            </Text>
                        </Link>
                        <IconButton
                            icon={<FaPlus />}
                            size="sm"
                            variant="ghost"
                            color="white"
                            _hover={{ bg: 'rgba(255,255,255,0.2)' }}
                            onClick={onOpen}
                            aria-label="New chat"
                        />
                    </Flex>

                    <Box p={3} bg="white">
                        <Flex
                            align="center"
                            bg="gray.50"
                            borderRadius="lg"
                            px={4}
                            py={2}
                            border="1px solid"
                            borderColor="gray.200"
                            _hover={{ borderColor: '#f05b33' }}
                        >
                            <FaSearch color="#f05b33" />
                            <Input
                                ml={2}
                                variant="unstyled"
                                placeholder="Search messages..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                _placeholder={{ color: 'gray.500' }}
                            />
                        </Flex>
                    </Box>

                    <Box
                        overflowY="auto"
                        height="calc(100% - 120px)"
                        css={{
                            '&::-webkit-scrollbar': {
                                width: '6px',
                            },
                            '&::-webkit-scrollbar-track': {
                                background: 'transparent',
                            },
                            '&::-webkit-scrollbar-thumb': {
                                background: '#f05b33',
                                borderRadius: '3px',
                            },
                        }}
                    >
                        {roomsLoading ? (
                            Array(5).fill(0).map((_, i) => (
                                <Flex key={i} p={4} borderBottom="1px solid" borderColor="gray.100" align="center">
                                    <SkeletonCircle size="10" />
                                    <Box ml={3} flex={1}>
                                        <SkeletonText noOfLines={2} spacing="2" />
                                    </Box>
                                </Flex>
                            ))
                        ) : filteredRooms.length === 0 ? (
                            <Flex
                                justify="center"
                                align="center"
                                height="100%"
                                direction="column"
                                p={4}
                                color="#f05b33"
                            >
                                <Text mb={2}>No conversations yet</Text>
                                <Button
                                    colorScheme="orange"
                                    leftIcon={<FaPlus />}
                                    onClick={onOpen}
                                    size="sm"
                                    variant="outline"
                                >
                                    Start a chat
                                </Button>
                            </Flex>
                        ) : (
                            filteredRooms.map(room => (
                                <Flex
                                    key={room.room_name}
                                    p={3}
                                    borderBottom="1px solid"
                                    borderColor="gray.100"
                                    _hover={{ bg: '#fff5f2', cursor: "pointer" }}
                                    onClick={() => navigate(`/chat/${room.room_name}`)}
                                    bg={roomName === room.room_name ? '#fff5f2' : 'white'}
                                    transition="all 0.2s"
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
                                        bg="#f05b33"
                                        color="white"
                                        size="md"
                                    />

                                    <Box ml={3} flex={1} overflow="hidden" display="flex" flexDirection="column" justifyContent="center">
                                        <Flex justify="space-between" align="center">
                                            <Text
                                                fontWeight="bold"
                                                color="#f05b33"
                                                fontSize="sm"
                                                isTruncated
                                                m="0"
                                                lineHeight="1.2"
                                            >
                                                {room.other_user.username}
                                            </Text>
                                            <Text
                                                fontSize="xs"
                                                color={roomName === room.room_name ? '#f05b33' : 'gray.500'}
                                                m="0"
                                                lineHeight="1.2"
                                            >
                                                {room.last_message && new Date(room.last_message.timestamp).toLocaleTimeString([], {
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </Text>
                                        </Flex>

                                        <Text
                                            fontSize="sm"
                                            color={roomName === room.room_name ? '#f05b33' : 'gray.600'}
                                            isTruncated
                                            mt="1"
                                            mb="0"
                                            lineHeight="1.3"
                                            fontWeight={room.unread_count > 0 ? 'bold' : 'normal'}
                                        >
                                            {room.last_message?.content}
                                        </Text>
                                    </Box>

                                    {room.unread_count > 0 && (
                                        <Badge
                                            ml={2}
                                            bg="#f05b33"
                                            color="white"
                                            borderRadius="full"
                                            minW="20px"
                                            h="20px"
                                            display="flex"
                                            alignItems="center"
                                            justifyContent="center"
                                            fontSize="xs"
                                        >
                                            {room.unread_count}
                                        </Badge>
                                    )}
                                </Flex>
                            ))
                        )}
                    </Box>
                </Box>

                {/* Chat area - Maintained original structure */}
                <Box
                    flex={1}
                    display="flex"
                    flexDirection="column"
                    position="relative"
                    display={roomName ? 'flex' : { base: 'none', md: 'flex' }}
                    bg="#f5f5f5"
                    m={0}
                    p={0}
                >
                    {roomName ? (
                        <>
                            <Flex
                                p={3}
                                borderBottom="1px solid"
                                borderColor="gray.200"
                                align="center"
                                bg="white"
                                position="sticky"
                                top="0"
                                zIndex="1"
                                boxShadow="sm"
                            >
                                <IconButton
                                    icon={<FaArrowLeft />}
                                    variant="ghost"
                                    color="#f05b33"
                                    mr={2}
                                    onClick={() => navigate('/chat')}
                                    display={{ base: 'block', md: 'none' }}
                                    _hover={{ bg: 'rgba(240, 91, 51, 0.1)' }}
                                />
                                {currentRoom && (
                                    <Flex align="center" flex={1}>
                                        <Avatar
                                            src={
                                                currentRoom.other_user.userpic
                                                    ? currentRoom.other_user.userpic.startsWith("http")
                                                        ? currentRoom.other_user.userpic
                                                        : `http://${currentRoom.other_user.userpic}`
                                                    : logo
                                            }
                                            name={currentRoom.other_user.username}
                                            bg="#f05b33"
                                            color="white"
                                            size="md"
                                            mr={3}
                                        />
                                        <Box ml={3} justify="center" gap="0px">
                                            <Text fontWeight="bold" color="#f05b33" mt="4">
                                                {currentRoom.other_user.username}
                                            </Text>
                                        </Box>
                                    </Flex>
                                )}
                            </Flex>

                            <Box
                                flex="1"
                                overflowY="auto"
                                p={4}
                                bg="white"
                                css={{
                                    '&::-webkit-scrollbar': {
                                        width: '6px',
                                    },
                                    '&::-webkit-scrollbar-track': {
                                        background: 'transparent',
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                        background: '#f05b33',
                                        borderRadius: '3px',
                                    },
                                }}
                            >
                                {loading && messages.length === 0 ? (
                                    Array(5).fill(0).map((_, i) => (
                                        <Flex
                                            key={i}
                                            mb={4}
                                            justify={i % 2 === 0 ? 'flex-start' : 'flex-end'}
                                        >
                                            {i % 2 === 0 && (
                                                <SkeletonCircle size="10" mr={3} />
                                            )}
                                            <Skeleton
                                                height="60px"
                                                width="200px"
                                                borderRadius="lg"
                                                endColor={i % 2 === 0 ? 'gray.100' : '#fff5f2'}
                                            />
                                        </Flex>
                                    ))
                                ) : messages.length === 0 ? (
                                    <Flex
                                        justify="center"
                                        align="center"
                                        height="100%"
                                        direction="column"
                                        color="#f05b33"
                                    >
                                        <Text fontSize="lg" mb={2}>No messages yet</Text>
                                        <Text opacity={0.7}>Send your first message!</Text>
                                    </Flex>
                                ) : (
                                    messages.map((message, index) => (
                                        <Flex
                                            key={index}
                                            mb={4}
                                            justify={message.sender.user_id == userId ? 'flex-end' : 'flex-start'}
                                            align="flex-end"
                                        >
                                            {message.sender.user_id != userId && (
                                                <Avatar
                                                    src={
                                                        message.sender.userpic
                                                            ? message.sender.userpic.startsWith("http")
                                                                ? message.sender.userpic
                                                                : `http://${message.sender.userpic}`
                                                            : logo
                                                    }
                                                    name={message.sender.username}
                                                    size="sm"
                                                    mr={3}
                                                    bg="#f05b33"
                                                    color="white"
                                                />
                                            )}

                                            <Box
                                                maxW={{ base: '80%', md: '70%' }}
                                                bg={message.sender.user_id == userId ? '#f05b33' : 'white'}
                                                color={message.sender.user_id == userId ? 'white' : '#f05b33'}
                                                px={4}
                                                py={2}
                                                borderRadius="lg"
                                                boxShadow="sm"
                                                border={message.sender.user_id == userId ? 'none' : '1px solid #e0e0e0'}
                                                position="relative"
                                            >
                                                <Text mb="2px" color={message.sender.user_id == userId ? 'white' : 'black'}>
                                                    {message.content}
                                                </Text>
                                                <Flex justify="flex-end" align="center" gap="2px" mt="12px" lineHeight="1" height="16px">
                                                    <Text
                                                        fontSize="10px"
                                                        color={message.sender.user_id == userId ? 'rgba(255,255,255,0.7)' : 'rgba(240,91,51,0.7)'}
                                                    >
                                                        {new Date(message.timestamp).toLocaleTimeString([], {
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        })}
                                                    </Text>
                                                    {message.sender.user_id == userId && (
                                                        <Text
                                                            fontSize="10px"
                                                            fontWeight="bold"
                                                            color={message.is_read ? '#48BB78' : 'rgba(255,255,255,0.7)'}
                                                        >
                                                            ✓{message.is_read && '✓'}
                                                        </Text>
                                                    )}
                                                </Flex>
                                            </Box>
                                        </Flex>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </Box>

                            <Box
                                p={3}
                                borderTop="1px solid"
                                borderColor="gray.200"
                                bg="white"
                                position="sticky"
                                bottom="0"
                                zIndex="1"
                                mb={0}
                            >
                                <Flex align="center">
                                    <Input
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && !sending && handleSendMessage()}
                                        mr={2}
                                        borderRadius="full"
                                        borderColor="gray.300"
                                        _hover={{ borderColor: '#f05b33' }}
                                        _focus={{
                                            borderColor: '#f05b33',
                                            boxShadow: '0 0 0 1px #f05b33'
                                        }}
                                    />
                                    <Button
                                        bg="#f05b33"
                                        color="white"
                                        borderRadius="full"
                                        _hover={{ bg: '#d94c2b' }}
                                        _active={{ bg: '#c1452b' }}
                                        onClick={handleSendMessage}
                                        px={6}
                                        isLoading={sending}
                                        isDisabled={!newMessage.trim() || sending || !isConnected}
                                        loadingText="Sending"
                                    >
                                        {isConnected ? 'Send' : 'Connecting...'}
                                    </Button>
                                </Flex>
                            </Box>
                        </>
                    ) : (
                        <Flex
                            flex={1}
                            align="center"
                            justify="center"
                            bg="#fafafa"
                            direction="column"
                            p={4}
                            color="#f05b33"
                        >
                            <Box textAlign="center" maxW="400px">
                                <Box
                                    bg="#f05b33"
                                    color="white"
                                    borderRadius="full"
                                    width="80px"
                                    height="80px"
                                    display="inline-flex"
                                    alignItems="center"
                                    justifyContent="center"
                                    mb={4}
                                >
                                    <FaComment size="40px" />
                                </Box>
                                <Text fontSize="xl" fontWeight="bold" mb={2}>Select a chat to start messaging</Text>
                                <Text opacity={0.7} mb={4}>Or start a new conversation with someone</Text>
                                <Button
                                    bg="#f05b33"
                                    color="white"
                                    _hover={{ bg: '#d94c2b' }}
                                    leftIcon={<FaPlus />}
                                    onClick={onOpen}
                                    size="lg"
                                    borderRadius="full"
                                    px={8}
                                >
                                    New Chat
                                </Button>
                            </Box>
                        </Flex>
                    )}
                </Box>
            </Flex>

            <NewChatModal
                isOpen={isOpen}
                onClose={onClose}
                onSelectUser={startNewChat}
            />
        </>
    );
};

export default Chat;