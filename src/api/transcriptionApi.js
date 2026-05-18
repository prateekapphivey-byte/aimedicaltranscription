import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});


api.interceptors.request.use(
  (config) => {
    console.log(`📡 API Request: ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error(`❌ API Error ${error.response.status}:`, error.response.data);
      return Promise.reject(error.response.data);
    } else if (error.request) {
      // Request was made but no response received
      console.error('❌ No server response:', error.request);
      return Promise.reject({ 
        error: 'Cannot connect to server. Please check if backend is running on port 5000.',
        success: false 
      });
    } else {
      // Something else happened
      console.error('❌ Request error:', error.message);
      return Promise.reject({ 
        error: error.message || 'Request failed',
        success: false 
      });
    }
  }
);

/**
 * Transcribe audio file from file upload or microphone recording
 * @param {File} audioFile - The audio file to transcribe
 * @param {string} source - Source of audio ('file' or 'mic')
 * @param {number} duration - Recording duration in seconds (for mic)
 * @returns {Promise} Transcription result
 */
export const transcribeAudio = async (audioFile, source = 'file', duration = null) => {
  // Validate file
  if (!audioFile) {
    throw { error: 'No audio file provided', success: false };
  }

  // Validate file type
  const validTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/m4a', 'audio/mp3', 'audio/webm'];
  if (!validTypes.includes(audioFile.type)) {
    throw { 
      error: 'Invalid file type. Please upload MP3, WAV, M4A, or MP4 file.',
      success: false 
    };
  }

  // Validate file size (25MB max)
  const maxSize = 25 * 1024 * 1024;
  if (audioFile.size > maxSize) {
    throw { 
      error: `File too large. Maximum size is 25MB. Your file is ${(audioFile.size / (1024 * 1024)).toFixed(2)}MB`,
      success: false 
    };
  }

  console.log(`🎤 Sending ${source} audio: ${audioFile.name} (${(audioFile.size / 1024).toFixed(2)} KB)`);
  if (duration) {
    console.log(`⏱️ Recording duration: ${duration} seconds`);
  }

  const formData = new FormData();
  formData.append('audio', audioFile);
  formData.append('source', source);
  if (duration) {
    formData.append('duration', duration);
  }

  try {
    const response = await api.post('/transcribe', formData, {
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`📤 Upload progress: ${percentCompleted}%`);
        }
      },
    });

    console.log(`✅ Transcription complete! Confidence: ${response.data.confidence}`);
    return response.data;
  } catch (error) {
    console.error('❌ Transcription failed:', error);
    throw error;
  }
};

/**
 * Check backend server health
 * @returns {Promise} Health status
 */
export const checkHealth = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/health`, {
      timeout: 5000
    });
    console.log('❤️ Server health check: OK');
    return response.data;
  } catch (error) {
    console.error('💔 Server health check failed:', error.message);
    throw { 
      error: 'Backend server is not responding. Please ensure backend is running on port 5000.',
      success: false 
    };
  }
};

/**
 * Test microphone permissions and quality
 * @returns {Promise} Permission status
 */
export const checkMicrophonePermission = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(track => track.stop());
    console.log('🎤 Microphone permission granted');
    return { success: true, message: 'Microphone access granted' };
  } catch (error) {
    console.error('🎤 Microphone permission denied:', error);
    let errorMessage = 'Microphone access denied. ';
    if (error.name === 'NotAllowedError') {
      errorMessage += 'Please allow microphone access in your browser.';
    } else if (error.name === 'NotFoundError') {
      errorMessage += 'No microphone found. Please connect a microphone.';
    } else {
      errorMessage += error.message;
    }
    return { success: false, error: errorMessage };
  }
};

/**
 * Get supported audio formats
 * @returns {Object} Supported formats
 */
export const getSupportedFormats = () => {
  return {
    upload: ['.mp3', '.wav', '.m4a', '.mp4'],
    recording: ['audio/mp3', 'audio/webm'],
    maxSize: '25MB',
    maxDuration: '120 seconds'
  };
};

export default api;