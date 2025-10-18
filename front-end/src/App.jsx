import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { GoogleOAuthProvider } from '@react-oauth/google';
import Navbar from "./components/Navbar/Navbar";
import JobCard from "./components/JobCard/Jobcard";
import AllJobscards from "./components/Alljobs/AllJobscards";
import UploadResume from "./components/uploadResume/uploadResume";
import Login from "./components/Login/Login";
import Logout from "./components/Login/Logout";
import fetchMatchedJobs from "./Api/fetchMatchedJobs";

const clientId = "31620886079-uakrokc0erlti2b8om93no4etdd5adva.apps.googleusercontent.com";
const API_BASE_URL = "http://localhost:5000/api";

function App() {
  const [jobs, setJobs] = useState([]);
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    
    if (savedUser && savedToken) {
      return JSON.parse(savedUser);
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  // Verify token on app start
  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/verify`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          // Token is invalid, clear local storage
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      } catch (error) {
        console.error('Token verification failed:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, []);

  // Fetch jobs
  useEffect(() => {
    const getJobs = async () => {
      const jobData = await fetchMatchedJobs();
      setJobs(jobData);
    };
    
    if (user) {
      getJobs();
    }
  }, [user]);

  // Save user to localStorage when it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <Router>
        <div className="bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">
          {/* Only show navbar when user is logged in */}
          {user && <Navbar user={user} setUser={setUser} />}
          
          <div className={user ? "pt-20 md:pt-24" : ""}>
            <Routes>
              <Route 
                path="/" 
                element={user ? <AllJobscards /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/jobs" 
                element={user ? <AllJobscards /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/matched" 
                element={user ? <JobCard jobs={jobs} /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/uploadResume" 
                element={user ? <UploadResume /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/login" 
                element={!user ? <Login setUser={setUser} /> : <Navigate to="/jobs" />} 
              />
              <Route 
                path="/logout" 
                element={user ? <Logout setUser={setUser} /> : <Navigate to="/login" />} 
              />
            </Routes>
          </div>
        </div>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;