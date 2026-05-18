// src/components/AudioUploader.jsx
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Mic, AlertCircle, CheckCircle, X, FileAudio, CloudUpload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MicrophoneRecorder from './MicrophoneRecorder';

const AudioUploader = ({ onProcess, isLoading, uploadProgress }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [activeTab, setActiveTab] = useState('upload');
  const [uploadSource, setUploadSource] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState(null);

  const onDrop = useCallback(async (acceptedFiles, rejectedFiles) => {
    if (rejectedFiles && rejectedFiles.length > 0) {
      const error = rejectedFiles[0].errors[0];
      if (error.code === 'file-invalid-type') {
        onProcess(null, 'Please upload a valid audio file');
      } else if (error.code === 'file-too-large') {
        onProcess(null, 'File size must be less than 25MB');
      }
      return;
    }

    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      setUploadSource('file');
      setRecordingDuration(null);
      await onProcess(file, 'file', null);
    }
  }, [onProcess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/mpeg': ['.mp3', '.mpga'],
      'audio/wav': ['.wav'],
      'audio/mp4': ['.m4a', '.mp4'],
      'audio/x-m4a': ['.m4a'],
    },
    maxFiles: 1,
    maxSize: 25 * 1024 * 1024,
    disabled: isLoading,
  });

  const handleRecordingReady = async (audioFile, source, duration) => {
    setSelectedFile(audioFile);
    setUploadSource(source);
    setRecordingDuration(duration);
    await onProcess(audioFile, source, duration);
    setActiveTab('upload');
  };

  const removeFile = () => {
    setSelectedFile(null);
    setUploadSource(null);
    setRecordingDuration(null);
  };

  const getFileSourceInfo = () => {
    if (uploadSource === 'mic') {
      return {
        icon: <Mic className="h-4 w-4 text-purple-400" />,
        text: `Microphone Recording`,
        bgColor: 'bg-purple-500/10',
        borderColor: 'border-purple-500/30'
      };
    }
    return {
      icon: <FileAudio className="h-4 w-4 text-green-400" />,
      text: 'File Upload',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30'
    };
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const fileSourceInfo = selectedFile ? getFileSourceInfo() : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="backdrop-blur-xl bg-white/5 rounded-2xl p-6 border border-white/10"
    >
      <div className="flex gap-2 mb-6 border-b border-white/10">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex items-center gap-2 px-4 py-2 font-medium transition-all relative ${
            activeTab === 'upload'
              ? 'text-purple-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
          disabled={isLoading}
        >
          <CloudUpload className="h-4 w-4" />
          Upload File
          {activeTab === 'upload' && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500"
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab('record')}
          className={`flex items-center gap-2 px-4 py-2 font-medium transition-all relative ${
            activeTab === 'record'
              ? 'text-purple-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
          disabled={isLoading}
        >
          <Mic className="h-4 w-4" />
          Live Recording
          {activeTab === 'record' && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500"
            />
          )}
        </button>
      </div>

      {activeTab === 'upload' && (
        <>
          <div
            {...getRootProps()}
            className={`
              relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
              transition-all duration-300
              ${isDragActive 
                ? 'border-purple-500 bg-purple-500/10 scale-105' 
                : 'border-white/20 hover:border-purple-500/50 hover:bg-white/5'
              }
              ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <input {...getInputProps()} disabled={isLoading} />
            
            <AnimatePresence mode="wait">
              {!selectedFile && (
                <motion.div
                  key="upload-prompt"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3"
                >
                  <div className="flex justify-center">
                    <div className="p-3 rounded-full bg-white/5">
                      <Upload className={`h-8 w-8 ${isDragActive ? 'text-purple-400' : 'text-gray-400'}`} />
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-300 font-medium">
                      {isDragActive ? 'Drop your audio file here' : 'Drag & drop your audio file'}
                    </p>
                    <p className="text-gray-500 text-sm mt-1">or click to browse</p>
                  </div>
                  <div className="flex justify-center gap-3 text-xs text-gray-500">
                    <span>MP3</span>
                    <span>WAV</span>
                    <span>M4A</span>
                    <span>MP4</span>
                  </div>
                </motion.div>
              )}

              {selectedFile && !isLoading && (
                <motion.div
                  key="file-selected"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`${fileSourceInfo?.bgColor} rounded-xl p-3 border ${fileSourceInfo?.borderColor}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-white/10 rounded-lg p-2">
                        {fileSourceInfo?.icon}
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-white text-sm">{selectedFile.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-gray-400">{Math.round(selectedFile.size / 1024)} KB</p>
                          <span className="text-xs text-gray-600">•</span>
                          <p className="text-xs text-purple-400 font-medium">{fileSourceInfo?.text}</p>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={removeFile}
                      className="text-gray-400 hover:text-red-400 transition-colors p-1 hover:bg-red-500/10 rounded-lg"
                      disabled={isLoading}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center text-xs text-purple-400">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Ready for transcription
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="mt-3">
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1 text-center">Uploading... {uploadProgress}%</p>
            </div>
          )}
        </>
      )}

      {activeTab === 'record' && (
        <MicrophoneRecorder onAudioReady={handleRecordingReady} isLoading={isLoading} />
      )}

      <div className="mt-4 flex items-start space-x-2 text-xs text-gray-500">
        <AlertCircle className="h-3 w-3 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p>Supported formats: MP3, WAV, M4A, MP4 | Max size: 25MB</p>
          <p className="text-purple-400">🎤 Or record directly using your microphone</p>
        </div>
      </div>
    </motion.div>
  );
};

export default AudioUploader;