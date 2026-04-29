import React, { useState, useEffect } from 'react';
import './HiringGameDetails.css'; // External CSS file for styling

const HiringGameDetails = () => {
  useEffect(() => {
    window.scrollTo(0, 0); 
  }, []);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(""); // To hold the URL of the selected video
  const [dropdownOpen, setDropdownOpen] = useState({ step1: false, step2: false }); // Manage dropdown visibility for steps
  const [showResourceModal, setShowResourceModal] = useState(false);

  const introVideo = "https://www.youtube.com/embed/Wbp96roLw9Y"; // Intro video URL

  const handleResourceClick = () => {
    setShowResourceModal(true);  // Function to show the resource sheet modal
  };

  const closeResourceModal = () => {
    setShowResourceModal(false);  // Function to hide the resource sheet modal
  };

  const step1Videos = [
    {
      title: "Part 1 (2:55) - How Being Racist Helps You Hire Top Talent",
      url: "https://www.youtube.com/embed/0BZ-hVXhBuM",
    },
    {
      title: "Part 2 (9:05) - How To Find Superstars With AI",
      url: "https://www.youtube.com/embed/WNhleOcppJs",
    },
    {
      title: "Part 3 (7:42) - 3 Things I Wish I Knew 7 Years Ago",
      url: "https://www.youtube.com/embed/p_3rC3sYz0c",
    },
  ];

  const step2Videos = [
    {
      title: "Part 1 (13:55) - The Most Important Step of This Entire Process",
      url: "https://www.youtube.com/embed/sxDq_ir3qsY",
    },
    {
      title: "Part 2 (6:27) - How To Avoid The Hiring Mistake 90% of Businesses Make",
      url: "https://www.youtube.com/embed/sJTtNroZH0I",
    },
    {
      title: "Part 3 (7:44) - How To Set Application Booby Traps That Instantly Expose Bad Candidates",
      url: "https://www.youtube.com/embed/tSByVC-AD4Y",
    },
  ];

  const step3Video = "https://www.youtube.com/embed/htA4pMfyX14";

  const resourceSheetLink =
    "https://drive.google.com/file/d/1Zq7BOiN7kzZVUfdu6Z3Gx5LB7_6K7wE5/view?usp=drive_link";


  const handleIntroClick = () => {
    setSelectedVideo(introVideo); // Set the intro video URL
    setShowVideo(true); // Open the modal
  };

  const handleStep3Click = () => {
    setSelectedVideo(step3Video); // Set the Step 3 video URL
    setShowVideo(true); // Open the modal
  };

  const toggleDropdown = (step) => {
    setDropdownOpen((prevState) => ({
      step1: false,
      step2: false,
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
        <h1>Mastering The Hiring Game</h1>
        <h5>How To Hire Top Talent</h5>
      </div>

      <div className="steps-container">
        {/* Intro Section */}
        <div className="step" onClick={handleIntroClick}>
          <h2>Intro</h2>
          <p>Learn how to snatch top talent, avoid hiring mistakes, and more!</p>
        </div>

        {/* Step 1 with Dropdown */}
        <div
          className={`step ${dropdownOpen.step1 ? "active-step" : ""}`}
          onClick={() => toggleDropdown("step1")}
        >
          <h2>Step 1: How To Snatch Top Talent Before the Competition Even Notices</h2>
          <p>Discover techniques for attracting the best candidates early on.</p>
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
          <h2>Step 2: How To Avoid Hiring The Wrong People</h2>
          <p>Learn how to identify red flags during the interview process.</p>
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

        {/* Other Steps */}
        <div className="step" onClick={handleStep3Click}>
          <h2>Step 3: How To Avoid Being Fooled By Interviewees</h2>
          <p>Understand common interview tricks and how to avoid them.</p>
        </div>
        <div className="step">
        <a
            href={resourceSheetLink}
            download
            target="_blank"
            className="resource-sheet-link"
          >
            <h2>Resource Sheet</h2>
            <p>Access a comprehensive resource sheet to assist in your hiring process.</p>
          </a>
        </div>

        {showResourceModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <button onClick={closeResourceModal}>Close</button>
              <iframe src="https://docs.google.com/document/d/e/2PACX-1vSqJlF8au3oB2eqcHF5504f-VbdnUc9pP2WnyCZzzlnWAOKW__1pQ2-DKxkwiGOZPrP0hnWB17hwrP3/pub?embedded=true"></iframe>
            </div>
          </div>
        )}
      </div>

      {/* Modal for Video */}
      {
        showVideo && (
          <div className="video-modal-overlay">
            <div className="video-modal-content">
              <button className="video-close-modal" onClick={closeModal}>X</button>
              <iframe
                src={selectedVideo}
                frameBorder="0"
                allow="autoplay; encrypted-media"
                allowFullScreen
                title="Selected Video"
              ></iframe>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default HiringGameDetails;
