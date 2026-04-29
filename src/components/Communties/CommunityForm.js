import React, { useState, useEffect } from 'react';
import './CommunityForm.css';

// Import React icons
import { FaLightbulb, FaRocket, FaBullhorn, FaCloud, FaDollarSign, FaGavel, FaSmile, FaHandshake, FaShoppingCart } from 'react-icons/fa';
import { GiShop, GiSpeedometer } from 'react-icons/gi';
import { IoMdBusiness } from 'react-icons/io';

// Map of icon names to React icons
const ICON_MAP = {
  lightbulb: FaLightbulb,
  rocket: FaRocket,
  bullhorn: FaBullhorn,
  cloud: FaCloud,
  smile: FaSmile,
  dollar: FaDollarSign,
  gavel: FaGavel,
  handshake: FaHandshake,
  cart: FaShoppingCart,
  shop: GiShop,
  speedometer: GiSpeedometer,
  business: IoMdBusiness,
};

const CommunityForm = ({ community, onSave, onCancel, isSaving }) => {
  const [formData, setFormData] = useState({
    label: community ? community.label : '',
    icon_name: community ? community.icon_name : '',
    icon_color: community ? community.icon_color : '',
    members_count: community ? community.members_count : '',
    id: community ? community.id : '',
  });

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData); // Pass form data to onSave function
  };
  useEffect(() => {
    console.log("Selected community inside form:", community);
  }, [community]);
  // Render icon preview for the selected icon
  const renderIconPreview = (iconName) => { 
    const IconComponent = ICON_MAP[iconName];
    return IconComponent ? <IconComponent size={20} /> : null;
  };

  return (
    <form onSubmit={handleSubmit} className="community-form">
      <div className="form-header">
        <h2>{community ? 'Edit Community' : 'Add Community'}</h2>
        <button className="close-button" type="button" onClick={onCancel}>×</button>
      </div>

      {/* Community Name Input */}
      <label>
        Community Name:
        <input
          type="text"
          name="label"
          value={formData.label}
          onChange={handleChange}
          required
        />
      </label>

      {/* Icon Selector */}
      <label>
        Icon Name:
        <select
          name="icon_name"
          value={formData.icon_name}
          onChange={handleChange}
          required
        >
          <option value="">Select an Icon</option>
          {Object.keys(ICON_MAP).map((iconName) => (
            <option key={iconName} value={iconName}>
              {renderIconPreview(iconName)} {iconName}
            </option>
          ))}
        </select>
      </label>

      {/* Icon Color Picker */}
      <label>
        Icon Color:
        <input
          type="color"
          name="icon_color"
          value={formData.icon_color}
          onChange={handleChange}
          required
        />
      </label>

      {/* Members Count Input */}
      <label>
        Members Count:
        <input
          type="text"
          name="members_count"
          value={formData.members_count}
          onChange={handleChange}
          required
        />
      </label>

      {/* Action Buttons */}
      <div className="form-actions">
        <button className="cancel-button" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="save-button" type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export default CommunityForm;
