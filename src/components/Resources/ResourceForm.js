import React, { useState, useEffect } from 'react';
import { FaThumbsUp, FaCogs, FaCheck, FaShieldAlt } from 'react-icons/fa';  // Add any icons you need
import { GiHighGrass } from 'react-icons/gi'; // Example extra icon
import { FaLightbulb, FaRocket, FaBullhorn, FaCloud, FaDollarSign, FaGavel, FaSmile, FaHandshake, FaShoppingCart } from 'react-icons/fa';
import { GiShop, GiSpeedometer } from 'react-icons/gi';
import { IoMdBusiness } from 'react-icons/io';

const ICON_MAP = {
  smile: FaSmile,
  thumbsUp: FaThumbsUp,
  gear: FaCogs,
  check: FaCheck,
  support: FaShieldAlt,
  grass: GiHighGrass, 
  lightbulb: FaLightbulb,
  rocket: FaRocket,
  bullhorn: FaBullhorn,
  cloud: FaCloud,
  dollar: FaDollarSign,
  gavel: FaGavel,
  handshake: FaHandshake,
  cart: FaShoppingCart,
  shop: GiShop,
  speedometer: GiSpeedometer,
  business: IoMdBusiness,
};
const ResourceForm = ({ resource, onSave, onCancel, isSaving }) => {
    const [formData, setFormData] = useState({
      label: resource ? resource.label : '',
      icon_name: resource ? resource.icon_name : '',
      icon_color: resource ? resource.icon_color : '',
      id: resource ? resource.id : '',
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
  
    // Render icon preview for the selected icon
    const renderIconPreview = (iconName) => {
      const IconComponent = ICON_MAP[iconName];
      return IconComponent ? <IconComponent size={20} /> : null;
    };
  
    return (
      <form onSubmit={handleSubmit} className="community-form">
        <div className="form-header">
          <h2>{resource ? 'Edit Resource' : 'Add Resource'}</h2>
          <button className="close-button" type="button" onClick={onCancel}>×</button>
        </div>
  
        {/* Resource Name Input */}
        <label>
          Resource Name:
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
                {iconName}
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
  
  export default ResourceForm;