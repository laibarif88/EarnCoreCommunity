import React, { useState, useEffect } from 'react';
import '../HiringGame/HiringGameDetails.css'; // External CSS file for styling

const LeadLordDetails = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(""); // To hold the URL of the selected video
  const [dropdownOpen, setDropdownOpen] = useState({ step1: false, step2: false }); // Manage dropdown visibility for steps

  const introVideo = "https://www.youtube.com/embed/JHQjnEjd9O4";
  const outroVideo = "https://www.youtube.com/embed/vLpgcCICZBw";

  const step1Videos = [
    {
      title: "Part 1 (10:20) - The $1.2 Million Hook I Never Planned to Share…Until Now",
      url: "https://www.youtube.com/embed/XV9bjRF_2Jw",
    },
    {
      title: "Part 2 (09:35)  - You Are Being Hoe’d Out - How Your Information Is Sold",
      url: "https://www.youtube.com/embed/8KXqz9LZo6I",
    },
  ];

  const step2Videos = [
    {
      title: "Part 1 (09:59) - (WARNING) Avoid This Sh*tty Hook - Use These Instead (Visual Hooks Explained)",
      url: "https://www.youtube.com/embed/aa98Z9Ym16s",
    },
    {
      title: "Part 2 (13:42) - This is Illegal - But Here’s How To Get Away With It Anyways (Interactive Hooks Explained)",
      url: "https://www.youtube.com/embed/zRwCBYYywiU",
    },
    {
      title: "Part 3 (09:54)- Hooks So Slick, They Could Be Used as Lube (Digital Hooks Explained)",
      url: "https://www.youtube.com/embed/zm_4_saCe4g",
    },
  ];

  const step3Videos = [
    {
      title: "Part 1 (11:58) - How To Make Hooks In Less Than 10 Minutes ",
      url: "https://www.youtube.com/embed/LqsAvnHuDYU",
    },
    {
      title: "Part 2 (13:35) - How To Make Money Off Your Leads (Volume 1)",
      url: "https://www.youtube.com/embed/8nHojy_mgSc",
    },
    {
      title: "Part 3 (15:42) - How To Make Money Off Your Leads (Volume 2)",
      url: "https://www.youtube.com/embed/LrSIl4ZUmtQ",
    },
  ];

  const handleIntroClick = () => {
    setSelectedVideo(introVideo); // Set the intro video URL
    setShowVideo(true); // Open the modal
  };

  const handleOutroClick = () => {
    setSelectedVideo(outroVideo); // Set the intro video URL
    setShowVideo(true); // Open the modal
  };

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
        <h1>Lead Lord</h1>
        <h5>How To Traffic Leads For Profit</h5>
      </div>

      <div className="steps-container">
        {/* Intro Section */}
        <div className="step" onClick={handleIntroClick}>
          <h2>Intro (02:48)</h2>
          <p></p>
        </div>

        {/* Step 1 with Dropdown */}
        <div
          className={`step ${dropdownOpen.step1 ? "active-step" : ""}`}
          onClick={() => toggleDropdown("step1")}
        >
          <h2>Step 1 - Hooks Explained </h2>
          {/* <p>Discover techniques for attracting the best candidates early on.</p> */}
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

        {/* Step 2 with Dropdown */}
        <div
          className={`step ${dropdownOpen.step2 ? "active-step" : ""}`}
          onClick={() => toggleDropdown("step2")}
        >
          <h2>Step 2 - Hook Ideas</h2>
          {/* <p>Learn how to identify red flags during the interview process.</p> */}
        </div>

        {/* Dropdown for Step 2 */}
        {dropdownOpen.step2 && (
          <div className="dropdown">
            {step2Videos.map((video, index) => (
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
        {/* Step 3 with Dropdown */}
        <div
          className={`step ${dropdownOpen.step3 ? "active-step" : ""}`}
          onClick={() => toggleDropdown("step3")}
        >
          <h2>Step 3 - Making Hooks & Monetizing Leads</h2>
          {/* <p>Learn how to identify red flags during the interview process.</p> */}
        </div>

        {dropdownOpen.step3 && (
          <div className="dropdown">
            {step3Videos.map((video, index) => (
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
        <div className="step" onClick={handleOutroClick}>
          <h2>Outro (02:15)</h2>
          {/* <p>Learn how to identify red flags during the interview process.</p> */}
        </div>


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

export default LeadLordDetails;
