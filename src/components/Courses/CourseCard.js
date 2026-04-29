import React from 'react';
import './CourseCard.css';
import { FaEdit, FaTrash, FaUpload, FaEyeSlash } from 'react-icons/fa';

// Import other icons as needed
import { FaThumbsUp, FaCogs, FaCoins, FaCode, FaRobot, FaNetworkWired, 
         FaComments, FaBookOpen, FaUserTie, FaCheck, FaShieldAlt, 
         FaChalkboardTeacher, FaGraduationCap, FaExchangeAlt, FaHeart } from 'react-icons/fa';
import { GiHighGrass, GiCutDiamond, GiGamepad } from 'react-icons/gi';
import { FaLightbulb, FaUsers, FaRocket, FaPen, FaBriefcase, 
         FaBullhorn, FaChartLine, FaCloud, FaDollarSign, FaGavel, 
         FaSmile, FaHandshake, FaShoppingCart } from 'react-icons/fa';
import { GiShop, GiSpeedometer } from 'react-icons/gi';
import { IoMdBusiness } from 'react-icons/io';

const ICON_MAP = {
  gamepad: GiGamepad,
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
  chalkboard: FaChalkboardTeacher,
  userTie: FaUserTie,
  heart: FaHeart,
  exchange: FaExchangeAlt,
  graduationCap: FaGraduationCap,
  chart: FaChartLine,
  pen: FaPen,
  briefcase: FaBriefcase,
  diamond: GiCutDiamond,
  users: FaUsers,
  book: FaBookOpen,
  comments: FaComments,
  network: FaNetworkWired,
  robot: FaRobot,
  coins: FaCoins,
  code: FaCode,
};

const CourseCard = ({ course, onEdit, onDelete }) => {
  const { label, icon_name, icon_color, status } = course;
  const IconComponent = ICON_MAP[icon_name];
  const isPublished = status === 'active';

  const handleToggleStatus = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/courses/${course.id}/toggle-status/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        window.location.reload();
      }
    } catch (error) {
      console.error('Error toggling course status:', error);
    }
  };

  return (
    <div className="course-card">
      <div className="icon" style={{ color: icon_color }}>
        {IconComponent ? <IconComponent size={40} /> : <span>?</span>}
      </div>
      
      <h4>{label}</h4>
      
      <div className="course-status">
        Status: <span className={`status-badge status-${status}`}>
          {isPublished ? 'Published' : 'Draft'}
        </span>
      </div>
      
      <div className="button-group">
      <div className="button-row">
        <button className="edit-button" onClick={onEdit}>
          <FaEdit /> Edit
        </button>
        <button className="delete-button" onClick={onDelete}>
        <FaTrash className="fa-trash"  /> Delete
        </button>
      </div>
      <button 
        className={isPublished ? 'unpublish-button' : 'publish-button'} 
        onClick={handleToggleStatus}
      >
        {isPublished ? <FaEyeSlash /> : <FaUpload />}
        {isPublished ? 'Unpublish' : 'Publish'}
      </button>
    </div>
    </div>
  );
};

export default CourseCard;