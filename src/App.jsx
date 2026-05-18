// src/App.jsx
import React, { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Mic, Activity, Sparkles, Heart, Zap, Moon, Sun, Cpu, Shield, Brain, Waves } from 'lucide-react';
import AudioUploader from './components/AudioUploader';
import TranscriptionResult from './components/TranscriptionResult';
import LoadingSpinner from './components/LoadingSpinner';
import Features from './components/Features';
import { useTranscription } from './hooks/useTranscription';
import { checkHealth } from './api/transcriptionApi';

function App() {
  const { transcription, isLoading, uploadProgress, processAudio, resetTranscription } = useTranscription();
  const [serverStatus, setServerStatus] = useState('checking');
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    const checkServer = async () => {
      try {
        await checkHealth();
        setServerStatus('online');
      } catch (error) {
        setServerStatus('offline');
      }
    };
    checkServer();
    const interval = setInterval(checkServer, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleProcessAudio = async (file, source = 'file', duration = null) => {
    if (!file) return;
    await processAudio(file, source, duration);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 dark:from-slate-950 dark:via-purple-950 dark:to-slate-950 transition-all duration-500">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            borderRadius: '16px',
            border: '1px solid #334155',
          },
        }}
      />
      
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-float"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-float animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-[120px] opacity-10"></div>
      </div>

      <header className="relative sticky top-0 z-50 backdrop-blur-xl bg-white/10 dark:bg-black/30 border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-lg opacity-50"></div>
                <div className="relative bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-2.5 shadow-xl">
                  <Mic className="h-6 w-6 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                  AI Medical Transcription
                </h1>
                <p className="text-gray-300 text-sm mt-1 flex items-center gap-2">
                  <Sparkles className="h-3 w-3 text-purple-400" />
                  Intelligent speech-to-text with medical term correction
                  <Waves className="h-3 w-3 text-pink-400" />
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm">
                <div className={`h-2 w-2 rounded-full ${serverStatus === 'online' ? 'bg-green-400 animate-pulse' : serverStatus === 'offline' ? 'bg-red-400' : 'bg-yellow-400'}`}></div>
                <span className="text-xs text-gray-300">
                  {serverStatus === 'online' ? 'Connected' : serverStatus === 'offline' ? 'Offline' : 'Connecting...'}
                </span>
              </div>
              <button
                onClick={() => setIsDark(!isDark)}
                className="p-2 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all"
              >
                {isDark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-gray-300" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <AudioUploader 
              onProcess={handleProcessAudio}
              isLoading={isLoading}
              uploadProgress={uploadProgress}
            />
            <Features />
            
            <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-5 border border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-purple-500/20">
                    <Cpu className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Powered by</p>
                    <p className="text-sm font-semibold text-white">Groq Cloud Whisper</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-green-500/20">
                    <Shield className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Security</p>
                    <p className="text-sm font-semibold text-white">HIPAA Ready</p>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-pink-500/20">
                  <Brain className="h-5 w-5 text-pink-400" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {isLoading && <LoadingSpinner />}
            
            {transcription && !isLoading && (
              <TranscriptionResult data={transcription} />
            )}
            
            {!transcription && !isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="backdrop-blur-xl bg-white/5 rounded-2xl p-12 text-center border border-white/10"
              >
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                  <Zap className="h-10 w-10 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">Ready to Transcribe</h3>
                <p className="text-gray-400 max-w-sm mx-auto">
                  Upload a medical audio file or use your microphone to start AI-powered transcription
                </p>
                <div className="flex justify-center gap-2 mt-6">
                  <div className="px-2 py-1 rounded-full bg-white/5 text-xs text-gray-400">MP3</div>
                  <div className="px-2 py-1 rounded-full bg-white/5 text-xs text-gray-400">WAV</div>
                  <div className="px-2 py-1 rounded-full bg-white/5 text-xs text-gray-400">M4A</div>
                  <div className="px-2 py-1 rounded-full bg-white/5 text-xs text-gray-400">MP4</div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      <footer className="relative border-t border-white/10 mt-12 py-6 backdrop-blur-xl bg-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400 text-sm flex items-center justify-center gap-2">
            <Heart className="h-3 w-3 text-pink-400" />
            AI Medical Transcription System
            <Shield className="h-3 w-3 text-purple-400" />
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;