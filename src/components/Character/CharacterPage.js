// src/CharactersPage.js
import React from 'react';
import CharacterCard from './CharacterCard';
import { FaUsers, FaComments,FaRobot, FaHeart, FaSync, FaGraduationCap } from 'react-icons/fa';
import './CharacterPage.css';

const CharactersPage = () => {
  // Array of character types with icon, title, and member count
  const characters = [
    { icon: <FaRobot color="#4caf50" />, title: 'AI Assistants', members: '3,671' },
    { icon: <FaComments color="#2196f3" />, title: 'AI Coaches', members: '3,671' },
    { icon: <FaUsers color="#9c27b0" />, title: 'AI Experts', members: '3,670' },
    { icon: <FaUsers color="#9c27b0" />, title: 'AI Friends', members: '3,671' },
    { icon: <FaHeart color="#f44336" />, title: 'AI Therapists', members: '3,671' },
    { icon: <FaSync color="#ff9800" />, title: 'AI Converters', members: '3,670' },
    { icon: <FaGraduationCap color="#3f51b5" />, title: 'AI Tutors', members: '3,671' },
  ];

  return (
    <div className="characters-page">
      <main className="characters-content">
        <h1>COURSES</h1>
        <div className="character-grid">
          {characters.map((character, index) => (
            <CharacterCard
              key={index}
              icon={character.icon}
              title={character.title}
              members={character.members}
            />
          ))}
        </div>
      </main>
    </div>
  );
};

export default CharactersPage;
