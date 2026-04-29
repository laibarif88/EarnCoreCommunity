import React, { useState, useEffect } from 'react';
import CommunityCard from './CommunityCard';
import CommunityForm from './CommunityForm'; // Form for adding/editing
import './CommunityPage.css';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/communities/`;

const CommunityPage = () => {
  const [communities, setCommunities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [isSaving, setIsSaving] = useState(false); // To show loading spinner during save

  // Fetch communities from the backend
  const fetchCommunities = async () => {
    setIsLoading(true); // Set loading state
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      console.log("Fetched Communities:", data);
      setCommunities(data);
    } catch (error) {
      console.error('Error fetching communities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities(); // Initial fetch on component mount
  }, []); // Empty array ensures this runs only once
  const handleEdit = (community) => {
    console.log("Editing community:", community);
    setSelectedCommunity(community); // Set the selected community for editing
    setShowForm(true); // Show the form modal
  };
  
  // Function to handle adding or updating a community
  const handleSaveCommunity = async (community) => {
    setIsSaving(true);
  
    // Log to verify the community object
    console.log('Community object inside handleSaveCommunity:', community);
  
    // Check if the community object is valid and has an id before proceeding
    if (!community || !community.id) {
      console.error('Invalid community data or missing id:', community);
      setIsSaving(false);
      return;  // Stop execution if no community id
    }
  
    try {
      console.log('community.id:', community.id);  // Debugging: Check if the id exists
      const method = community.id ? 'PUT' : 'POST'; // Decide if it's a create or update
      const endpoint = community.id ? `${API_URL}${community.id}/` : API_URL; // Endpoint URL based on whether it's a new or existing community
  
      console.log('Method:', method);  // Check the method
      console.log('Endpoint:', endpoint);  // Check the endpoint
      console.log('Community Data:', community); // Log the community data
  
      // Prepare the data to be sent
      const communityData = {
        label: community.label,
        icon_name: community.icon_name,  // Send the icon name
        icon_color: community.icon_color,  // Send the icon color
        members_count: community.members_count,
      };
  
      console.log("Sending community data:", communityData);
  
      // Send the request
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(communityData),
      });
  
      // Check if the response is successful
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error saving community:', errorData);
        throw new Error('Failed to save community');
      }
  
      // Get the saved community data
      const savedCommunity = await response.json();
  
      // Update the community list based on whether it's a new or existing community
      if (method === 'POST') {
        setCommunities((prevCommunities) => [...prevCommunities, savedCommunity]);
      } else {
        setCommunities((prevCommunities) =>
          prevCommunities.map((c) => (c.id === savedCommunity.id ? savedCommunity : c))
        );
      }
  
      // Close the form and reset selected community
      setShowForm(false);
      setSelectedCommunity(null);
  
      // Fetch updated list of communities
      fetchCommunities();
  
    } catch (error) {
      console.error('Error saving community:', error);
    } finally {
      setIsSaving(false);
    }
  };
  
  
  // Function to delete a community
  const handleDeleteCommunity = async (id) => {
    try {
      await fetch(`${API_URL}${id}/`, { method: 'DELETE' });

      // Remove the deleted community from state
      setCommunities((prevCommunities) =>
        prevCommunities.filter((community) => community.id !== id)
      );

      // Fetch updated communities again after deletion
      fetchCommunities();
    } catch (error) {
      console.error('Error deleting community:', error);
    }
  };

  return (
    <div className="community-page">
      <h1>COMMUNITIES</h1>

      {/* Add Community Button */}
      <button className="add-button" onClick={() => setShowForm(true)}>
        Add Community
      </button>

      {/* Modal for Community Form */}
      {showForm && (
        <div className="form-modal">
          <CommunityForm
            community={selectedCommunity} // This is where we pass selectedCommunity as a prop
            onSave={handleSaveCommunity}
            onCancel={() => {
              setShowForm(false);
              setSelectedCommunity(null);
            }}
            isSaving={isSaving} // Pass isSaving to disable the form during submission
          />
        </div>
      )}

      {/* Loading Indicator */}
      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <div className="community-grid">
          {communities.map((community) => (
            <CommunityCard
              key={community.id}
              community={community}
              onEdit={() => handleEdit(community)}
              onDelete={() => handleDeleteCommunity(community.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommunityPage;
