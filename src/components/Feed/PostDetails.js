import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart, faComment, faArrowLeft, faPaperPlane, faTrash, faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import "./PostDetails.css";
import logo from '../../assets/default_pic.png';

function PostDetails() {
    const { postId } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [likedPosts, setLikedPosts] = useState({});
    const [likedComments, setLikedComments] = useState({});
    const [activeReplyField, setActiveReplyField] = useState(null);
    const [newReply, setNewReply] = useState({});
    const [isSending, setIsSending] = useState(false);
    const [userRole, setUserRole] = useState(localStorage.getItem('userRole'));
    const [userID, setUserID] = useState(localStorage.getItem('userID'));
    const [visibleComments, setVisibleComments] = useState(5);
    const [visibleLikes, setVisibleLikes] = useState(5);
    const [fakeUsers, setFakeUsers] = useState([]);
    const [showFakeUserModal, setShowFakeUserModal] = useState(false);
    const [pendingAction, setPendingAction] = useState(null);
    const [showLikes, setShowLikes] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [postLikes, setPostLikes] = useState([]);

    useEffect(() => {
        const fetchPostDetails = async () => {
            try {
                const { data: postData } = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/`);
                setPost(postData);

                const { data: commentsData } = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/comments/`);
                setComments(commentsData);
            } catch (error) {
                console.error('Error fetching post details or comments:', error);
            }
        };

        fetchPostDetails();
    }, [postId]);

    const handleBackClick = () => {
        navigate(-1);
    };

    const likePost = (postId) => {
        const userID = localStorage.getItem("userID");
        const userRole = localStorage.getItem("userRole");

        if (!userID || !userRole) {
            navigate("/login");
            return;
        }

        const action = (userId) => {
            const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/like/`;

            axios.post(url, { userID: userId, role: userRole })
                .then((response) => {
                    setLikedPosts((prev) => ({
                        ...prev,
                        [postId]: !prev[postId],
                    }));
                    setPost((prevPost) => ({
                        ...prevPost,
                        no_of_likes: response.data.no_of_likes,
                    }));
                })
                .catch((error) => {
                    console.error("Error liking/unliking post", error);
                });
        };

        if (userRole === 'admin') {
            fetchFakeUsers();
            setPendingAction({ action, postId });
            setShowFakeUserModal(true);
        } else {
            action(userID);
        }
    };

    const fetchPostLikes = (postId) => {
        axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/likes/`)
            .then((response) => {
                setPostLikes(response.data);
                setShowLikes(true);
                setShowComments(false);
                setVisibleLikes(5);
            })
            .catch((error) => {
                console.error("Error fetching likes:", error);
            });
    };

    const toggleComments = (postId) => {
        if (showComments) {
            setShowComments(false);
        } else {
            setShowComments(true);
            setShowLikes(false);
            if (comments.length === 0) {
                axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/comments/`)
                    .then((response) => {
                        setComments(response.data);
                    })
                    .catch((error) => {
                        console.error("Error fetching comments:", error);
                    });
            }
        }
    };

    const handleAddComment = (postId, parentCommentId = null) => {
        const userID = localStorage.getItem('userID');
        const userRole = localStorage.getItem('userRole');

        if (!userID || !userRole) {
            navigate('/login');
            return;
        }

        const commentText = parentCommentId ? newReply[parentCommentId] : newComment;

        const action = (userId) => {
            setIsSending(true);
            axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/comments/`, {
                post_id: postId,
                user_id: userId,
                content: commentText,
                parent_comment_id: parentCommentId
            })
                .then((response) => {
                    setComments(prevComments => [...prevComments, response.data.comment]);
                    setNewComment("");
                    setActiveReplyField(null);
                    setIsSending(false);
                })
                .catch((error) => {
                    console.error("Error adding comment:", error);
                    setIsSending(false);
                });
        };

        if (userRole === 'admin') {
            fetchFakeUsers();
            setPendingAction({ action, postId, parentCommentId });
            setShowFakeUserModal(true);
        } else {
            action(userID);
        }
    };

    const likeComment = (commentId) => {
        const userID = localStorage.getItem('userID');
        const userRole = localStorage.getItem('userRole');

        if (!userID || !userRole) {
            navigate('/login');
            return;
        }

        const action = (userId) => {
            const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/posts/${postId}/comments/${commentId}/like/`;

            axios.post(url, { userID: userId, role: userRole })
                .then((response) => {
                    setLikedComments((prev) => ({
                        ...prev,
                        [commentId]: !prev[commentId],
                    }));
                    setComments(prevComments => 
                        prevComments.map(comment => 
                            comment.comment_id === commentId 
                                ? { ...comment, no_of_likes: response.data.no_of_likes } 
                                : comment
                        )
                    );
                })
                .catch((error) => {
                    console.error("Error liking/unliking comment", error);
                });
        };

        if (userRole === 'admin') {
            fetchFakeUsers();
            setPendingAction({ action, commentId });
            setShowFakeUserModal(true);
        } else {
            action(userID);
        }
    };

    const deleteComment = (commentId) => {
        const userID = localStorage.getItem('userID');
        const userRole = localStorage.getItem('userRole');

        if (!userID || !userRole) {
            navigate('/login');
            return;
        }

        const url = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/comments/delete/${commentId}/`;

        axios.delete(url, { data: { user_id: userID } })
            .then(() => {
                setComments(prevComments => prevComments.filter(comment => comment.comment_id !== commentId));
            })
            .catch((error) => {
                console.error("Error deleting comment:", error);
            });
    };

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
            console.error("Error fetching fake users:", error);
            setFakeUsers([]);
        }
    };

    const handleFakeUserSelect = (user) => {
        setShowFakeUserModal(false);
        if (pendingAction) {
            const { action, postId, parentCommentId, commentId } = pendingAction;
            action(user.user_id, postId, parentCommentId, commentId);
            setPendingAction(null);
        }
    };

    const loadMoreComments = () => {
        setVisibleComments(prev => prev + 5);
    };

    const loadMoreLikes = () => {
        setVisibleLikes(prev => prev + 5);
    };

    if (!post) return <div className="loading-spinner"><div className="spinner"></div></div>;

    return (
        <div className="feed-container">
            <div className="feed-content">
                <div className="back-button-container">
                    <button onClick={handleBackClick} className="back-button">
                        <FontAwesomeIcon icon={faArrowLeft} style={{ paddingRight: 10 }} /> Back
                    </button>
                </div>

                <div className="feed-post">
                    <div className="post-container">
                        <div className="post-header">
                            <img
                                src={post.user.userpic?.startsWith("http")
                                    ? post.user.userpic
                                    : `http://${post.user.userpic}`}
                                alt="User avatar"
                                className="post-avatar"
                                onError={(e) => { e.currentTarget.src = logo }}
                            />
                            <div>
                                <h3 className="post-user">{post.user.username}</h3>
                                <p className="post-time">
                                    Posted in {post.community?.community_name} • {post.created_at || "Just now"}
                                </p>
                                {userRole === 'admin' && <p className="post-status">Status: {post.status}</p>}
                            </div>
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
                                onClick={() => toggleComments(post.post_id)}
                            />
                        </button>
                        <button className="action-btn">
                            <span 
                                className="action-count" 
                                onClick={() => fetchPostLikes(post.post_id)}
                            >
                                {post.no_of_likes} Likes
                            </span>
                            . <span 
                                className="action-count" 
                                onClick={() => toggleComments(post.post_id)}
                            >
                                {post.no_of_comments} Comments
                            </span>
                        </button>
                    </div>

                    {showComments && (
                        <>
                            <div className="comment-field">
                                <textarea
                                    placeholder="Write a comment..."
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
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

                            {comments.length > 0 && (
                                <div className="post-comments">
                                    {comments.slice(0, visibleComments).map(comment => (
                                        <div key={comment.comment_id} className="comment-item">
                                            <img
                                                src={comment.avatar ? (comment.avatar.startsWith("http") ? comment.avatar : `http://${comment.avatar}`) : logo}
                                                alt={logo}
                                                className="comment-avatar"
                                                onError={(e) => { e.target.src = logo; }}
                                            />

                                            <div className="comment-content">
                                                <div className="comment-username" style={{ marginTop: 3 }}>{comment.username}</div>
                                                {userRole === 'admin' && <div className="comment-status">Status: {comment.status}</div>}
                                                <div className="comment-text">{typeof comment.content === "object" ? Object.values(comment.content)[0] : comment.content}</div>

                                                <div className="post-actions">
                                                    <button className="action-btn">
                                                        <FontAwesomeIcon
                                                            icon={faHeart}
                                                            className="action-icon"
                                                            style={{ color: likedComments[comment.comment_id] ? "red" : "gray" }}
                                                            onClick={() => likeComment(comment.comment_id)}
                                                        />
                                                        <FontAwesomeIcon
                                                            icon={faComment}
                                                            className="action-icon"
                                                            onClick={() => setActiveReplyField(activeReplyField === comment.comment_id ? null : comment.comment_id)}
                                                        />
                                                    </button>

                                                    {comment.user_id === parseInt(userID, 10) && (
                                                        <button className="action-btn" onClick={() => deleteComment(comment.comment_id)}>
                                                            <FontAwesomeIcon icon={faTrash} className="action-icon" style={{ color: "gray" }} />
                                                        </button>
                                                    )}

                                                    {activeReplyField === comment.comment_id && (
                                                        <div className="comment-field">
                                                            <textarea
                                                                placeholder="Add a comment..."
                                                                value={newReply[comment.comment_id] || ""}
                                                                onChange={(e) => setNewReply(prev => ({ ...prev, [comment.comment_id]: e.target.value }))}
                                                                className="comment-input"
                                                                rows={1}
                                                                style={{
                                                                    maxHeight: "100px",
                                                                    overflowY: "auto"
                                                                }}
                                                            />
                                                            <button
                                                                onClick={() => handleAddComment(post.post_id, comment.comment_id)}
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

                                                {comment.replies && comment.replies.length > 0 && (
                                                    <div className="replies">
                                                        {comment.replies.map(reply => (
                                                            <div key={reply.comment_id} className="comment-item">
                                                                <img
                                                                    src={reply.avatar ? (reply.avatar.startsWith("http") ? reply.avatar : `http://${reply.avatar}`) : logo}
                                                                    alt={logo}
                                                                    className="comment-avatar"
                                                                    onError={(e) => { e.target.src = logo; }}
                                                                />
                                                                <div className="comment-content">
                                                                    <div className="comment-username">{reply.username}</div>
                                                                    <div className="comment-text">{reply.content}</div>
                                                                    <div className="post-actions">
                                                                        <button className="action-btn">
                                                                            <FontAwesomeIcon
                                                                                icon={faHeart}
                                                                                className="action-icon"
                                                                                style={{ color: likedComments[reply.comment_id] ? "red" : "gray" }}
                                                                                onClick={() => likeComment(reply.comment_id)}
                                                                            />
                                                                        </button>
                                                                        {reply.user_id === parseInt(userID, 10) && (
                                                                            <button className="action-btn" onClick={() => deleteComment(reply.comment_id)}>
                                                                                <FontAwesomeIcon icon={faTrash} className="action-icon" style={{ color: "gray" }} />
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}

                                    {comments.length > visibleComments && (
                                        <button
                                            className="load-more-btn"
                                            onClick={loadMoreComments}
                                        >
                                            <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="load-more-icon" />
                                            Load More Comments
                                        </button>
                                    )}
                                </div>
                            )}
                        </>
                    )}

                    {showLikes && postLikes.length > 0 && (
                        <div className="post-comments">
                            {postLikes.slice(0, visibleLikes).map(like => (
                                <div key={like.like_id} className="comment-item">
                                    <img
                                        src={like.user.userpic ? (like.user.userpic.startsWith("http") ? like.user.userpic : `http://${like.user.userpic}`) : logo}
                                        alt="User avatar"
                                        className="comment-avatar"
                                    />
                                    <div className="comment-content">
                                        <div className="comment-username" style={{ margin: 10 }}>{like.user.username}</div>
                                        {userRole === 'admin' && <div className="like-status">Status: {like.status}</div>}
                                    </div>
                                </div>
                            ))}

                            {postLikes.length > visibleLikes && (
                                <button
                                    className="load-more-btn"
                                    onClick={loadMoreLikes}
                                >
                                    <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="load-more-icon" />
                                    Load More Likes
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {showFakeUserModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h2 className="modal-title">Select User</h2>
                        <div className="modal-body">
                            {fakeUsers.length === 0 ? (
                                <p className="no-users">No fake users found.</p>
                            ) : (
                                <ul className="fake-user-list">
                                    {fakeUsers.map((user) => (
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
        </div>
    );
}

export default PostDetails;