// src/components/LoadingSpinner.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { Mic, Activity } from 'lucide-react';

const LoadingSpinner = () => {
  return (
    <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-12 text-center border border-white/10">
      <div className="relative">
        <div className="animate-spin rounded-full h-20 w-20 border-4 border-purple-500/30 border-t-purple-500 mx-auto"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Mic className="h-8 w-8 text-purple-400 animate-pulse" />
        </div>
      </div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 space-y-2"
      >
        <p className="text-gray-300 font-medium">Processing your medical audio...</p>
        <p className="text-sm text-gray-500">AI is analyzing and transcribing</p>
        <div className="flex justify-center gap-1 mt-4">
          <Activity className="h-4 w-4 text-purple-400 animate-pulse" />
          <Activity className="h-4 w-4 text-purple-400 animate-pulse delay-100" />
          <Activity className="h-4 w-4 text-purple-400 animate-pulse delay-200" />
        </div>
      </motion.div>
    </div>
  );
};

export default LoadingSpinner;