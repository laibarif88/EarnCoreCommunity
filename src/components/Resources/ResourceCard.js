import React from 'react';
import './ResourceCard.css';

// Import React Icons for resources
import { FaThumbsUp, FaCogs, FaCheck, FaShieldAlt } from 'react-icons/fa';  // Add any icons you need
import { GiHighGrass } from 'react-icons/gi'; // Example extra icon
import { FaLightbulb, FaRocket, FaBullhorn, FaCloud, FaDollarSign, FaGavel, FaSmile, FaHandshake, FaShoppingCart } from 'react-icons/fa';
import { GiShop, GiSpeedometer } from 'react-icons/gi';
import { IoMdBusiness } from 'react-icons/io';

// Map database icon_name to React Icons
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

const ResourceCard = ({ resource, onEdit, onDelete }) => {
  const { label, icon_name,icon_color } = resource;  // Destructure the resource object
  const IconComponent = ICON_MAP[icon_name];  // Map the icon name to the corresponding React Icon component

  return (
    <div className="community-card">
      <div
        className="icon"
        style={{
          color: icon_color,
        }}
      >
        {IconComponent ? <IconComponent size={40} /> : <span>?</span>}
      </div>
      <h4>{label}</h4>
      <div className="actions">
        <button className="edit-button" onClick={onEdit}>
          Edit
        </button>
        <button className="delete-button" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default ResourceCard;
