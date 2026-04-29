import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./Feed.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHeart,
  faComment,
  faBell,
  faTrash,
  faPaperPlane,
  faChevronDown,
  faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import Sidebar from "../SideBar/Sidebar";
import CreatePostModal from "../CreatePostModal/CreatePostModal";
import logo from "../../assets/default_pic.png";
import { useSearch } from "../../searchContext";
import { highlightText } from "../../utils/highlightText";
import { faHashtag } from "@fortawesome/free-solid-svg-icons";
import { Helmet, HelmetProvider } from "react-helmet-async";

const Feed = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [posts, setPosts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [postsCache, setPostsCache] = useState({});
  const [selectedCommunity, setSelectedCommunity] = useState("");
  const [activePostId, setActivePostId] = useState(null); // Tracks the active post for comments
  const [activeLikePostId, setActiveLikePostId] = useState(null); // Tracks the active post for likes
  const [comments, setComments] = useState({}); // Stores comments for each post
  const [likes, setlikes] = useState({}); // Stores likes for each post
  const [userRole, setUserRole] = useState("");
  const [userID, setUserID] = useState("");
  const [likedPosts, setLikedPosts] = useState({});
  const [loadingLikes, setLoadingLikes] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [likedComments, setLikedComments] = useState({});
  const [activeCommentField, setActiveCommentField] = useState(null);
  const [activeReplyField, setActiveReplyField] = useState(null);
  const [newReply, setNewReply] = useState({});
  const [debouncedReply, setDebouncedReply] = useState("");
  const [page, setPage] = useState(1); // Track the current page for pagination
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [fakeUsers, setFakeUsers] = useState(true);
  const [selectedFakeUser, setSelectedFakeUser] = useState(null);
  const [fakeUsersFetched, setFakeUsersFetched] = useState(false);
  const [showFakeUserModal, setShowFakeUserModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [fakeUsersList, setFakeUsersList] = useState([]);
  const userId = localStorage.getItem("userID");
  const [isPerformingAdminAction, setIsPerformingAdminAction] = useState(false);
  const observer = useRef();
  const [selectedFilter, setSelectedFilter] = useState("Latest");
  const [searchQuery, setSearchQuery] = useState("");

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setDropdownOpen(false);
    }
  };
  const handleFilterSelect = (filter) => {
    setSelectedFilter(filter);
    setPage(1);
    setPosts([]);
    setHasMorePosts(true);
    setDropdownOpen(false);
    setPostsCache((prev) => {
      const newCache = { ...prev };
      Object.keys(newCache).forEach((key) => {
        if (key.includes(filter)) delete newCache[key];
      });
      return newCache;
    });
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const { searchGlobalQuery } = useSearch();
  const toggleDropdown = () => {
    setDropdownOpen(!isDropdownOpen);
  };
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" }); // Scroll smoothly to top
  };

  const [loading, setLoading] = useState(false);

  const fetchPosts = useCallback(async () => {
    if (loading || !hasMorePosts) return;
    setLoading(true);

    let url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/?page=${page}&limit=10`;
    if (selectedCommunity) {
      url += `&community=${selectedCommunity}`;
    }
    if (selectedFilter && selectedFilter !== "Latest") {
      url += `&filter=${encodeURIComponent(selectedFilter)}`;
    }

    const cacheKey = `${page}-${selectedCommunity}-${selectedFilter}`; // Key for the cache

    if (postsCache[cacheKey]) {
      console.log("Posts loaded from cache");
      setPosts((prevPosts) => {
        const newPosts = postsCache[cacheKey].filter(
          (p) => !prevPosts.some((existing) => existing.post_id === p.post_id)
        );
        return [...prevPosts, ...newPosts]; // ✅ Prevents duplicates
      });
      setLoading(false);
      return;
    }
    console.log("Fetching posts from:", url);

    try {
      const response = await axios.get(url);
      const newPosts = response.data.results;

      if (newPosts.length < 10) {
        setHasMorePosts(false);
      }
      setPosts((prevPosts) => [...prevPosts, ...newPosts]);
      setPostsCache((prevCache) => ({ ...prevCache, [cacheKey]: newPosts })); // Update cache
    } catch (error) {
      console.error("Error fetching posts:", error);
      setHasMorePosts(false);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    selectedCommunity,
    selectedFilter,
    postsCache,
    loading,
    hasMorePosts,
  ]);
  const prevSelectedCommunity = useRef(selectedCommunity);
  const prevSelectedFilter = useRef(selectedFilter);

  useEffect(() => {
    if (
      selectedCommunity !== prevSelectedCommunity.current ||
      selectedFilter !== prevSelectedFilter.current
    ) {
      setPage(1);
      setPosts([]);
      setHasMorePosts(true);
      prevSelectedCommunity.current = selectedCommunity;
      prevSelectedFilter.current = selectedFilter;
    }
  }, [selectedCommunity, selectedFilter]);

  const lastPostRef = useCallback(
    (node) => {
      if (observer.current) observer.current.disconnect(); // Disconnect previous observer
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMorePosts) {
          setPage((prevPage) => prevPage + 1); // Increment page to load more posts
        }
      });
      if (node) observer.current.observe(node); // Observe the last post
    },
    [hasMorePosts]
  );

  const addPost = (newPost) => {
    console.log("🚀 addPost FUNCTION IN FEED.JS CALLED! 🚀", newPost);
    setPosts((prevPosts) => [newPost, ...prevPosts]);
  };

  useEffect(() => {
    // console.log("🛠️ Re-rendering CreatePostModal with addPost:", addPost);
  }, [isModalOpen, addPost]);

  const handleCommentInput = (e, commentId) => {
    const value = e.target.value;
    setNewReply((prev) => ({
      ...prev,
      [commentId]: value, // Update the reply for the specific comment
    }));

    const target = e.target;
    if (target.scrollHeight > target.clientHeight) {
      target.style.height = "auto"; // Reset the height
      target.style.height = `${target.scrollHeight}px`; // Adjust height based on content
    }
  };
  const fetchFakeUsers = async () => {
    const userId = localStorage.getItem("userID");
    const role = localStorage.getItem("userRole");
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/accounts/fake-users/`,
        {
          params: {
            user_id: userId,
            role: role,
          },
        }
      );
      console.log("API Response:", response.data);
      setFakeUsers(response.data);
    } catch (error) {
      console.error("Error fetching fake users:", error);
      setFakeUsers([]); // Important: Set to empty array on error to avoid further errors
    }
  };

  const handleAdminAction = async (action, postId, commentId) => {
    if (userRole === "admin") {
      if (!fakeUsersFetched) {
        // Only fetch if not already fetched
        await fetchFakeUsers();
        setFakeUsersFetched(true); // Mark as fetched
      }
      setPendingAction({ action, postId, commentId });
      setShowFakeUserModal(true);
    } else {
      action(userID, postId, commentId);
    }
  };
  const handleFakeUserSelect = (user) => {
    // user now an object
    setSelectedFakeUser(user);
    setShowFakeUserModal(false);

    if (pendingAction) {
      // If there is a pending action
      const { action, postId, commentId } = pendingAction;
      setIsPerformingAdminAction(true); // Set the flag before the API call

      action(user.user_id, postId, commentId); // Pass the selected fake user's ID to the action

      setPendingAction(null);
      setSelectedFakeUser(null);

      setTimeout(() => {
        setIsPerformingAdminAction(false);
        setFakeUsersFetched(false); // Reset for the next action, if needed
      }, 500);
    }
  };

  // Like/unlike a post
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

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.post_id === postId
            ? {
                ...post,
                no_of_likes: likedPosts[postId]
                  ? post.no_of_likes - 1
                  : post.no_of_likes + 1,
              }
            : post
        )
      );

      localStorage.setItem("likedPosts", JSON.stringify(likedPosts));

      const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/like/`;

      setLoadingLikes((prevLoading) => ({ ...prevLoading, [postId]: true }));

      axios
        .post(url, { userID: userId, role: userRole }) // Pass userId here
        .then((response) => {
          setPosts((prevPosts) =>
            prevPosts.map((post) =>
              post.post_id === postId
                ? { ...post, no_of_likes: response.data.no_of_likes }
                : post
            )
          );
        })
        .catch((error) => {
          console.error("Error liking/unliking post", error);
          setLikedPosts((prevLikedPosts) => ({
            ...prevLikedPosts,
            [postId]: !prevLikedPosts[postId],
          }));
          setPosts((prevPosts) =>
            prevPosts.map((post) =>
              post.post_id === postId
                ? {
                    ...post,
                    no_of_likes: likedPosts[postId]
                      ? post.no_of_likes + 1
                      : post.no_of_likes - 1,
                  }
                : post
            )
          );
        })
        .finally(() => {
          setLoadingLikes((prevLoading) => ({
            ...prevLoading,
            [postId]: false,
          }));
        });
    };
    handleAdminAction(action, postId);
  };

  const handleCommunityClick = (communityKeyword) => {
    console.log("Community clicked:", communityKeyword);
    setSelectedCommunity(communityKeyword);
    setPage(1); // Reset page when community changes
    setPosts([]); // Clear existing posts
    setHasMorePosts(true);
    scrollToTop(); // Scroll to top
  };
  useEffect(() => {
    const handleResetFeed = () => {
      setSelectedCommunity("");
      setSelectedFilter("Latest");
      setPage(1);
      setPosts([]);
      setHasMorePosts(true);
      fetchPosts();
    };

    window.addEventListener("resetFeed", handleResetFeed);
    return () => window.removeEventListener("resetFeed", handleResetFeed);
  }, [fetchPosts]);
  // Handle feed click (show all posts)
  const handleFeedClick = useCallback(() => {
    setSelectedCommunity("");
    setSelectedFilter("Latest");
    setPage(1); // Reset to first page
    setPosts([]); // Clear existing posts
    setHasMorePosts(true); // Allow loading more posts
    fetchPosts(); // Explicitly fetch posts
    scrollToTop(); // Scroll to top
  }, [fetchPosts]);

  // Fetch comments for a post
  const fetchComments = (postId) => {
    if (activePostId === postId) {
      setActivePostId(null); // Close comments if the same post is clicked
    } else {
      setActivePostId(postId);
      setActiveLikePostId(null);
      axios
        .get(
          `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/comments/`
        )
        .then((response) => {
          console.log("Comments", response);
          setComments((prev) => ({
            ...prev,
            [postId]: {
              allComments: Array.isArray(response.data)
                ? response.data.map((comment) => ({
                    ...comment,
                    replies: Array.isArray(comment.replies)
                      ? comment.replies
                      : [], // ✅ Ensure replies is always an array
                  }))
                : [],
              visibleCount: 5,
            },
          }));

          setActivePostId(postId); // Set the clicked post as active
        })
        .catch((error) => {
          console.error("Error fetching comments:", error);
          setComments((prev) => ({
            ...prev,
            [postId]: {
              allComments: [], // Default to an empty array
              visibleCount: 5,
            },
          }));
        });
    }
  };

  // Fetch likes for a post
  const fetchLikes = (postId) => {
    if (activeLikePostId === postId) {
      setActiveLikePostId(null); // Close likes if the same post is clicked
    } else {
      setActiveLikePostId(postId);
      setActivePostId(null);
      axios
        .get(
          `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/likes/`
        )
        .then((response) => {
          setlikes((prev) => ({
            ...prev,
            [postId]: {
              allLikes: response.data, // Store all likes
              visibleLikesCount: 5, // Initially show 5 likes
            },
          }));
          setActiveLikePostId(postId); // Set the clicked post as active
        })
        .catch((error) => {
          console.error("Error fetching likes:", error);
        });
    }
  };

  // Add a comment to a post
  const handleAddComment = (postId, parentCommentId = null) => {
    const userID = localStorage.getItem("userID");
    const userRole = localStorage.getItem("userRole");

    if (!userID || !userRole) {
      navigate("/login"); // Redirect to login page if not authenticated
      return;
    }
    const replyText = newReply[parentCommentId || postId];
    console.log("newCommenttext:", replyText);
    console.log("newComment:", newReply);
    const action = (userId) => {
      setIsSending(true);
      axios
        .post(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/comments/`, {
          post_id: postId,
          user_id: userId,
          content: newReply,
          parent_comment_id: parentCommentId, // Optional parameter for replies
        })
        .then((response) => {
          console.log("Comment added:", response.data);
          setComments((prev) => {
            const updatedComments = { ...prev };

            if (parentCommentId) {
              // Find the parent comment and append the new reply
              const findAndInsertReply = (commentList) => {
                return commentList.map((comment) => {
                  if (comment.comment_id === parentCommentId) {
                    return {
                      ...comment,
                      replies: [
                        ...(Array.isArray(comment.replies)
                          ? comment.replies
                          : []),
                        response.data.comment,
                      ], // ✅ Ensure replies is always an array
                    };
                  } else if (comment.replies.length > 0) {
                    return {
                      ...comment,
                      replies: findAndInsertReply(comment.replies),
                    };
                  }
                  return comment;
                });
              };

              updatedComments[postId].allComments = findAndInsertReply(
                updatedComments[postId].allComments
              );
            } else {
              // If top-level comment, add to the list
              updatedComments[postId].allComments.unshift(
                response.data.comment
              );
            }

            return updatedComments;
          });

          fetchPosts();
          setNewReply((prev) => ({
            ...prev,
            [parentCommentId || postId]: "", // Clear the input field for the specific comment or post
          }));
          setActiveReplyField(null); // Close the input field
          setActiveCommentField(null);
          setIsSending(false);
        })
        .catch((error) => {
          console.error("Error adding comment:", error);
          setIsSending(false);
        })
        .finally(() => {
          setIsSending(false);
        });
    };
    if (userRole === "admin") {
      handleAdminAction(action, postId); // Let admin choose fake user
    } else {
      action(userID); // Regular user comment
    }
  };
  const renderComments = (commentsList, postId, visibleCount) => {
    return commentsList.slice(0, visibleCount).map((comment) => {
      const isCurrentUserComment =
        comment.user_id === parseInt(localStorage.getItem("userID"), 10);
      const commentReplies = Array.isArray(comment.replies)
        ? comment.replies
        : [];

      return (
        <div key={comment.comment_id} className="comment-item">
          <img
            src={
              comment.avatar
                ? comment.avatar.startsWith("http")
                  ? comment.avatar
                  : `http://${comment.avatar}`
                : logo
            }
            alt={logo}
            className="comment-avatar"
            onError={(e) => {
              e.target.src = logo;
            }} // Set default image on error
          />

          <div className="comment-content">
            <div
              className="comment-username"
              style={{ marginTop: 3, cursor: "pointer" }}
              onClick={() => navigate(`/user-details/${comment.user_id}`)}
            >
              {comment.username}
            </div>
            {userRole === "admin" && (
              <div className="comment-status">Status: {comment.status}</div>
            )}
            <div className="comment-text">
              {typeof comment.content === "object"
                ? Object.values(comment.content)[0]
                : comment.content}
            </div>

            <div className="post-actions">
              <button className="action-btn">
                <FontAwesomeIcon
                  icon={faHeart}
                  className="action-icon"
                  style={{
                    color: likedComments[comment.comment_id] ? "red" : "gray",
                  }}
                  onClick={() => likeComment(postId, comment.comment_id)}
                />
                <FontAwesomeIcon
                  icon={faComment}
                  className="action-icon"
                  onClick={() =>
                    setActiveReplyField(
                      activeReplyField === comment.comment_id
                        ? null
                        : comment.comment_id
                    )
                  }
                />
              </button>

              {isCurrentUserComment && (
                <button
                  className="action-btn"
                  onClick={() => deleteComment(postId, comment.comment_id)}
                >
                  <FontAwesomeIcon
                    icon={faTrash}
                    className="action-icon"
                    style={{ color: "gray" }}
                  />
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
                      overflowY: "auto",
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
                <span className="action-count">
                  {comment.no_of_likes} Likes
                </span>
              </button>
              <div className="comment-timestamp">
                {comment.timestamp || "Just now"}
              </div>
            </div>

            {/* Render nested replies */}
            {commentReplies.length > 0 && (
              <div className="replies">
                {renderComments(commentReplies, postId, 5)}{" "}
                {/* Show first 5 replies initially */}
              </div>
            )}
          </div>
        </div>
      );
    });
  };

  // Like/unlike a comment
  const likeComment = (postId, commentId) => {
    const userID = localStorage.getItem("userID");
    const userRole = localStorage.getItem("userRole");

    if (!userID || !userRole) {
      navigate("/login"); // Redirect to login page if not authenticated
      return;
    }
    const action = (userId, postId, commentId) => {
      const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/comments/${commentId}/like/`;

      axios
        .post(
          url,
          {
            userID: userID,
            role: userRole,
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          // Toggle the liked status
          setLikedComments((prev) => ({
            ...prev,
            [commentId]: !prev[commentId],
          }));

          // Update UI dynamically with new like count
          setComments((prevComments) => {
            const updatedComments = { ...prevComments };
            updatedComments[postId].allComments = updatedComments[
              postId
            ].allComments.map((comment) => {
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
    handleAdminAction(action, postId, commentId);
  };

  // Load liked posts from localStorage on component mount
  useEffect(() => {
    fetchPosts();

    // Load liked posts from localStorage
    const storedLikedPosts =
      JSON.parse(localStorage.getItem("likedPosts")) || {};
    setLikedPosts(storedLikedPosts);

    setPosts((prevPosts) =>
      prevPosts.map((post) => ({
        ...post,
        isLiked: !!storedLikedPosts[post.id], // Check if post is liked
      }))
    );

    // Load user role and ID from localStorage
    const storedRole = localStorage.getItem("userRole");
    const storedID = localStorage.getItem("userID");
    if (storedRole) {
      setUserRole(storedRole);
      setUserID(storedID);
    }

    // window.scrollTo(0, 0);
  }, [page, selectedCommunity, fetchPosts, selectedFilter, postsCache]);

  const deleteComment = (postId, commentId) => {
    const userID = localStorage.getItem("userID");
    const userRole = localStorage.getItem("userRole");
    console.log("userID:", userID);
    if (!userID || !userRole) {
      navigate("/login");
      return;
    }

    const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/comments/delete/${commentId}/`; // DELETE request URL

    axios
      .delete(url, { data: { user_id: userID } }) // Send user_id in the request body
      .then((response) => {
        console.log("Comment deleted:", response.data);

        // Update comments state to remove the deleted comment
        setComments((prevComments) => {
          const updatedComments = { ...prevComments };
          updatedComments[postId].allComments = updatedComments[
            postId
          ].allComments.filter((comment) => comment.comment_id !== commentId);

          return updatedComments;
        });
      })
      .catch((error) => {
        console.error("Error deleting comment:", error);
      });
  };

  const [forceRender, setForceRender] = useState(false);
  // console.log("🛠️ Rendering CreatePostModal with props:", { isModalOpen, addPost, userRole, userID });

  useEffect(() => {
    // console.log("🔄 Feed.js re-rendering...");
  }, [forceRender]);

  console.log("🔍 Current Search Query:", searchGlobalQuery);

  const filteredPosts = posts.filter(
    (post) =>
      post.user.username.toLowerCase().includes(searchGlobalQuery) ||
      post.post_title.toLowerCase().includes(searchGlobalQuery) ||
      post.content.toLowerCase().includes(searchGlobalQuery) ||
      post.community.community_name.toLowerCase().includes(searchGlobalQuery)
  );
  return (
    <div className="feed-container">
      <Helmet>
        <title>EARN CORE COMMUNITY</title>
        <link rel="canonical" href="https://www.tacobell.com/" />
      </Helmet>
      {/* Sidebar to select community */}
      <Sidebar
        onCommunityClick={handleCommunityClick}
        onFeedClick={handleFeedClick}
        onCreatePostClick={() => setIsModalOpen(true)}
        addPost={addPost} // ✅ Pass addPost to Sidebar
      />
      {isModalOpen && (
        <CreatePostModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setForceRender((prev) => !prev); // Forces re-render
          }}
          addPost={addPost} // ✅ Pass the actual `addPost` function
          userRole={userRole}
          userID={userID}
        />
      )}
      <div className="feed-content">
        <div className="feed-header">
          <h1>Feed</h1>
          <div className="feed-dropdown" ref={dropdownRef}>
            <div className="latest" onClick={toggleDropdown}>
              {selectedFilter} <FontAwesomeIcon icon={faChevronDown} />
            </div>
            {isDropdownOpen && (
              <div className="feed-dropdown-menu">
                {[
                  "Latest",
                  "New Activity",
                  "Oldest",
                  "Popular",
                  "Likes",
                  "Alphabetical",
                ].map((filter) => (
                  <div
                    key={filter}
                    className={`feed-dropdown-item ${
                      selectedFilter === filter ? "active" : ""
                    }`}
                    onClick={() => handleFilterSelect(filter)}
                  >
                    {filter}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Banner */}
        <div className="banner">
          <h2>The Community for Entrepreneurs</h2>
        </div>
        {/* Notification Dropdown (Admin Only) */}
        {selectedCommunity && (
          <div className="community-tag-container">
            <div className="community-tag">
              Showing Posts from Community :{" "}
              <FontAwesomeIcon icon={faHashtag} style={{ marginRight: 4 }} />
              {selectedCommunity}
            </div>
          </div>
        )}

        {/* Feed Posts */}
        <div className="feed-posts">
          {filteredPosts.length > 0
            ? filteredPosts.map((post, index) => (
                <div
                  className="feed-post"
                  key={post.id}
                  ref={index === posts.length - 1 ? lastPostRef : null}
                >
                  <div className="post-container">
                    <div className="post-header">
                      <img
                        src={
                          post.userpic?.startsWith("http")
                            ? post.userpic
                            : `http://${post.user.userpic}`
                        }
                        alt="User avatar"
                        className="post-avatar"
                        onError={(e) => {
                          e.currentTarget.src = logo;
                        }}
                      />
                      <div>
                        <h3
                          className="post-user"
                          onClick={() =>
                            navigate(`/user-details/${post.user.user_id}`)
                          }
                          style={{ cursor: "pointer" }}
                        >
                          {highlightText(post.user.username, searchGlobalQuery)}
                        </h3>
                        <p className="post-time">
                          Posted in{" "}
                          {highlightText(
                            post.community.community_name,
                            searchGlobalQuery
                          )}{" "}
                          • {post.created_at || "Just now"}
                        </p>
                        {userRole === "admin" && (
                          <p className="post-status">Status: {post.status}</p>
                        )}
                      </div>
                      <button className="post-share">Share</button>
                    </div>
                  </div>
                  <p className="post-title">
                    {highlightText(post.post_title, searchGlobalQuery)}
                  </p>
                  <p className="post-content">
                    {highlightText(post.content, searchGlobalQuery)}
                  </p>
                  {post.image && (
                    <img src={post.image} alt={logo} className="post-image" />
                  )}
                  <div className="post-action-separator"></div>
                  <div className="post-actions">
                    <button className="action-btn">
                      <FontAwesomeIcon
                        icon={faHeart}
                        className={`action-icon ${
                          likedPosts[post.post_id] ? "liked" : ""
                        }`} // Conditional styling
                        onClick={() => likePost(post.post_id)} // Call likePost function on click
                      />
                      <FontAwesomeIcon
                        icon={faComment}
                        className="action-icon"
                        onClick={() => {
                          fetchComments(post.post_id);
                          setActiveCommentField(
                            post.post_id === activeCommentField
                              ? null
                              : post.post_id
                          );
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
                            overflowY: "auto",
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
                      <span
                        className="action-count"
                        onClick={() => fetchLikes(post.post_id)}
                      >
                        {post.no_of_likes} Likes
                      </span>
                      .{" "}
                      <span
                        className="action-count"
                        onClick={() => {
                          fetchComments(post.post_id);
                          setActiveCommentField(
                            post.post_id === activeCommentField
                              ? null
                              : post.post_id
                          );
                        }}
                      >
                        {post.no_of_comments} Comments
                      </span>
                    </button>
                  </div>
                  {/* Comments Section */}
                  {activePostId === post.post_id && (
                    <div className="post-comments">
                      {comments[post.post_id]?.allComments?.length > 0 ? (
                        <>
                          {renderComments(
                            comments[post.post_id].allComments,
                            post.post_id,
                            comments[post.post_id].visibleCount
                          )}

                          {/* Load More Button */}
                          {comments[post.post_id].allComments.length >
                            comments[post.post_id].visibleCount && (
                            <button
                              className="load-more-btn"
                              onClick={() => {
                                setComments((prev) => ({
                                  ...prev,
                                  [post.post_id]: {
                                    ...prev[post.post_id],
                                    visibleCount:
                                      prev[post.post_id].visibleCount + 5, // Load 5 more comments
                                  },
                                }));
                              }}
                            >
                              <FontAwesomeIcon
                                icon={faArrowUpRightFromSquare}
                                className="load-more-icon"
                              />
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
                                  src={
                                    like.user.userpic
                                      ? like.user.userpic.startsWith("http")
                                        ? like.user.userpic
                                        : `http://${like.user.userpic}`
                                      : logo
                                  }
                                  alt="User avatar"
                                  className="comment-avatar"
                                />
                                <div className="comment-content">
                                  <div
                                    className="comment-username"
                                    style={{ margin: 10, cursor: "pointer" }}
                                    onClick={() =>
                                      navigate(
                                        `/user-details/${like.user.user_id}`
                                      )
                                    }
                                  >
                                    {like.user.username}
                                  </div>
                                  {userRole === "admin" && (
                                    <div className="like-status">
                                      Status: {like.status}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}

                          {/* Load More Likes Button */}
                          {likes[post.post_id].allLikes.length >
                            likes[post.post_id].visibleLikesCount && (
                            <button
                              className="load-more-btn"
                              onClick={() =>
                                setlikes((prev) => ({
                                  ...prev,
                                  [post.post_id]: {
                                    ...prev[post.post_id],
                                    visibleLikesCount:
                                      prev[post.post_id].visibleLikesCount + 5,
                                  },
                                }))
                              }
                            >
                              <FontAwesomeIcon
                                icon={faArrowUpRightFromSquare}
                                className="load-more-icon"
                              />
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
            : !loading && <p>No Posts Found.</p>}
          {loading && hasMorePosts && (
            <div className="loading-spinner">
              <div className="spinner"></div>
            </div>
          )}
        </div>
      </div>
      {/* Fake User Selection Modal */}
      {showFakeUserModal && (
        <div className="modal-overlay">
          <div className="modal">
            {/* Modal Header */}
            <h2 className="modal-title">Select User</h2>

            {/* Search Field */}
            <div className="modal-search">
              <input
                type="text"
                placeholder="🔍 Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>

            {/* User List */}
            <div className="modal-body">
              {fakeUsers.length === 0 ? (
                <p className="no-users">No fake users found.</p>
              ) : (
                <ul className="fake-user-list">
                  {fakeUsers
                    .filter((user) =>
                      user.username
                        .toLowerCase()
                        .startsWith(searchQuery.toLowerCase())
                    )
                    .map((user) => (
                      <li
                        key={user.user_id}
                        className="fake-user-item"
                        onClick={() => handleFakeUserSelect(user)}
                      >
                        <img
                          src={
                            user.userpic
                              ? user.userpic.startsWith("http")
                                ? user.userpic
                                : `http://${user.userpic}`
                              : logo
                          }
                          alt={`${user.username}'s avatar`}
                          className="user-avatar"
                          onError={(e) => {
                            e.target.src = logo;
                          }}
                        />
                        <span className="user-name">{user.username}</span>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            {/* Close Button */}
            <button
              className="modal-close-btn"
              onClick={() => setShowFakeUserModal(false)}
            >
              ×
            </button>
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
    </div>
  );
};

export default Feed;
