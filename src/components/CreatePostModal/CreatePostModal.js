import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/default_pic.png';
import './CreatePostModal.css';

const CreatePostModal = ({ isOpen, onClose, addPost, userRole, userID }) => {
  // In CreatePostModal.js, add this at the beginning of the component
  console.log("CreatePostModal props:", { isOpen, onClose, addPost, userRole, userID });
  if (typeof addPost !== "function") {
    console.error("🚨 ERROR: addPost is NOT a function!", addPost);
  }
  const navigate = useNavigate();
  const [communities, setCommunities] = useState([]);
  const [selectedCommunity, setSelectedCommunity] = useState('');
  const [postTitle, setPostTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('real'); // Default status for users
  const [fakeUsers, setFakeUsers] = useState([]); // For admin functionality
  const [showFakeUserModal, setShowFakeUserModal] = useState(false); // For admin functionality
  const [selectedFakeUser, setSelectedFakeUser] = useState(null); // For admin functionality
  const [searchQuery, setSearchQuery] = useState("");
  // Fetch communities from the backend
  useEffect(() => {
    if (isOpen) {
      axios
        .get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/communities/`)
        .then((response) => {
          console.log("Fetched Communities:", response.data); // Debugging
          setCommunities(response.data);
        })
        .catch((error) => {
          console.error('Error fetching communities:', error);
        });
    }
  }, [isOpen]);

  // Set status based on user role
  useEffect(() => {
    if (userRole === 'admin') {
      setStatus('fake');
    } else {
      setStatus('real');
    }
  }, [userRole]);

  // Fetch fake users for admin
  const fetchFakeUsers = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/fake-users/`, {
        params: {
          user_id: userID,
          role: userRole,
        },
      });
      setFakeUsers(response.data);
    } catch (error) {
      console.error('Error fetching fake users:', error);
    }
  };

  // Handle fake user selection
  const handleFakeUserSelect = (user) => {
    setSelectedFakeUser(user);
    setShowFakeUserModal(false);
    handleSubmit(user.user_id); // Submit the post with the selected fake user
  };
  const [loading, setLoading] = useState(false);

  // Handle form submission
  const handleSubmit = (fakeUserId = userID) => {
    setLoading(true);
    const postData = {
      user: fakeUserId, 
      community: selectedCommunity, 
      post_title: postTitle, 
      content: content,
      status: status, 
    };

    console.log("Submitting post data:", postData);

    axios
      .post(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/create/`, postData)
      .then((response) => {
        console.log('Post created successfully:', response.data);
        const newPost = response.data;

        // Check if addPost is a function before calling it
        if (typeof addPost === 'function') {
          // Add this debug statement to confirm we're calling addPost
          console.log("About to call addPost with:", newPost);

          // We need to ensure the post has all properties needed by Feed component
          const enrichedPost = {
            ...newPost,
            post_id: newPost.id || newPost.post_id, // Ensure post_id is available
            user: {
              ...(newPost.user || {}),
              username: newPost.username || (newPost.user && newPost.user.username) || "Unknown User"
            },
            community: {
              ...(newPost.community || {}),
              community_name: getCommunityNameById(selectedCommunity)
            },
            no_of_likes: 0,
            no_of_comments: 0,
            created_at: "Just now"
          };

          console.log("Calling addPost with enriched post:", enrichedPost);
          addPost(enrichedPost);
          navigate('/');
        } else {
          console.warn("addPost is not a function:", addPost);
        }

        // Reset form fields and close modal
        setSelectedCommunity('');
        setPostTitle('');
        setContent('');
        setLoading(false); 
        onClose(); // Close the modal
      })
      .catch((error) => {
        console.error('Error creating post:', error);
        setLoading(false);
      });
  };

  // Helper function to get community name from ID
  const getCommunityNameById = (communityId) => {
    const community = communities.find(c => c.id === communityId);
    return community ? community.label : "General";
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Create Post</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (userRole === 'admin') {
              fetchFakeUsers();
              setShowFakeUserModal(true);
            } else {
              handleSubmit();
            }
          }}
        >
          <div className="form-group">
            <label>Community</label>
            <select
              value={selectedCommunity}
              onChange={(e) => setSelectedCommunity(e.target.value)}
              required
            >
              <option value="">Select a community</option>
              {communities.map((community) => (
                <option key={community.id} value={community.id}>
                  {community.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Post Title</label>
            <input
              type="text"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>
          <div className="form-actions">
            <button type="button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={loading}>{loading ? "Creating..." : "Create"}</button>
          </div>
        </form>
      </div>

      {/* Fake User Modal for Admin */}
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
                    .filter(user => user.username.toLowerCase().startsWith(searchQuery.toLowerCase()))
                    .map((user) => (
                      <li key={user.user_id} className="fake-user-item" onClick={() => handleFakeUserSelect(user)}>
                        <img
                          // src={user.userpic?.startsWith("http") ? user.userpic : logo}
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

            {/* Close Button */}
            <button className="modal-close-btn" onClick={() => setShowFakeUserModal(false)}>×</button>

          </div>
        </div>
      )}
    </div>
  );
};

export default CreatePostModal;