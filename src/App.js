import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header/Header";
import Sidebar from "./components/SideBar/Sidebar";
import Login from "./components/Login/Login";
import ForgotPassword from "./components/ForgetPassword/ForgetPassword";
import Signup from "./components/Signup/Signup";
import CommunityPage from "./components/Communties/CommunityPage";
import ResourcePage from "./components/Resources/ResourcePage";
import Courses from "./components/Courses/CoursePage";
import Feed from "./components/Feed/Feed";
import PostDetails from "./components/Feed/PostDetails";
import HiringGame from "./components/HiringGame/HiringGame";
import LeadLord from "./components/LeadLord/LeadLord";
import LeadLordDetails from "./components/LeadLord/LeadLordDetails";
import QuitJob from "./components/QuitJob/QuitJob";
import QuitJobDetails from "./components/QuitJob/QuitJobDetails";
import ManageUsers from "./components/ManageUsers/manageusers";
import MediaKit from "./components/MediaKit/MediaKit";
import ContactForm from "./components/ContactForm/ContactForm";
import ContactPage from "./components/MediaKit/ContactPage";
import CourseUploadForm from "./components/UploadCourse/CourseUploadForm";
import HiringGameDetails from "./components/HiringGame/HiringGameDetails";
import { SearchProvider } from "./searchContext";
import DynamicHiringGame from "./components/UploadCourse/DynamicHiringGame";
import DynamicHiringGameDetails from "./components/UploadCourse/DynamicHiringGameDetails";
import EditCoursePage from "./components/UploadCourse/EditCoursePage";
import UserDetails from "./components/Header/UserDetails";
import Chat from "./components/Chat/Chat"
import "./App.css";
import { Helmet, HelmetProvider } from "react-helmet-async";

function App() {
  const [selectedCommunity, setSelectedCommunity] = useState("");
  const location = useLocation(); // Get the current route
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const role = localStorage.getItem("userRole");
    const id = localStorage.getItem("userID");
    const username = localStorage.getItem("full_name");

    if (role && id) {
      setIsLoggedIn(true);
      setUsername(username || "User");
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
  };

  const handleCommunityClick = (communityKeyword) => {
    console.log("Community clicked:", communityKeyword);
    setSelectedCommunity(communityKeyword);
  };

  // Define the pages where Sidebar and Header should be hidden
  const noSidebarPages = ["/login", "/signup", "/forgot-password"];
  const hideSidebar = noSidebarPages.includes(location.pathname);
  if (loading) {
    return <div>Loading...</div>;
  }
  return (
    <>
      <HelmetProvider>
        <SearchProvider>
          {/* Only render the Header if not on no-sidebar pages */}
          {!hideSidebar && (
            <Header
              isLoggedIn={isLoggedIn}
              username={username}
              handleLogout={handleLogout}
            />
          )}
          <div className={`main-layout ${hideSidebar ? "auth-layout" : ""}`}>
            {/* Only render the Sidebar if not on no-sidebar pages */}
            {!hideSidebar && (
              <Sidebar
                onCommunityClick={handleCommunityClick}
                isLoggedIn={isLoggedIn}
                username={username}
                handleLogout={handleLogout}
              />
            )}
            <main className="content">
              <Routes>
                <Route path="/chat/:roomName?" element={<Chat />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/new" element={<CourseUploadForm />} />
                <Route path="/courses/edit/:id" element={<EditCoursePage />} />
                {/* <Route path="/upload-course" element={<CourseUploadForm />} /> */}
                <Route path="/manage-users" element={<ManageUsers />} />
                <Route path="/community" element={<CommunityPage />} />
                <Route path="/resources" element={<ResourcePage />} />
                <Route
                  path="/courses/mastering-hiring-game"
                  element={<HiringGame />}
                />
                <Route path="/courses/lead-lord" element={<LeadLord />} />
                <Route
                  path="/courses/how-to-quit-your-job"
                  element={<QuitJob />}
                />
                <Route path="/media-kit" element={<MediaKit />} />
                <Route path="/contact-us" element={<ContactForm />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route
                  path="/hiring-game-details"
                  element={<HiringGameDetails />}
                />
                <Route
                  path="/lead-lord-details"
                  element={<LeadLordDetails />}
                />
                <Route path="/quit-job-details" element={<QuitJobDetails />} />
                <Route
                  path="/courses/:courseId"
                  element={<DynamicHiringGame />}
                />
                <Route
                  path="/course-details/:courseId"
                  element={<DynamicHiringGameDetails />}
                />
                <Route path="/" element={<Feed />} />
                <Route path="/posts/:postId" element={<PostDetails />} />
                <Route path="/user-details/:userId" element={<UserDetails />} />
              </Routes>
            </main>
          </div>
        </SearchProvider>
      </HelmetProvider>
    </>
  );
}

export default App;
