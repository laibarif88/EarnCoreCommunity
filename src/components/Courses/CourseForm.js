import React, { useState } from 'react';
import {
  FaChartLine, FaPen, FaBriefcase, FaUsers, FaBookOpen, FaComments,
  FaNetworkWired, FaDollarSign, FaRobot, FaCoins, FaCode,
} from 'react-icons/fa';
import { GiCutDiamond } from 'react-icons/gi';

const ICON_MAP = {
  chart: FaChartLine,
  pen: FaPen,
  briefcase: FaBriefcase,
  diamond: GiCutDiamond,
  users: FaUsers,
  book: FaBookOpen,
  comments: FaComments,
  network: FaNetworkWired,
  dollar: FaDollarSign,
  robot: FaRobot,
  coins: FaCoins,
  code: FaCode,
};

const CourseForm = ({ course, onSave, onCancel, isSaving }) => {
  const [formData, setFormData] = useState({
    label: course ? course.label : '',
    icon_name: course ? course.icon_name : '',
    icon_color: course ? course.icon_color : '#000000',
    id: course ? course.id : '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="community-form">
      <div className="form-header">
        <h2>{course ? 'Edit Course' : 'Add Course'}</h2>
        <button type="button" className="close-button" onClick={onCancel}>×</button>
      </div>

      <label>
        Course Name:
        <input
          type="text"
          name="label"
          value={formData.label}
          onChange={handleChange}
          required
        />
      </label>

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

      <label>
        Icon Color:
        <input
          type="color"
          name="icon_color"
          value={formData.icon_color}
          onChange={handleChange}
        />
      </label>

      <div className="form-actions">
        <button type="button" className="cancel-button" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="save-button" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export default CourseForm;
