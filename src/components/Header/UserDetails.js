import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Flex, Button,
  Heading,
  Text,
  Avatar,
  Badge,
  Stack,
  Skeleton,
  SkeletonCircle,
  useToast,
  Divider,
  Icon,
  Grid,
  GridItem,
  useColorModeValue,
  useBreakpointValue,
  Menu,
  MenuButton,
  MenuList,
  MenuItem
} from '@chakra-ui/react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart, faComment, faTrash, faPaperPlane, faChevronDown, faArrowUpRightFromSquare, faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import { FiUser, FiMail, FiCalendar, FiAward } from 'react-icons/fi';
import logo from '../../assets/default_pic.png';
import '../Feed/Feed.css';

const UserDetails = () => {
  const { userId } = useParams();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  // State for posts functionality
  const [activePostId, setActivePostId] = useState(null);
  const [activeLikePostId, setActiveLikePostId] = useState(null);
  const [comments, setComments] = useState({});
  const [likes, setLikes] = useState({});
  const [likedPosts, setLikedPosts] = useState({});
  const [loadingLikes, setLoadingLikes] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [likedComments, setLikedComments] = useState({});
  const [activeCommentField, setActiveCommentField] = useState(null);
  const [activeReplyField, setActiveReplyField] = useState(null);
  const [newReply, setNewReply] = useState({});
  const [fakeUsers, setFakeUsers] = useState([]);
  const [showFakeUserModal, setShowFakeUserModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [selectedFakeUser, setSelectedFakeUser] = useState(null);
  const [isPerformingAdminAction, setIsPerformingAdminAction] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const userRole = localStorage.getItem('userRole');
  const currentUserId = localStorage.getItem('userID');

  // Brand colors
  const brandColor = '#e06c2c';
  const whiteColor = 'white';

  // Color mode values
  const cardBg = useColorModeValue(whiteColor, '#2d1b10');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', whiteColor);
  const secondaryTextColor = useColorModeValue('gray.600', 'gray.300');
  const hoverBg = useColorModeValue('orange.50', 'gray.700');

  // Responsive values
  const containerMargin = useBreakpointValue({ base: '0', sm: '4', md: 'auto' });
  const containerPadding = useBreakpointValue({ base: '4', sm: '4', md: '6' });
  const avatarSize = useBreakpointValue({ base: 'xl', md: '2xl' });
  const gridTemplate = useBreakpointValue({
    base: '1fr',
    sm: '1fr',
    md: '200px 1fr',
    lg: '250px 1fr'
  });
  const infoGridTemplate = useBreakpointValue({
    base: '1fr',
    sm: '1fr 1fr',
    md: '1fr 1fr'
  });
  const headingSize = useBreakpointValue({ base: 'lg', md: 'xl' });
  const badgePadding = useBreakpointValue({ base: 2, md: 3 });

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchUserDetails = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/accounts/user-detail/${userId}/`
        );
        setUserData(response.data);

        const storedLikedPosts = JSON.parse(localStorage.getItem("likedPosts")) || {};
        setLikedPosts(storedLikedPosts);

      } catch (err) {
        setError(err.message);
        toast({
          title: 'Error loading user',
          description: err.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [userId, toast]);

  const fetchFakeUsers = async () => {
    const userId = localStorage.getItem('userID');
    const role = localStorage.getItem('userRole');
    try {
      const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/fake-users/`, {
        params: {
          user_id: userId,
          role: role,
        },
      });
      setFakeUsers(response.data);
    } catch (error) {
      console.error("Error fetching fake users:", error);
      setFakeUsers([]);
    }
  };

  const handleAdminAction = async (action, postId, commentId) => {
    if (userRole === 'admin') {
      if (fakeUsers.length === 0) {
        await fetchFakeUsers();
      }
      setPendingAction({ action, postId, commentId });
      setShowFakeUserModal(true);
    } else {
      action(currentUserId, postId, commentId);
    }
  };

  const handleFakeUserSelect = (user) => {
    setSelectedFakeUser(user);
    setShowFakeUserModal(false);

    if (pendingAction) {
      const { action, postId, commentId } = pendingAction;
      setIsPerformingAdminAction(true);
      action(user.user_id, postId, commentId);
      setPendingAction(null);
      setSelectedFakeUser(null);

      setTimeout(() => {
        setIsPerformingAdminAction(false);
      }, 500);
    }
  };

  const likePost = (postId) => {
    const userID = localStorage.getItem("userID");
    const userRole = localStorage.getItem("userRole");

    if (!userID || !userRole) {
      navigate("/login");
      return;
    }

    const action = (userId) => {
      setLikedPosts((prevLikedPosts) => {
        const newLikedPosts = { ...prevLikedPosts };
        newLikedPosts[postId] = !newLikedPosts[postId];
        return newLikedPosts;
      });

      setUserData(prev => ({
        ...prev,
        posts: prev.posts.map(post =>
          post.post_id === postId
            ? {
              ...post,
              no_of_likes: likedPosts[postId] ? post.no_of_likes - 1 : post.no_of_likes + 1,
            }
            : post
        )
      }));

      localStorage.setItem("likedPosts", JSON.stringify(likedPosts));

      const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/like/`;

      setLoadingLikes((prevLoading) => ({ ...prevLoading, [postId]: true }));

      axios
        .post(url, { userID: userId, role: userRole })
        .then((response) => {
          setUserData(prev => ({
            ...prev,
            posts: prev.posts.map(post =>
              post.post_id === postId
                ? { ...post, no_of_likes: response.data.no_of_likes }
                : post
            )
          }));
        })
        .catch((error) => {
          console.error("Error liking/unliking post", error);
          setLikedPosts((prevLikedPosts) => ({ ...prevLikedPosts, [postId]: !prevLikedPosts[postId] }));
          setUserData(prev => ({
            ...prev,
            posts: prev.posts.map(post =>
              post.post_id === postId
                ? {
                  ...post,
                  no_of_likes: likedPosts[postId] ? post.no_of_likes + 1 : post.no_of_likes - 1,
                }
                : post
            )
          }));
        })
        .finally(() => {
          setLoadingLikes((prevLoading) => ({ ...prevLoading, [postId]: false }));
        });
    };

    if (userRole === 'admin') {
      handleAdminAction(action, postId);
    } else {
      action(userID);
    }
  };

  // Fetch comments for a post
  const fetchComments = (postId) => {
    if (activePostId === postId) {
      setActivePostId(null);
    } else {
      setActivePostId(postId);
      setActiveLikePostId(null);
      axios
        .get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/comments/`)
        .then((response) => {
          setComments((prev) => ({
            ...prev,
            [postId]: {
              allComments: Array.isArray(response.data)
                ? response.data.map(comment => ({
                  ...comment,
                  replies: Array.isArray(comment.replies) ? comment.replies : []
                }))
                : [],
              visibleCount: 5,
            },
          }));
          setActivePostId(postId);
        })
        .catch((error) => {
          console.error("Error fetching comments:", error);
          setComments((prev) => ({
            ...prev,
            [postId]: {
              allComments: [],
              visibleCount: 5,
            },
          }));
        });
    }
  };

  // Fetch likes for a post
  const fetchLikes = (postId) => {
    if (activeLikePostId === postId) {
      setActiveLikePostId(null);
    } else {
      setActiveLikePostId(postId);
      setActivePostId(null);
      axios
        .get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/likes/`)
        .then((response) => {
          setLikes((prev) => ({
            ...prev,
            [postId]: {
              allLikes: response.data,
              visibleLikesCount: 5,
            },
          }));
          setActiveLikePostId(postId);
        })
        .catch((error) => {
          console.error("Error fetching likes:", error);
        });
    }
  };

  // Handle comment input
  const handleCommentInput = (e, commentId) => {
    const value = e.target.value;
    setNewReply((prev) => ({
      ...prev,
      [commentId]: value,
    }));

    const target = e.target;
    if (target.scrollHeight > target.clientHeight) {
      target.style.height = "auto";
      target.style.height = `${target.scrollHeight}px`;
    }
  };

  // Add a comment to a post
  const handleAddComment = (postId, parentCommentId = null) => {
    const userID = localStorage.getItem('userID');
    const userRole = localStorage.getItem('userRole');

    if (!userID || !userRole) {
      navigate('/login');
      return;
    }

    const replyText = newReply[parentCommentId || postId];
    if (!replyText || replyText.trim() === '') return;

    const action = (userId) => {
      setIsSending(true);
      axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/comments/`, {
        post_id: postId,
        user_id: userId,
        content: replyText,
        parent_comment_id: parentCommentId
      })
        .then((response) => {
          setComments((prev) => {
            const updatedComments = { ...prev };

            if (parentCommentId) {
              const findAndInsertReply = (commentList) => {
                return commentList.map(comment => {
                  if (comment.comment_id === parentCommentId) {
                    return {
                      ...comment,
                      replies: [...(Array.isArray(comment.replies) ? comment.replies : []), response.data.comment] // ✅ Ensure replies is always an array
                    };
                  } else if (comment.replies.length > 0) {
                    return { ...comment, replies: findAndInsertReply(comment.replies) };
                  }
                  return comment;
                });
              };

              updatedComments[postId].allComments = findAndInsertReply(updatedComments[postId].allComments);
            } else {
              updatedComments[postId].allComments.unshift(response.data.comment);
            }

            return updatedComments;
          });

          setNewReply((prev) => ({
            ...prev,
            [parentCommentId || postId]: "",
          }));
          setActiveReplyField(null);
          setActiveCommentField(null);
        })
        .catch((error) => {
          console.error("Error adding comment:", error);
        })
        .finally(() => {
          setIsSending(false);
        });
    };

    if (userRole === 'admin') {
      handleAdminAction(action, postId);
    } else {
      action(userID);
    }
  };

  // Like/unlike a comment
  const likeComment = (postId, commentId) => {
    const userID = localStorage.getItem('userID');
    const userRole = localStorage.getItem('userRole');

    if (!userID || !userRole) {
      navigate('/login');
      return;
    }

    const action = (userId) => {
      const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/comments/${commentId}/like/`;

      axios.post(url, {
        userID: userId,
        role: userRole
      }, {
        headers: {
          'Content-Type': 'application/json',
        }
      })
        .then((response) => {
          setLikedComments((prev) => ({
            ...prev,
            [commentId]: !prev[commentId],
          }));

          setComments((prevComments) => {
            const updatedComments = { ...prevComments };
            updatedComments[postId].allComments = updatedComments[postId].allComments.map((comment) => {
              if (comment.comment_id === commentId) {
                comment.no_of_likes = response.data.no_of_likes;
              }
              return comment;
            });
            return updatedComments;
          });
        })
        .catch((error) => {
          console.error("Error liking/unliking comment", error);
        });
    };

    if (userRole === 'admin') {
      handleAdminAction(action, postId, commentId);
    } else {
      action(userID);
    }
  };

  // Delete a comment
  const deleteComment = (postId, commentId) => {
    const userID = localStorage.getItem('userID');
    const userRole = localStorage.getItem('userRole');
    if (!userID || !userRole) {
      navigate('/login');
      return;
    }

    const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/comments/delete/${commentId}/`;

    axios.delete(url, { data: { user_id: userID } })
      .then((response) => {
        setComments((prevComments) => {
          const updatedComments = { ...prevComments };
          updatedComments[postId].allComments = updatedComments[postId].allComments.filter(
            (comment) => comment.comment_id !== commentId
          );
          return updatedComments;
        });
      })
      .catch((error) => {
        console.error("Error deleting comment:", error);
      });
  };

  // Delete a post (admin only)
  const deletePost = (postId) => {
    const userID = localStorage.getItem('userID');
    const userRole = localStorage.getItem('userRole');
    if (!userID || !userRole) {
      navigate('/login');
      return;
    }

    const action = (userId) => {
      const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/delete/${postId}/`;

      axios.delete(url, { data: { user_id: userId } })
        .then((response) => {
          setUserData(prev => ({
            ...prev,
            posts: prev.posts.filter(post => post.post_id !== postId)
          }));
          toast({
            title: 'Post deleted',
            status: 'success',
            duration: 3000,
            isClosable: true,
          });
        })
        .catch((error) => {
          console.error("Error deleting post:", error);
          toast({
            title: 'Error deleting post',
            status: 'error',
            duration: 3000,
            isClosable: true,
          });
        });
    };

    if (userRole === 'admin') {
      handleAdminAction(action, postId);
    } else {
      action(userID);
    }
  };

  // Render comments recursively
  const renderComments = (commentsList, postId, visibleCount) => {
    return commentsList.slice(0, visibleCount).map((comment) => {
      const isCurrentUserComment = comment.user_id === parseInt(currentUserId, 10);
      const commentReplies = Array.isArray(comment.replies) ? comment.replies : [];

      return (
        <div key={comment.comment_id} className="comment-item">
          <img
            src={comment.avatar ? (comment.avatar.startsWith("http") ? comment.avatar : `http://${comment.avatar}`) : logo}
            alt={logo}
            className="comment-avatar"
            onError={(e) => { e.target.src = logo; }}
          />

          <div className="comment-content">
            <div className="comment-username" style={{ marginTop: 3, cursor: 'pointer' }} onClick={() => navigate(`/user-details/${comment.user_id}`)}>{comment.username}</div>
            {userRole === 'admin' && <div className="comment-status">Status: {comment.status}</div>}
            <div className="comment-text">{typeof comment.content === "object" ? Object.values(comment.content)[0] : comment.content}</div>

            <div className="post-actions">
              <button className="action-btn">
                <FontAwesomeIcon
                  icon={faHeart}
                  className="action-icon"
                  style={{ color: likedComments[comment.comment_id] ? "red" : "gray" }}
                  onClick={() => likeComment(postId, comment.comment_id)}
                />
                <FontAwesomeIcon
                  icon={faComment}
                  className="action-icon"
                  onClick={() => setActiveReplyField(activeReplyField === comment.comment_id ? null : comment.comment_id)}
                />
              </button>

              {(isCurrentUserComment) && (
                <button className="action-btn" onClick={() => deleteComment(postId, comment.comment_id)}>
                  <FontAwesomeIcon icon={faTrash} className="action-icon" style={{ color: "gray" }} />
                </button>
              )}

              {activeReplyField === comment.comment_id && (
                <div className="comment-field">
                  <textarea
                    placeholder="Add a comment..."
                    value={newReply[comment.comment_id] || ""}
                    onChange={(e) => handleCommentInput(e, comment.comment_id)}
                    className="comment-input"
                    rows={1}
                    style={{
                      maxHeight: "100px",
                      overflowY: "auto"
                    }}
                  />
                  <button
                    onClick={() => handleAddComment(postId, comment.comment_id)}
                    className="comment-send-btn"
                    disabled={isSending}
                  >
                    <FontAwesomeIcon icon={faPaperPlane} />
                  </button>
                </div>
              )}
            </div>

            <div className="action-timestamp-container">
              <button className="action-comment-btn">
                <span className="action-count">{comment.no_of_likes} Likes</span>
              </button>
              <div className="comment-timestamp">
                {comment.timestamp || "Just now"}
              </div>
            </div>

            {/* Render nested replies */}
            {commentReplies.length > 0 && (
              <div className="replies">
                {renderComments(commentReplies, postId, 5)}
              </div>
            )}
          </div>
        </div>
      );
    });
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <Box width="100%" mx={containerMargin} p={containerPadding} minH="100vh" >
        <Skeleton height="40px" mb={6} />
        <Flex gap={6} direction={{ base: 'column', sm: 'row' }}>
          <Flex justify="center">
            <SkeletonCircle size="120px" />
          </Flex>
          <Stack flex={1} spacing={4}>
            <Skeleton height="30px" />
            <Skeleton height="30px" />
            <Skeleton height="30px" />
            <Skeleton height="30px" />
          </Stack>
        </Flex>
      </Box>
    );
  }

  if (error) {
    return (
      <Box width="100%" mx={containerMargin} p={containerPadding} textAlign="center" minH="100vh">
        <Text color="red.500" fontSize="xl" mb={4}>
          Error loading user data
        </Text>
        <Text color={secondaryTextColor}>{error}</Text>
      </Box>
    );
  }

  if (!userData) {
    return (
      <Box width="100%" mx={containerMargin} p={containerPadding} textAlign="center" minH="100vh">
        <Text fontSize="xl" mb={4} color={textColor}>
          User not found
        </Text>
      </Box>
    );
  }

  const { user, posts = [] } = userData;

  return (
    <Box
      w={{ base: "300px", sm: "500px", md: "100%" }}
      maxW={{ base: "70vw", sm: "540px", md: "70vw" }}
      ml={{ base: "-90px", sm: "-180px", md: "70px" }}
      mr={{ base: "0", md: "0" }}
      minH="80vh"
      mt={{ base: "20px", sm: "30px" }}
    >
      <Button mb={{ base: "10px", sm: "30px" }} color="orange.500" onClick={handleBack}>
        ← Back
      </Button>

      {/* User Profile Section */}
      <Flex
        justify="space-between"
        align="center"
        mb={8}
        direction={{ base: 'column', sm: 'row' }}
        gap={{ base: 4, sm: 0 }}
      >
        <Heading as="h2" size={headingSize} fontWeight="semibold" color={textColor}>
          User Profile
        </Heading>
        {userRole === 'admin' && (<Badge
          bg={brandColor}
          color={whiteColor}
          px={badgePadding}
          py={1}
          borderRadius="full"
          textTransform="capitalize"
          fontSize="sm"
        >
          {user.status || 'Unknown'}
        </Badge>)}
      </Flex>

      <Grid
        templateColumns={gridTemplate}
        gap={{ base: 6, md: 8 }}
        bg={cardBg}
        p={{ base: 4, md: 8 }}
        borderRadius="xl"
        boxShadow="md"
        borderWidth="1px"
        borderColor={borderColor}
        _hover={{
          transform: 'translateY(-2px)',
          boxShadow: 'lg',
          borderColor: brandColor,
          transition: 'all 0.2s ease'
        }}
        transition="all 0.2s ease"
      >
        <GridItem>
          <Flex direction="column" align="center">
            <Avatar
              size={avatarSize}
              name={user.full_name}
              src={user.userpic ? `http://${user.userpic}` : logo}
              mb={4}
              borderWidth="3px"
              borderColor={brandColor}
              _hover={{
                transform: 'scale(1.05)',
                transition: 'all 0.2s ease'
              }}
              transition="all 0.2s ease"
            />
            <Badge
              bg={brandColor}
              color={whiteColor}
              px={badgePadding}
              py={1}
              borderRadius="md"
              textTransform="capitalize"
              fontSize="sm"
            >
              {user.role || 'No role'}
            </Badge>

          </Flex>
        </GridItem>

        <GridItem>
          <Stack spacing={6}>
            <Box textAlign={{ base: 'center', md: 'left' }}>
              <Heading as="h3" size="lg" mb={2} color={textColor}>
                {user.full_name || 'No name provided'}
              </Heading>
              <Text color={secondaryTextColor} fontSize="md">
                @{user.username}
              </Text>
            </Box>

            <Divider borderColor={borderColor} />

            <Grid templateColumns={infoGridTemplate} gap={{ base: 4, md: 6 }}>
              <InfoItem
                icon={FiMail}
                label="Email"
                value={user.email || 'Not provided'}
                iconColor={brandColor}
                textColor={textColor}
                secondaryTextColor={secondaryTextColor}
                hoverBg={hoverBg}
              />
              <InfoItem
                icon={FiAward}
                label="Role"
                value={user.role || 'Not specified'}
                iconColor={brandColor}
                textColor={textColor}
                secondaryTextColor={secondaryTextColor}
                hoverBg={hoverBg}
              />
              <InfoItem
                icon={FiCalendar}
                label="Member Since"
                value={new Date(user.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
                iconColor={brandColor}
                textColor={textColor}
                secondaryTextColor={secondaryTextColor}
                hoverBg={hoverBg}
              />
            </Grid>
          </Stack>
        </GridItem>
      </Grid>

      {/* User Posts Section */}
      <Box mt={8}>
        <Heading as="h3" size="lg" mb={4} color={textColor}>
          {posts.length} {posts.length === 1 ? 'Post' : 'Posts'}
        </Heading>
        <div className="feed-posts">
          {posts.length > 0 ? (
            posts.map((post) => (
              <div className="feed-post" key={post.post_id}>
                <div className="post-container">
                  <div className="post-header">
                    <img
                      src={
                        post.user.userpic?.startsWith("http")
                          ? post.user.userpic
                          : `http://${post.user.userpic}`
                      }
                      alt="User avatar"
                      className="post-avatar"
                      onError={(e) => { e.currentTarget.src = logo }}
                    />
                    <div>
                      <h3 className="post-user" onClick={() => navigate(`/user-details/${post.user.user_id}`)}
                        style={{ cursor: 'pointer' }}>{post.user.username}</h3>
                      <p className="post-time">
                        Posted in {post.community.community_name} • {new Date(post.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      {userRole === 'admin' && <p className="post-status">Status: {post.status}</p>}
                    </div>
                    {/* {(userRole === 'admin' || post.user.user_id === parseInt(currentUserId)) && (
                      <Menu>
                        <MenuButton as={Button} variant="ghost" size="sm">
                          <FontAwesomeIcon icon={faEllipsisVertical} />
                        </MenuButton>
                        <MenuList>
                          <MenuItem onClick={() => deletePost(post.post_id)}>
                            Delete Post
                          </MenuItem>
                        </MenuList>
                      </Menu>
                    )} */}
                  </div>
                </div>
                <p className="post-title">{post.post_title}</p>
                <p className="post-content">{post.content}</p>
                {post.image && (
                  <img src={post.image} alt={logo} className="post-image" />
                )}
                <div className="post-action-separator"></div>
                <div className="post-actions">
                  <button className="action-btn">
                    <FontAwesomeIcon
                      icon={faHeart}
                      className={`action-icon ${likedPosts[post.post_id] ? "liked" : ""}`}
                      onClick={() => likePost(post.post_id)}
                    />
                    <FontAwesomeIcon
                      icon={faComment}
                      className="action-icon"
                      onClick={() => {
                        fetchComments(post.post_id);
                        setActiveCommentField(post.post_id === activeCommentField ? null : post.post_id);
                      }}
                    />
                  </button>
                  {activeCommentField === post.post_id && (
                    <div className="comment-field">
                      <textarea
                        placeholder="Write a comment..."
                        value={newReply[post.post_id] || ""}
                        onChange={(e) => handleCommentInput(e, post.post_id)}
                        className="comment-input"
                        rows={1}
                        style={{
                          maxHeight: "100px",
                          overflowY: "auto"
                        }}
                      />
                      <button
                        onClick={() => handleAddComment(post.post_id)}
                        className="comment-send-btn"
                        disabled={isSending}
                      >
                        <FontAwesomeIcon icon={faPaperPlane} />
                      </button>
                    </div>
                  )}

                  <button className="action-btn">
                    <span className="action-count" onClick={() => fetchLikes(post.post_id)}>{post.no_of_likes} Likes</span>
                    . <span className="action-count" onClick={() => {
                      fetchComments(post.post_id);
                      setActiveCommentField(post.post_id === activeCommentField ? null : post.post_id);
                    }}>{post.no_of_comments} Comments</span>
                  </button>
                </div>

                {/* Comments Section */}
                {activePostId === post.post_id && (
                  <div className="post-comments">
                    {comments[post.post_id]?.allComments?.length > 0 ? (
                      <>
                        {renderComments(comments[post.post_id].allComments, post.post_id, comments[post.post_id].visibleCount)}

                        {/* Load More Button */}
                        {comments[post.post_id].allComments.length > comments[post.post_id].visibleCount && (
                          <button
                            className="load-more-btn"
                            onClick={() => {
                              setComments((prev) => ({
                                ...prev,
                                [post.post_id]: {
                                  ...prev[post.post_id],
                                  visibleCount: prev[post.post_id].visibleCount + 5,
                                },
                              }));
                            }}
                          >
                            <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="load-more-icon" />
                            Load More Comments
                          </button>
                        )}
                      </>
                    ) : (
                      <p>No comments yet!</p>
                    )}
                  </div>
                )}

                {/* Likes Section */}
                {activeLikePostId === post.post_id && (
                  <div className="post-comments">
                    {likes[post.post_id]?.allLikes?.length > 0 ? (
                      <>
                        {likes[post.post_id].allLikes
                          .slice(0, likes[post.post_id].visibleLikesCount)
                          .map((like) => (
                            <div key={like.like_id} className="comment-item">
                              <img
                                src={like.user.userpic ? (like.user.userpic.startsWith("http") ? like.user.userpic : `http://${like.user.userpic}`) : logo}
                                alt="User avatar"
                                className="comment-avatar"
                              />
                              <div className="comment-content">
                                <div className="comment-username" style={{ margin: 10, cursor: 'pointer' }} onClick={() => navigate(`/user-details/${like.user.user_id}`)}>{like.user.username}</div>
                                {userRole === 'admin' && <div className="like-status">Status: {like.status}</div>}
                              </div>
                            </div>
                          ))
                        }

                        {/* Load More Likes Button */}
                        {likes[post.post_id].allLikes.length > likes[post.post_id].visibleLikesCount && (
                          <button
                            className="load-more-btn"
                            onClick={() => setLikes((prev) => ({
                              ...prev,
                              [post.post_id]: {
                                ...prev[post.post_id],
                                visibleLikesCount: prev[post.post_id].visibleLikesCount + 5,
                              },
                            }))}
                          >
                            <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="load-more-icon" />
                            Load More Likes
                          </button>
                        )}
                      </>
                    ) : (
                      <p>Loading!</p>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            <Text mt={4} color={secondaryTextColor}>This user hasn't posted anything yet.</Text>
          )}
        </div>
      </Box>

      {/* Fake User Selection Modal */}
      {showFakeUserModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 className="modal-title">Select User</h2>
            <div className="modal-search">
              <input
                type="text"
                placeholder="🔍 Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="modal-body">
              {fakeUsers.length === 0 ? (
                <p className="no-users">No fake users found.</p>
              ) : (
                <ul className="fake-user-list">
                  {fakeUsers
                    .filter(user => user.username.toLowerCase().startsWith(searchQuery.toLowerCase()))
                    .map((user) => (
                      <li key={user.user_id} className="fake-user-item" onClick={() => handleFakeUserSelect(user)}>
                        <img
                          src={user.userpic ? (user.userpic.startsWith("http") ? user.userpic : `http://${user.userpic}`) : logo}
                          alt={`${user.username}'s avatar`}
                          className="user-avatar"
                          onError={(e) => { e.target.src = logo; }}
                        />
                        <span className="user-name">{user.username}</span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
            <button className="modal-close-btn" onClick={() => setShowFakeUserModal(false)}>×</button>
          </div>
        </div>
      )}

      {/* Admin Action Loading Indicator */}
      {isPerformingAdminAction && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          <p className="loading-text">Performing action, please wait...</p>
        </div>
      )}
    </Box>
  );
};

const InfoItem = ({ icon, label, value, iconColor, textColor, secondaryTextColor, hoverBg }) => {
  return (
    <Stack
      direction="row"
      align="flex-start"
      spacing={3}
      p={2}
      borderRadius="md"
      _hover={{
        bg: hoverBg,
        transform: 'translateX(2px)',
        transition: 'all 0.2s ease'
      }}
      transition="all 0.2s ease"
    >
      <Icon as={icon} mt={1} color={iconColor} />
      <Box>
        <Text fontSize="sm" color={secondaryTextColor} fontWeight="medium">
          {label}
        </Text>
        <Text fontSize="md" color={textColor} wordBreak="break-word">
          {value}
        </Text>
      </Box>
    </Stack>
  );
};

export default UserDetails;