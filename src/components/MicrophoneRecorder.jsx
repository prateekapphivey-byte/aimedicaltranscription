// src/components/MicrophoneRecorder.jsx
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Play, Trash2, Upload, Volume2, AlertCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const MicrophoneRecorder = ({ onAudioReady, isLoading }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);
  const timerInterval = useRef(null);
  const audioContext = useRef(null);
  const streamRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  
  useEffect(() => {
    return () => {
      if (timerInterval.current) clearInterval(timerInterval.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContext.current) {
        audioContext.current.close();
      }
    };
  }, [audioUrl]);
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const getQualityIndicator = () => {
    if (volumeLevel > 0.7) return { text: 'Excellent', color: 'text-green-400' };
    if (volumeLevel > 0.4) return { text: 'Good', color: 'text-yellow-400' };
    if (volumeLevel > 0.2) return { text: 'Fair', color: 'text-orange-400' };
    if (volumeLevel > 0) return { text: 'Low - Speak louder', color: 'text-red-400' };
    return { text: 'No sound', color: 'text-gray-500' };
  };
  
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      streamRef.current = stream;
      
      audioContext.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContext.current.createMediaStreamSource(stream);
      analyserRef.current = audioContext.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);
      
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      const updateVolume = () => {
        if (!isRecording && !animationFrameRef.current) return;
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          setVolumeLevel(Math.min(average / 255, 1));
          animationFrameRef.current = requestAnimationFrame(updateVolume);
        }
      };
      updateVolume();
      
      mediaRecorder.current = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp3'
      });
      audioChunks.current = [];
      
      mediaRecorder.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.current.push(event.data);
        }
      };
      
      mediaRecorder.current.onstop = () => {
        const mimeType = audioChunks.current[0]?.type || 'audio/mp3';
        const blob = new Blob(audioChunks.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        
        if (audioContext.current) {
          audioContext.current.close();
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
      };
      
      mediaRecorder.current.start(1000);
      setIsRecording(true);
      
      setRecordingTime(0);
      timerInterval.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      toast.success('🎤 Recording started! Speak clearly...');
      
    } catch (error) {
      console.error('Microphone error:', error);
      if (error.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone permission.');
      } else if (error.name === 'NotFoundError') {
        toast.error('No microphone found. Please connect a microphone.');
      } else {
        toast.error('Could not access microphone. Please check permissions.');
      }
    }
  };
  
  const stopRecording = () => {
    if (mediaRecorder.current && isRecording && mediaRecorder.current.state === 'recording') {
      mediaRecorder.current.stop();
      setIsRecording(false);
      clearInterval(timerInterval.current);
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      
      if (recordingTime < 2) {
        toast.warning('Recording is very short. Please speak for at least 2 seconds.');
      } else {
        toast.success(`Recording stopped! ${formatTime(recordingTime)} recorded`);
      }
    }
  };
  
  const playRecording = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.onplay = () => {
        setIsPlaying(true);
        toast.success('Playing recording...');
      };
      audio.onended = () => {
        setIsPlaying(false);
      };
      audio.play();
    }
  };
  
  const deleteRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioBlob(null);
      setAudioUrl(null);
      setVolumeLevel(0);
      setRecordingTime(0);
      setIsPlaying(false);
      toast.info('Recording deleted');
    }
  };
  
  const submitRecording = () => {
    if (audioBlob) {
      const file = new File([audioBlob], `mic-recording-${Date.now()}.mp3`, { type: 'audio/mp3' });
      onAudioReady(file, 'mic', recordingTime);
      toast.success(`Submitting ${formatTime(recordingTime)} recording for transcription...`);
      deleteRecording();
    }
  };
  
  const quality = getQualityIndicator();
  
  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 mb-3 shadow-lg">
          <Mic className="h-7 w-7 text-white" />
        </div>
        <h3 className="text-lg font-bold text-white">Live Medical Recording</h3>
        <p className="text-xs text-gray-400">Speak medical dictation directly into your microphone</p>
      </div>
      
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="mb-4 p-4 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-xl border-2 border-red-500/30"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 w-3 h-3 bg-red-500 rounded-full animate-ping opacity-75"></div>
                </div>
                <span className="text-sm font-bold text-red-400 uppercase tracking-wide">RECORDING</span>
              </div>
              <div className="flex items-center space-x-2 bg-black/30 px-3 py-1 rounded-full">
                <Clock className="h-3 w-3 text-red-400" />
                <span className="text-sm font-mono font-bold text-red-400">{formatTime(recordingTime)}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Voice Level</span>
                <span className={`font-medium ${quality.color}`}>{quality.text}</span>
              </div>
              <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"
                  animate={{ width: `${volumeLevel * 100}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
            </div>
            
            <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
              <Mic className="h-3 w-3" />
              Speak clearly into your microphone...
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="flex justify-center gap-3 mb-4">
        {!isRecording && !audioBlob && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startRecording}
            disabled={isLoading}
            className="bg-gradient-to-r from-purple-500 to-pink-500 px-8 py-3 rounded-xl text-white font-medium flex items-center gap-2 disabled:opacity-50 shadow-lg hover:shadow-xl transition-all"
          >
            <Mic className="h-5 w-5" />
            Start Recording
          </motion.button>
        )}
        
        {isRecording && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={stopRecording}
            className="bg-red-500 hover:bg-red-600 px-8 py-3 rounded-xl text-white font-medium flex items-center gap-2 shadow-lg transition-all"
          >
            <Square className="h-5 w-5" />
            Stop Recording
          </motion.button>
        )}
      </div>
      
      <AnimatePresence>
        {audioBlob && !isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-3"
          >
            <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl p-4 border border-purple-500/30">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {isPlaying ? (
                    <div className="flex gap-0.5">
                      <div className="w-1 h-3 bg-purple-400 animate-pulse"></div>
                      <div className="w-1 h-5 bg-purple-400 animate-pulse delay-75"></div>
                      <div className="w-1 h-4 bg-purple-400 animate-pulse delay-150"></div>
                    </div>
                  ) : (
                    <Volume2 className="h-4 w-4 text-purple-400" />
                  )}
                  <span className="text-sm font-medium text-gray-300">Recording ready</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3 text-gray-500" />
                  <span className="text-xs font-mono text-gray-400">{formatTime(recordingTime)}</span>
                </div>
              </div>
              <div className="text-xs text-gray-500">
                {recordingTime < 5 ? '⚠️ Short recording - may affect accuracy' : '✅ Good quality recording'}
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={playRecording}
                disabled={isPlaying}
                className="flex-1 bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg text-gray-300 font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                {isPlaying ? 'Playing...' : 'Play'}
              </button>
              <button
                onClick={deleteRecording}
                className="flex-1 bg-white/10 hover:bg-red-500/20 px-4 py-2.5 rounded-lg text-gray-300 hover:text-red-400 font-medium flex items-center justify-center gap-2 transition-all"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
              <button
                onClick={submitRecording}
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-2.5 rounded-lg text-white font-medium flex items-center justify-center gap-2 disabled:opacity-50 shadow-md"
              >
                <Upload className="h-4 w-4" />
                {isLoading ? 'Transcribing...' : 'Transcribe'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
        <div className="flex items-start space-x-2 text-xs">
          <AlertCircle className="h-3 w-3 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-gray-400">
            <p className="font-medium text-blue-400 mb-1">Tips for best results:</p>
            <ul className="space-y-1">
              <li>• Speak clearly and at a moderate pace</li>
              <li>• Keep the microphone close to your mouth</li>
              <li>• Minimize background noise</li>
              <li>• Maximum recording time: 2 minutes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MicrophoneRecorder;