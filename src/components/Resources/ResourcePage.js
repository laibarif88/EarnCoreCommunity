import React, { useState, useEffect } from 'react';
import ResourceCard from './ResourceCard';
import ResourceForm from './ResourceForm';  // Form for adding/editing resources
import './ResourcePage.css';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api/accounts/resources/`;

const ResourcePage = () => {
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch resources from the backend
  const fetchResources = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      // Log the data to inspect its structure
      console.log('Fetched resources:', data);

      // Ensure the response is an array, or handle it accordingly
      if (Array.isArray(data)) {
        setResources(data); // If data is an array
      } else if (data.data && Array.isArray(data.data)) {
        setResources(data.data); // If resources are wrapped in a "data" field
      } else {
        console.error('Invalid resources data format:', data);
        setResources([]); // Default to empty array if data format is incorrect
      }
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  // Handle edit
  const handleEdit = (resource) => {
    setSelectedResource(resource);
    setShowForm(true);
  };

  // Handle save (add or update resource)
  const handleSaveResource = async (resource) => {
    setIsSaving(true);
    try {
      const method = resource.id ? 'PUT' : 'POST';
      const endpoint = resource.id ? `${API_URL}${resource.id}/` : API_URL;

      const resourceData = {
        label: resource.label,
        icon_name: resource.icon_name,
        icon_color: resource.icon_color,
      };

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(resourceData),
      });

      if (!response.ok) {
        throw new Error('Failed to save resource');
      }

      const savedResource = await response.json();

      if (method === 'POST') {
        setResources((prevResources) => [...prevResources, savedResource]);
      } else {
        setResources((prevResources) =>
          prevResources.map((r) => (r.id === savedResource.id ? savedResource : r))
        );
      }

      setShowForm(false);
      setSelectedResource(null);
      fetchResources(); // Refresh the resources list after save
    } catch (error) {
      console.error('Error saving resource:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle delete
  const handleDeleteResource = async (id) => {
    try {
      await fetch(`${API_URL}${id}/`, { method: 'DELETE' });
      setResources((prevResources) =>
        prevResources.filter((resource) => resource.id !== id)
      );
      fetchResources();
    } catch (error) {
      console.error('Error deleting resource:', error);
    }
  };

  return (
    <div className="resource-page">
      <h1>RESOURCES</h1>

      <button className="add-button" onClick={() => setShowForm(true)}>
        Add Resource
      </button>

      {showForm && (
        <div className="form-modal">
          <ResourceForm
            resource={selectedResource}
            onSave={handleSaveResource}
            onCancel={() => {
              setShowForm(false);
              setSelectedResource(null);
            }}
            isSaving={isSaving}
          />
        </div>
      )}

      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <div className="resource-grid">
          {Array.isArray(resources) && resources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              onEdit={() => handleEdit(resource)}
              onDelete={() => handleDeleteResource(resource.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ResourcePage;
