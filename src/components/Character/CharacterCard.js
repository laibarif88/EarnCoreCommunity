// src/CharacterCard.js
import React from 'react';
import './CharacterCard.css';

const CharacterCard = ({ icon, title, members }) => {
  return (
    <div className="character-card">
      <div className="icon">{icon}</div>
      <h4>{title}</h4>
      <p>{members} members</p>
    </div>
  );
};

export default CharacterCard;
