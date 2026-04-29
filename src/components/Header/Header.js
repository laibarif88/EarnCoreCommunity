import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Flex,
  Text,
  Image,
  IconButton,
  Input,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useDisclosure,
  useBreakpointValue,
  useColorMode,
  Badge,
  useToast
} from "@chakra-ui/react";
import { FaSearch, FaEnvelope, FaCaretDown, FaUser, FaBell, FaTimes } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/bpblogo.png';
import KeyboardShortcutsModal from '../KeyboardShortcutsModals/KeyboardShortcutsModal';
import Sidebar from '../SideBar/Sidebar';
import { useSearch } from '../../searchContext';
import axios from 'axios';

const Header = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isKeyboardModalOpen, setKeyboardModalOpen] = useState(false);
  const dropdownRef = useRef(null);
  const userDropdownRef = useRef(null);
  const notificationsDropdownRef = useRef(null);
  const searchInputRef = useRef(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const navigate = useNavigate();
  const isSmallScreen = useBreakpointValue({ base: true, md: false });
  const isMediumScreen = useBreakpointValue({ base: false, md: true, lg: false });
  const { colorMode, toggleColorMode } = useColorMode();
  const toast = useToast();

  const { setSearchGlobalQuery } = useSearch();
  const [localQuery, setLocalQuery] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [isDropdownOpenNotifications, setIsDropdownOpenNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [errorNotifications, setErrorNotifications] = useState(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      const userId = localStorage.getItem('userID');
      if (!userId) {
        setLoadingNotifications(false);
        return;
      }

      try {
        const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/notifications/?user_id=${userId}&read=false`);
        setNotifications(response.data.filter(n => !n.read && (n.type === 'post' || n.type === 'comment' || n.type === 'login' || n.type === 'fake_message')));
      } catch (err) {
        console.error("Error fetching notifications:", err);
        setErrorNotifications(err);
      } finally {
        setLoadingNotifications(false);
      }
    };

    if (isLoggedIn) {
      fetchNotifications();
    }
  }, [isLoggedIn]);

  const markAsRead = async (notificationId) => {
    try {
      await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/notifications/${notificationId}/`, {});
      setNotifications(notifications.filter(n => n.id !== notificationId));
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const toggleNotificationsDropdown = () => {
    setIsDropdownOpenNotifications((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutsideNotifications = (event) => {
      if (
        notificationsDropdownRef.current &&
        !notificationsDropdownRef.current.contains(event.target)
      ) {
        setIsDropdownOpenNotifications(false);
      }
    };

    if (isDropdownOpenNotifications) {
      document.addEventListener("mousedown", handleClickOutsideNotifications);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutsideNotifications);
    };
  }, [isDropdownOpenNotifications]);

  const handleSearchChange = (e) => {
    setLocalQuery(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    if (e.key === "Enter") {
      setSearchGlobalQuery(localQuery.toLowerCase());
      if (isSmallScreen) {
        setIsSearchExpanded(false);
      }
    }
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleUserDropdown = () => {
    setIsUserDropdownOpen(!isUserDropdownOpen);
  };

  const handleLogoClick = () => {
    setSearchGlobalQuery("");
    window.dispatchEvent(new CustomEvent('resetFeed'));
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const Role = localStorage.getItem('userRole');
    const ID = localStorage.getItem('userID');
    const username = localStorage.getItem('full_name');

    if (Role && ID) {
      setIsLoggedIn(true);
      setUsername(username || 'User');
    }
  }, []);

  const Role = localStorage.getItem('userRole');

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    navigate('/login');
    toast({
      title: "Logged out successfully",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  const toggleSearch = () => {
    setIsSearchExpanded(!isSearchExpanded);
    if (!isSearchExpanded) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
    } else {
      setLocalQuery("");
      setSearchGlobalQuery("");
    }
  };

  const closeSearch = () => {
    setIsSearchExpanded(false);
    setLocalQuery("");
    setSearchGlobalQuery("");
  };

  const handleKeyboardShortcutsClick = () => {
    setKeyboardModalOpen(true);
    setIsDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <>
      <Flex
        as="header"
        align="center"
        justify={{ base: 'center', md: 'space-between' }}
        bg="white"
        px={{ base: 4, md: 8 }}
        py={3}
        color="#f05b33"
        boxShadow="sm"
        borderBottom="1px solid #e0e0e0"
        position="fixed"
        top={0}
        width="100%"
        zIndex="sticky"
      >
        {/* Mobile User Icon - Only on small screens, positioned absolutely left */}
        {isSmallScreen && (
          <Box position="absolute" left={4}>
            <Menu>
              <MenuButton
                as={IconButton}
                aria-label="User menu"
                icon={<FaUser style={{ color: '#f05b33', fontSize: '20px' }} />}
                variant="ghost"
                _hover={{ bg: 'transparent' }}
                _active={{ bg: 'transparent' }}
              />
              <MenuList
                minWidth="120px"
                bg="white"
                borderRadius="10px"
                boxShadow="0 8px 16px rgba(0, 0, 0, 0.2)"
                border="none"
                p={2}
              >
                {isLoggedIn ? (
                  <MenuItem
                    _hover={{ bg: 'gray.50' }}
                    onClick={handleLogout}
                  >
                    Logout
                  </MenuItem>
                ) : (
                  <>
                    <Link to="/login">
                      <MenuItem
                        bg="#f05b33"
                        color="white"
                        fontWeight="bold"
                        borderRadius="6px"
                        mb={2}
                        _hover={{ bg: '#d94c2b' }}
                      >
                        Login
                      </MenuItem>
                    </Link>
                    <Link to="/signup">
                      <MenuItem
                        bg="white"
                        color="#f05b33"
                        fontWeight="bold"
                        border="2px solid #f05b33"
                        borderRadius="6px"
                        _hover={{ bg: '#f05b33', color: 'white' }}
                      >
                        Sign Up
                      </MenuItem>
                    </Link>
                  </>
                )}
              </MenuList>
            </Menu>
          </Box>
        )}

        {/* Logo - Centered on small screens, normal position on large screens */}
        <Flex align="center" onClick={handleLogoClick} cursor="pointer">
          <Link to="/">
            <Image src={logo} alt="Logo" width="100px" />
          </Link>

          {/* Dropdown menu - Only on large screens */}
          {!isSmallScreen && (
            <Menu>
              <MenuButton
                as={IconButton}
                aria-label="Options"
                icon={<FaCaretDown />}
                variant="ghost"
                color="#f05b33"
                size="sm"
                ml={1}
                _hover={{ bg: 'transparent' }}
                _active={{ bg: 'transparent' }}
              />
              <MenuList minWidth="200px" border="1px solid #ddd" borderRadius="8px" boxShadow="0px 4px 8px rgba(0, 0, 0, 0.1)">
                <MenuItem
                  color="#f05b33"
                  _hover={{ bg: '#f9f9f9' }}
                  onClick={handleKeyboardShortcutsClick}
                >
                  Keyboard shortcuts
                </MenuItem>
                <MenuItem
                  color="#f05b33"
                  _hover={{ bg: '#f9f9f9' }}
                  onClick={toggleColorMode}
                >
                  Switch to {colorMode === 'light' ? 'dark' : 'light'} mode
                </MenuItem>
              </MenuList>
            </Menu>
          )}
        </Flex>

        {/* Large screen content - unchanged */}
        {!isSmallScreen && (
          <>
            {/* Navigation Links (Admin only) */}
            {Role === 'admin' && !isSearchExpanded && (
              <Flex as="nav" gap={9}>
                <Link to="/community" style={{ color: '#f05b33', textDecoration: 'none', fontSize: '1rem' }} _hover={{ color: '#e65b00' }}>Communities</Link>
                <Link to="/courses" style={{ color: '#f05b33', textDecoration: 'none', fontSize: '1rem' }} _hover={{ color: '#e65b00' }}>Courses</Link>
                <Link to="/manage-users" style={{ color: '#f05b33', textDecoration: 'none', fontSize: '1rem' }} _hover={{ color: '#e65b00' }}>View Users</Link>
                <Link to="/courses/new" style={{ color: '#f05b33', textDecoration: 'none', fontSize: '1rem' }} _hover={{ color: '#e65b00' }}>Upload Course</Link>
              </Flex>
            )}

            {/* Actions (Search, Notifications, Auth) */}
            <Flex align="center" gap={4}>
              <Flex align="center" gap={4}>
                {/* Notifications (Admin only) */}
                {Role === 'admin' && isLoggedIn && !isSearchExpanded && (
                  <Box position="relative" ref={notificationsDropdownRef} mr="15px">
                    <IconButton
                      aria-label="Notifications"
                      icon={
                        <Box position="relative">
                          <FaBell style={{ color: '#e06c2c', fontSize: '1.25rem' }} />
                          {notifications.length > 0 && (
                            <Box
                              as="span"
                              position="absolute"
                              top="-15px"
                              right="-10px"
                              bg="#e06c2c"
                              color="white"
                              fontSize="12px"
                              fontWeight="bold"
                              minWidth="18px"
                              height="18px"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                              borderRadius="50%"
                              padding="0 4px"
                            >
                              {notifications.filter(n => !n.read).length}
                            </Box>
                          )}
                        </Box>
                      }
                      variant="ghost"
                      _hover={{ bg: 'transparent' }}
                      _active={{ bg: 'transparent' }}
                      onClick={toggleNotificationsDropdown}
                    />

                    {isDropdownOpenNotifications && (
                      <Box
                        position="absolute"
                        right={0}
                        top="40px"
                        width="290px"
                        maxHeight="400px"
                        overflowY="auto"
                        bg="white"
                        border="1px solid #ddd"
                        borderRadius="8px"
                        boxShadow="0 10px 20px rgba(0, 0, 0, 0.2), 0 0 30px rgba(0, 0, 0, 0.15)"
                        zIndex="dropdown"
                        p={1}
                      >
                        {loadingNotifications ? (
                          <Text p={1} className="notification-item">Loading notifications...</Text>
                        ) : errorNotifications ? (
                          <Text p={1} color="red.500">Error loading notifications</Text>
                        ) : notifications.length === 0 ? (
                          <Text p={1}>No new notifications.</Text>
                        ) : (
                          notifications.map((notification) => (
                            <Box
                              key={notification.id}
                              p={2}
                              className={`notification-item ${notification.read ? 'read' : ''}`}
                              cursor="pointer"
                              onClick={() => {
                                markAsRead(notification.id);
                                setIsDropdownOpenNotifications(false);
                                if (notification.type === 'post' && notification.post_id) {
                                  navigate(`/posts/${notification.post_id}`);
                                }
                                else if (notification.type === 'comment' && notification.post_id) {
                                  navigate(`/posts/${notification.post_id}`);
                                }
                                else if (notification.type === 'login' && notification.related_user_id) {
                                  navigate(`/user-details/${notification.related_user_id}`);
                                } else if (notification.type === 'fake_message') {
                                  // Navigate to the chat room
                                  navigate(`/chat/${notification.room_name}`);
                                }
                              }}
                            >
                              <Flex style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {notification.type === 'login' && <Text>👤</Text>}
                                {notification.type === 'post' && <Text>📝</Text>}
                                {notification.type === 'comment' && <Text>💬</Text>}

                                <Box>
                                  <Text style={{ color: '#e06c2c', marginBottom: '1px' }}>{notification.content}</Text>
                                  {notification.type === 'comment' && notification.comment_content && (
                                    <Box style={{ color: '#666', fontSize: '0.9rem' }}>
                                      <Text>Comment by <strong>{notification.comment_author}</strong>:</Text>
                                      <Text fontStyle="italic" style={{ color: '#666', fontSize: '0.9rem', marginTop: '-20px' }}>"{notification.comment_content}"</Text>
                                    </Box>
                                  )}

                                  {notification.type === 'post' && (
                                    <Box color="gray.600" fontSize="sm">
                                      <Text>By <strong>{notification.post_author}</strong></Text>
                                    </Box>
                                  )}
                                </Box>
                              </Flex>
                              <small style={{ color: '#999', display: 'block' }}>
                                {new Date(notification.created_at).toLocaleString()}
                              </small>
                            </Box>
                          ))
                        )}
                      </Box>
                    )}
                  </Box>
                )}
                {isLoggedIn && !isSearchExpanded && (
                  <Link to="/chat">
                    <IconButton
                      aria-label="Chat"
                      icon={<FaEnvelope />}
                      variant="ghost"
                      color="#f05b33"
                      fontSize="20px"
                      _hover={{ bg: 'transparent' }}
                      _active={{ bg: 'transparent' }}
                    />
                  </Link>
                  
                )}

                {/* Search */}
                <Box position="relative" display="flex" alignItems="center">
                  {isSearchExpanded ? (
                    <Box
                      display="flex"
                      alignItems="center"
                      bg="white"
                      borderRadius="20px"
                      boxShadow="0 2px 5px rgba(0,0,0,0.1)"
                      width="300px"
                      px={4}
                      py={2}
                    >
                      <FaSearch style={{ color: '#666', marginRight: '10px' }} />
                      <Input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search here..."
                        value={localQuery}
                        onChange={handleSearchChange}
                        onKeyDown={handleSearchSubmit}
                        variant="unstyled"
                        flex={1}
                      />
                      <FaTimes
                        style={{ color: '#666', cursor: 'pointer', marginLeft: '10px' }}
                        onClick={closeSearch}
                      />
                    </Box>
                  ) : (
                    <Flex
                      align="center"
                      gap={2}
                      bg="#f3f3f3"
                      px={4}
                      py={2}
                      borderRadius="20px"
                      cursor="pointer"
                      onClick={toggleSearch}
                      _hover={{ bg: '#f0f0f0' }}
                      transition="all 0.3s ease"
                      height="40px"
                      alignItems="center"
                    >
                      <FaSearch style={{
                        color: '#f05b33',
                        marginRight: '2px',
                        verticalAlign: 'middle',

                      }} />
                      <Text color="#f05b33" lineHeight="1" fontWeight="bold" style={{ marginTop: '20px' }}>
                        Search
                      </Text>
                    </Flex>
                  )}
                </Box>
              </Flex>

              {/* Auth Buttons */}
              {!isSearchExpanded && (
                <Flex align="center" gap={3}>
                  {isLoggedIn ? (
                    <>
                      <Box
                        px={4}
                        py={2}
                        border="1px solid #f05b33"
                        borderRadius="20px"
                        bg="transparent"
                        color="#f05b33"
                        fontWeight="bold"
                        cursor="pointer"
                        _hover={{
                          border: "1px solid rgb(213, 211, 211)",
                          bg: "#f05b33",
                          color: "white"
                        }}
                        transition="all 0.3s"
                        mr={2}
                        height="40px"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        lineHeight="1"
                      >
                        Welcome, {username}
                      </Box>
                      <Box
                        as="button"
                        px={4}
                        py={2}
                        border="none"
                        borderRadius="20px"
                        bg="#f05b33"
                        color="white"
                        fontWeight="bold"
                        cursor="pointer"
                        _hover={{
                          color: "#e65b00",
                          bg: "white",
                          border: "1px solid #e65b00"
                        }}
                        transition="all 0.3s"
                        onClick={handleLogout}
                        height="40px"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        lineHeight="1"
                      >
                        Logout
                      </Box>
                    </>
                  ) : (
                    <>
                      <Link to="/login">
                        <Box
                          px={4}
                          py={2}
                          border="1px solid #f05b33"
                          borderRadius="2020px"
                          bg="transparent"
                          color="#f05b33"
                          fontWeight="bold"
                          cursor="pointer"
                          _hover={{
                            border: "1px solid rgb(213, 211, 211)",
                            bg: "#f05b33",
                            color: "white"
                          }}
                          transition="all 0.3s"
                          mr={2}
                          height="40px"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          lineHeight="1"
                        >
                          Login
                        </Box>
                      </Link>
                      <Link to="/signup">
                        <Box
                          px={4}
                          py={2}
                          border="none"
                          borderRadius="20px"
                          bg="#f05b33"
                          color="white"
                          fontWeight="bold"
                          cursor="pointer"
                          _hover={{
                            color: "#e65b00",
                            bg: "white",
                            border: "1px solid #e65b00"
                          }}
                          transition="all 0.3s"
                          height="40px"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          lineHeight="1"
                        >
                          Join
                        </Box>
                      </Link>
                    </>
                  )}
                </Flex>
              )}
            </Flex>
          </>
        )}
      </Flex>

      <Sidebar
        isOpen={isOpen}
        onClose={onClose}
        isLoggedIn={isLoggedIn}
        username={username}
        handleLogout={handleLogout}
        Role={Role}
      />

      <KeyboardShortcutsModal isOpen={isKeyboardModalOpen} onClose={() => setKeyboardModalOpen(false)} />
    </>
  );
};

export default Header;