import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import '../HiringGame/HiringGame.css';
import axios from 'axios'; 

const DynamicHiringGameDetails = () => {
  const { courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState({});
  const [showResourceModal, setShowResourceModal] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchCourseData = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/accounts/courses/${courseId}/`);
        setCourseData(response.data);
        
        // Initialize dropdown states
        const initialDropdownState = {};
        if (response.data.steps) {
          response.data.steps.forEach((_, index) => {
            initialDropdownState[`step${index}`] = false;
          });
        }
        setDropdownOpen(initialDropdownState);
      } catch (err) {
        setError(err.message || 'Failed to fetch course data');
      } finally {
        setLoading(false);
      }
    };
    fetchCourseData();
  }, [courseId]);

  const handleResourceClick = () => {
    if (courseData?.resource_sheets?.length > 0) {
      setShowResourceModal(true);
    }
  };

  const closeResourceModal = () => {
    setShowResourceModal(false);
  };

  const toggleDropdown = (step) => {
    setDropdownOpen(prevState => ({
      ...prevState,
      [step]: !prevState[step]
    }));
  };

  const handleVideoClick = (videoUrl) => {
    setSelectedVideo(videoUrl);
    setShowVideo(true);
  };

  const closeModal = () => {
    setShowVideo(false);
    setSelectedVideo("");
  };

  if (loading) return (
    <div className="load-spinner-container">
      <div className="load-spinner"></div>
      <p>Loading course details...</p>
    </div>
  );
  if (error) return <div>Error loading course details: {error}</div>;
  if (!courseData) return <div>Course details not found</div>;

  return (
    <div className="hiring-game-details-container">
      <div className="hiring-game-details-header">
        <h1>{courseData.label}</h1>
        <h5>{courseData.subtitle}</h5>
      </div>

      <div className="steps-container">
        {courseData.steps?.map((step, index) => (
          <React.Fragment key={index}>
            {step.videos?.length > 1 ? (
              <>
                <div
                  className={`step ${dropdownOpen[`step${index}`] ? "active-step" : ""}`}
                  onClick={() => toggleDropdown(`step${index}`)}
                >
                  <h2>{step.title}</h2>
                  <p>{step.description}</p>
                </div>

                {dropdownOpen[`step${index}`] && (
                  <div className="dropdown">
                    {step.videos.map((video, videoIndex) => (
                      <div
                        key={videoIndex}
                        className="dropdown-item"
                        onClick={() => handleVideoClick(video.url)}
                      >
                        {video.title}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div
                className="step"
                onClick={() => step.videos?.length === 1 && handleVideoClick(step.videos[0].url)}
              >
                <h2>{step.title}</h2>
                <p>{step.description}</p>
              </div>
            )}
          </React.Fragment>
        ))}
        {courseData.resource_sheets?.map((resource, index) => (
          <div className="step" key={index}>
            <a
              href={resource.url}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="resource-sheet-link"
            >
              <h2>{resource.title || 'Resource Sheet'}</h2>
              <p>Access a comprehensive resource sheet to assist in your hiring process.</p>
            </a>
          </div>
        ))}
      </div>

      {showVideo && (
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
      )}

      {showResourceModal && courseData.resource_sheets?.length > 0 && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button onClick={closeResourceModal}>Close</button>
            <iframe src={courseData.resource_sheets[0].url} title="Resource Sheet"></iframe>
          </div>
        </div>
      )}
    </div>
  );
};

export default DynamicHiringGameDetails;