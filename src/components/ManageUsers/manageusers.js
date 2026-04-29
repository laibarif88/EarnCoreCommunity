import React, { useState, useEffect } from "react";
import axios from "axios";
import "./manageusers.css";
import logo from '../../assets/default_pic.png';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage] = useState(50);
  const [statusFilter, setStatusFilter] = useState("");
  const [editUser, setEditUser] = useState(null);
  const [pageInput, setPageInput] = useState(currentPage);
  const [selectedImage, setSelectedImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handlePageChange = (e) => {
    setPageInput(e.target.value);
  };

  const goToPage = () => {
    let pageNumber = Number(pageInput);
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    } else {
      setPageInput(currentPage);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    axios
      .get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/users/`)
      .then((response) => {
        setUsers(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching users!", error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  useEffect(() => {
    setPageInput(currentPage);
  }, [currentPage]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  const filteredUsers = statusFilter
    ? users.filter((user) => user.status === statusFilter)
    : users;

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleEdit = (user) => {
    setEditUser(user);
    setSelectedImage(null);
    setRemoveImage(false);
    setPreviewImage(user.userpic);
  };

  const handleUpdate = async () => {
    if (!editUser) return;

    setIsLoading(true);

    const formData = new FormData();
    formData.append("username", editUser.username);
    formData.append("email", editUser.email);
    formData.append("phone_number", editUser.phone_number);

    if (selectedImage) {
      formData.append("userpic", selectedImage);
    }

    if (removeImage) {
      formData.append("delete_userpic", "true");
    }

    try {
      const response = await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/api/accounts/users/${editUser.user_id}/`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.user_id === editUser.user_id ? response.data : user
        )
      );

      setEditUser(null);
      setSelectedImage(null);
      setRemoveImage(false);
    } catch (error) {
      console.error("Error updating user!", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      setPreviewImage(URL.createObjectURL(file));
      setRemoveImage(false);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setPreviewImage(null);
    setRemoveImage(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditUser({ ...editUser, [name]: value });
  };

  return (
    <div className="container">
      <h1 className="title">Manage Users</h1>

      <div className="filter-container">
        <label htmlFor="statusFilter">Filter by Status: </label>
        <select
          id="statusFilter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All</option>
          <option value="real">Real</option>
          <option value="fake">Fake</option>
        </select>
      </div>

      {/* Table for Large Screens */}
      <div className="table-container">
        <table className="user-table">
          <thead>
            <tr>
              <th>User ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Full Name</th>
              <th>Phone Number</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentUsers.map((user) => (
              <tr key={user.user_id}>
                <td>{user.user_id}</td>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>{user.full_name}</td>
                <td>{user.phone_number}</td>
                <td>{user.role}</td>
                <td>{user.status}</td>
                <td>
                  <button className="edit-button" onClick={() => handleEdit(user)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Card Layout for Small Screens */}
      <div className="card-container">
        {currentUsers.map((user) => (
          <div key={user.user_id} className="user-card">
            <div className="user-info">
              <p><strong>User ID:</strong> {user.user_id}</p>
              <p><strong>Username:</strong> {user.username}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Full Name:</strong> {user.full_name}</p>
              <p><strong>Phone Number:</strong> {user.phone_number}</p>
              <p><strong>Role:</strong> {user.role}</p>
              <p><strong>Status:</strong> {user.status}</p>
            </div>
            <button className="edit-button" onClick={() => handleEdit(user)}>Edit</button>
          </div>
        ))}
      </div>

      <div className="pagination">
        <button
          className="pagination-button"
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          Prev
        </button>

        <span className="page-number">Page </span>
        <input
          type="number"
          min="1"
          max={totalPages}
          value={pageInput}
          onChange={handlePageChange}
          onBlur={goToPage}
          onKeyDown={(e) => e.key === "Enter" && goToPage()}
          className="page-input"
        />
        <span className="page-number"> of {totalPages}</span>

        <button
          className="pagination-button"
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
        >
          Nex
        </button>
      </div>

      {editUser && (
        <div className="edit-modal">
          <div className="edit-modal-content">
            <h3>User ID: {editUser.user_id}</h3>
            <img
              src={`http://${editUser.userpic}`}
              alt={logo}
              className="user-image"
              onError={(e) => { e.target.src = logo; }}
            />

            <div className="remove-image-container">
              {editUser.userpic && !removeImage && (
                <button onClick={handleRemoveImage} className="remove-image-button">
                  Remove Image
                </button>
              )}
            </div>
            <div className="form-group">
              <label>Profile Picture: </label>
              <input type="file" accept="image/*" onChange={handleImageChange} />
              <br />
            </div>

            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={editUser.username}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={editUser.email}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone_number">Phone Number</label>
              <input
                type="text"
                id="phone_number"
                name="phone_number"
                value={editUser.phone_number}
                onChange={handleInputChange}
              />
            </div>

            <div className="edit-modal-actions">
              <button
                className="save-button"
                onClick={handleUpdate}
                disabled={isLoading}
                style={{
                  backgroundColor: isLoading ? "#e65b00" : "#e65b00",
                  opacity: isLoading ? 0.7 : 1,
                  cursor: isLoading ? "not-allowed" : "pointer"
                }}
              >
                {isLoading ? "Saving..." : "Save"}
              </button>
              <button className="cancel-button" onClick={() => setEditUser(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;