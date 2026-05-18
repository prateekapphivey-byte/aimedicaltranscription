import { useState, useCallback } from 'react';
import { transcribeAudio } from '../api/transcriptionApi';
import toast from 'react-hot-toast';

export const useTranscription = () => {
  const [transcription, setTranscription] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  /**
   * Process audio file for transcription
   * @param {File} audioFile - The audio file to transcribe
   * @param {string} source - Source of audio ('file' or 'mic')
   * @param {number} duration - Duration of recording in seconds (for mic only)
   * @returns {Promise<boolean>} Success status
   */
  const processAudio = useCallback(async (audioFile, source = 'file', duration = null) => {
    // Validate file exists
    if (!audioFile) {
      const errorMsg = 'No audio file provided';
      setError(errorMsg);
      toast.error(errorMsg);
      return false;
    }

    // Validate file type (support for mic recordings too)
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/m4a', 'audio/mp3', 'audio/webm'];
    if (!validTypes.includes(audioFile.type)) {
      const errorMsg = source === 'mic' 
        ? 'Recording format not supported. Please try again.'
        : 'Please upload a valid audio file (MP3, WAV, M4A, MP4)';
      setError(errorMsg);
      toast.error(errorMsg);
      return false;
    }

    // Validate file size
    if (audioFile.size > 25 * 1024 * 1024) {
      const errorMsg = 'File size must be less than 25MB';
      setError(errorMsg);
      toast.error(errorMsg);
      return false;
    }

    // Validate recording duration (if from mic)
    if (source === 'mic' && duration !== null && duration < 2) {
      toast.warning('Recording is very short. For better results, please speak for at least 2-3 seconds.');
    }

    setIsLoading(true);
    setError(null);
    setUploadProgress(0);

    // Custom loading message based on source
    let loadingMessage = 'Processing your audio...';
    if (source === 'mic') {
      loadingMessage = duration 
        ? `Processing your ${Math.floor(duration)}s microphone recording...` 
        : 'Processing your microphone recording...';
    } else {
      loadingMessage = 'Uploading and processing your audio file...';
    }

    const loadingToast = toast.loading(loadingMessage);

    try {
      // Call API with source and duration
      const result = await transcribeAudio(audioFile, source, duration);
      
      if (result.success) {
        setTranscription(result);
        
        // Success message based on confidence
        let successMessage = 'Transcription completed successfully!';
        if (result.confidence === 'high') {
          successMessage = '✅ Transcription complete! High confidence result.';
        } else if (result.confidence === 'medium') {
          successMessage = '⚠️ Transcription complete. Medium confidence - please review.';
        } else {
          successMessage = '📝 Transcription complete. Low confidence - please verify.';
        }
        
        // Add condition count to success message
        if (result.conditions && result.conditions.length > 0) {
          successMessage += ` Detected ${result.conditions.length} medical condition(s).`;
        }
        
        toast.success(successMessage, { id: loadingToast });
        setUploadProgress(100);
        return true;
      } else {
        throw new Error(result.error || 'Transcription failed');
      }
    } catch (err) {
      const errorMsg = err.error || err.message || 'Transcription failed. Please try again.';
      setError(errorMsg);
      
      // Enhanced error messages for common issues
      if (errorMsg.includes('mic') || errorMsg.includes('recording')) {
        toast.error(`Recording error: ${errorMsg}`, { id: loadingToast });
      } else if (errorMsg.includes('server') || errorMsg.includes('connection')) {
        toast.error(`Server error: ${errorMsg}`, { id: loadingToast });
      } else {
        toast.error(errorMsg, { id: loadingToast });
      }
      
      setTranscription(null);
      return false;
    } finally {
      setIsLoading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  }, []);

  /**
   * Reset transcription state
   */
  const resetTranscription = useCallback(() => {
    setTranscription(null);
    setError(null);
    setUploadProgress(0);
  }, []);

  /**
   * Clear only the error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Get transcription statistics
   * @returns {Object} Statistics about the transcription
   */
  const getTranscriptionStats = useCallback(() => {
    if (!transcription) return null;
    
    return {
      wordCount: transcription.transcript?.split(/\s+/).length || 0,
      conditionCount: transcription.conditions?.length || 0,
      correctionsMade: transcription.metadata?.correctionsMade || 0,
      provider: transcription.metadata?.provider || 'unknown',
      source: transcription.metadata?.source || 'unknown',
      mockMode: transcription.metadata?.mockMode || false,
      processingTime: transcription.metadata?.processingTime
    };
  }, [transcription]);

  return {
    transcription,
    isLoading,
    error,
    uploadProgress,
    processAudio,
    resetTranscription,
    clearError,
    getTranscriptionStats,
  };
};