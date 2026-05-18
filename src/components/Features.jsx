// src/components/Features.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Brain, FileText, Heart, Activity, Mic, Cpu } from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI-Powered', description: 'Advanced medical transcription', color: 'from-purple-500 to-pink-500' },
  { icon: Shield, title: 'HIPAA Compliant', description: 'Secure & private', color: 'from-blue-500 to-cyan-500' },
  { icon: Zap, title: 'Real-time', description: 'Fast processing', color: 'from-yellow-500 to-orange-500' },
  { icon: Heart, title: 'Medical Terms', description: 'Automatic correction', color: 'from-red-500 to-pink-500' },
  { icon: Activity, title: 'Condition Detection', description: 'Extracts medical conditions', color: 'from-green-500 to-teal-500' },
  { icon: FileText, title: 'Structured Output', description: 'Clean JSON format', color: 'from-indigo-500 to-purple-500' },
];

const Features = () => {
  return (
    <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-6 border border-white/10">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center">
        <Zap className="h-5 w-5 mr-2 text-purple-400" />
        Advanced Features
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center space-x-2 p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <div className={`p-1.5 rounded-lg bg-gradient-to-r ${feature.color} bg-opacity-20`}>
              <feature.icon className="h-3 w-3 text-white" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-300">{feature.title}</p>
              <p className="text-xs text-gray-500">{feature.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Features;