import { useGoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

const clientId = '31620886079-uakrokc0erlti2b8om93no4etdd5adva.apps.googleusercontent.com';
const API_BASE_URL = "http://localhost:5000/api";

// Function to get user profile from Google
const getUserProfile = async (accessToken) => {
  try {
    console.log('🔐 Getting user profile from Google...');
    const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Google API error: ${response.status}`);
    }

    const userProfile = await response.json();
    console.log('✅ Google profile received:', userProfile);
    return userProfile;
  } catch (error) {
    console.error('❌ Error fetching user profile:', error);
    throw error;
  }
};

// Function to send user data to backend
const saveUserToBackend = async (userData) => {
  try {
    console.log('📨 Sending to backend:', {
      googleId: userData.sub,
      name: userData.name,
      email: userData.email,
      picture: userData.picture,
    });

    const response = await fetch(`${API_BASE_URL}/auth/user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        googleId: userData.sub,
        name: userData.name,
        email: userData.email,
        picture: userData.picture,
        accessToken: userData.access_token,
      }),
    });

    console.log('📊 Backend response status:', response.status);
    
    const responseText = await response.text();
    console.log('📄 Backend response text:', responseText);

    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error('❌ Failed to parse JSON response:', parseError);
      throw new Error(`Backend returned invalid JSON: ${responseText}`);
    }

    if (!response.ok) {
      throw new Error(`Backend error ${response.status}: ${result.error || response.statusText}`);
    }

    console.log('✅ Backend success:', result);
    return result;
  } catch (error) {
    console.error('❌ Error saving user to backend:', error);
    throw error;
  }
};

export default function Login({ setUser }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [backendError, setBackendError] = useState('');

  // Check backend connection on component mount
  useEffect(() => {
    checkBackendConnection();
  }, []);

  const checkBackendConnection = async () => {
    try {
      setBackendStatus('checking');
      setBackendError('');
      
      console.log('🔍 Checking backend connection...');
      const response = await fetch(`${API_BASE_URL}/health`);
      const data = await response.json();
      
      console.log('✅ Backend health check:', data);
      
      if (response.ok) {
        setBackendStatus('connected');
      } else {
        setBackendStatus('error');
        setBackendError(data.message || 'Backend health check failed');
      }
    } catch (error) {
      console.error('❌ Backend connection failed:', error);
      setBackendStatus('error');
      setBackendError(error.message);
    }
  };

  const login = useGoogleLogin({
    onSuccess: async (response) => {
      setIsLoading(true);
      setBackendError('');
      
      try {
        console.log('✅ Google OAuth Success, getting user profile...');
        
        // Get user profile from Google
        const userProfile = await getUserProfile(response.access_token);

        // Send user data to backend
        const backendResponse = await saveUserToBackend({
          ...userProfile,
          access_token: response.access_token,
        });

        if (backendResponse.success) {
          // Save user data (for now without token)
          const userData = {
            ...backendResponse.user,
            token: backendResponse.token
          };
          
          localStorage.setItem('user', JSON.stringify(userData));
          setUser(userData);
          navigate('/jobs');
        } else {
          throw new Error(backendResponse.error || 'Backend returned error');
        }

      } catch (error) {
        console.error('❌ Login process failed:', error);
        setBackendError(error.message);
      } finally {
        setIsLoading(false);
      }
    },
    onError: (error) => {
      console.log('❌ Google OAuth failed:', error);
      setBackendError('Google login failed. Please try again.');
    },
    clientId: clientId,
  });

  const getStatusColor = () => {
    switch (backendStatus) {
      case 'connected': return 'text-green-600 bg-green-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-yellow-600 bg-yellow-100';
    }
  };

  const getStatusText = () => {
    switch (backendStatus) {
      case 'connected': return 'Backend Connected ✓';
      case 'error': return 'Backend Error ✗';
      default: return 'Checking Backend...';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="bg-white rounded-full p-4 shadow-lg">
              <img
                className="h-12 w-auto"
                src="https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg"
                alt="Logo"
              />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Welcome to JobConnect
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Please login to access your job matches
          </p>
          
          {/* Backend Status */}
          <div className="mt-4">
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()}`}>
              {getStatusText()}
            </div>
            {backendError && (
              <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                <p className="font-medium">Error: {backendError}</p>
                <button 
                  onClick={checkBackendConnection}
                  className="text-blue-600 hover:text-blue-800 underline mt-1"
                >
                  Retry Connection
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-gray-100">
          <div className="space-y-6">
            <button 
              onClick={login}
              disabled={isLoading || backendStatus === 'error'}
              className="group relative w-full flex justify-center items-center py-4 px-4 border border-gray-300 text-sm font-medium rounded-xl bg-white text-gray-700 hover:bg-gray-50 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
                  Signing in...
                </div>
              ) : (
                <>
                  <img 
                    src="https://developers.google.com/identity/images/g-logo.png" 
                    alt="Google" 
                    className="w-5 h-5 mr-3"
                  />
                  <span className="text-gray-700 font-semibold">
                    {backendStatus === 'error' ? 'Backend Offline' : 'Sign in with Google'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Troubleshooting Guide */}
        {backendStatus === 'error' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-yellow-800 mb-2">How to fix:</h3>
            <ol className="text-xs text-yellow-700 list-decimal list-inside space-y-1">
              <li>Open terminal in the <strong>backend</strong> folder</li>
              <li>Run: <code className="bg-yellow-100 px-1 rounded">python app.py</code></li>
              <li>You should see: "🚀 Starting JobConnect Backend Server..."</li>
              <li>Test: <a href="http://localhost:5000/api/health" target="_blank" rel="noopener noreferrer" className="underline">http://localhost:5000/api/health</a></li>
              <li>If port 5000 is busy, kill it: <code className="bg-yellow-100 px-1 rounded">npx kill-port 5000</code></li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}