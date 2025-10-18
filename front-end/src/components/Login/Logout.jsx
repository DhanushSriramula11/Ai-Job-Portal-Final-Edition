import { googleLogout } from '@react-oauth/google';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = "http://localhost:5000/api";

export default function Logout({ setUser }) {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(3);

  const logoutFromBackend = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      
      if (user && user.id) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user_id: user.id
          }),
        });
      }
    } catch (error) {
      console.error('Error during backend logout:', error);
      // Continue with frontend logout even if backend fails
    }
  };

  useEffect(() => {
    const performLogout = async () => {
      // Logout from backend
      await logoutFromBackend();
      
      // Logout from Google
      googleLogout();
      
      // Clear frontend state
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    };

    performLogout();

    // Countdown before redirect
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/login');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [setUser, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-green-100 mb-6">
          <svg className="h-12 w-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
          Successfully Signed Out
        </h2>
        
        <p className="text-lg text-gray-600 mb-2">
          You have been successfully signed out of your account.
        </p>

        <p className="text-blue-600 font-semibold mb-8">
          Redirecting to login page in {countdown} seconds...
        </p>

        <button
          onClick={() => navigate('/login')}
          className="w-full inline-flex justify-center items-center py-3 px-6 border border-transparent text-sm font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow-md"
        >
          Sign In Again
        </button>
      </div>
    </div>
  );
}