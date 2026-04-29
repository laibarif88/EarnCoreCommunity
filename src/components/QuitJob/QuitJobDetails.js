import React, { useState, useEffect } from 'react';
import '../HiringGame/HiringGameDetails.css'; // External CSS file for styling

const QuitJobDetails = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(""); // To hold the URL of the selected video
  const [dropdownOpen, setDropdownOpen] = useState({ step1: false, step2: false }); // Manage dropdown visibility for steps

  const step1Videos = [
    {
      title: "(13:02) - How To Quit Your Job",
      url: "https://www.youtube.com/embed/1MJjYfPsJCg",
    },
  ];

  const toggleDropdown = (step) => {
    setDropdownOpen((prevState) => ({
      step1: false,
      step2: false,
      step3: false,
      [step]: !prevState[step], // Only toggle the clicked step
    }));
  };

  const handleVideoClick = (videoUrl) => {
    setSelectedVideo(videoUrl); // Set the selected video URL
    setShowVideo(true); // Open the modal
  };

  const closeModal = () => {
    setShowVideo(false); // Close the modal
    setSelectedVideo(""); // Clear the selected video URL
  };

  return (
    <div className="hiring-game-details-container">
      <div className="hiring-game-details-header">
        <h1>How to Quit Your Job</h1>
        <h5>Even When You Don't Have One Lined Up</h5>
      </div>

      <div className="steps-container">
        
        {/* Step 1 with Dropdown */}
        <div
          className={`step ${dropdownOpen.step1 ? "active-step" : ""}`}
          onClick={() => toggleDropdown("step1")}
        >
          <h2>How To Quit Your Job</h2>
          <p>Click here for the course.</p>
        </div>

        {/* Dropdown for Step 1 */}
        {dropdownOpen.step1 && (
          <div className="dropdown">
            {step1Videos.map((video, index) => (
              <div
                key={index}
                className="dropdown-item"
                onClick={() => handleVideoClick(video.url)}
              >
                {video.title}
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Modal for Video */}
      {showVideo && (
        <div className="video-modal-overlay">
          <div className="video-modal-content">
            <button className="video-close-modal" onClick={closeModal}>X</button>
            <iframe
              width="100%"
              max-width="1000px"
              height="400"
              src={selectedVideo}
              frameBorder="0"
              allow="autoplay; encrypted-media"
              allowFullScreen
              title="Selected Video"
            ></iframe>
          </div>
        </div>
      )}

    </div >
  );
};

export default QuitJobDetails;
