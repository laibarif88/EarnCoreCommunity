import React from 'react';
import './CommunityCard.css';

// Import icons
import { FaLightbulb, FaRocket, FaBullhorn, FaCloud, FaDollarSign, FaGavel, FaSmile, FaHandshake, FaShoppingCart } from 'react-icons/fa';
import { GiShop, GiSpeedometer } from 'react-icons/gi';
import { IoMdBusiness } from 'react-icons/io';

// Map database icon_name to React Icons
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

const CommunityCard = ({ community, onEdit, onDelete }) => {
  const { label, icon_name, icon_color, members_count } = community;
  const IconComponent = ICON_MAP[icon_name];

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
      <p className="members">{members_count}</p>
      <div className="community-actions">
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

export default CommunityCard;
