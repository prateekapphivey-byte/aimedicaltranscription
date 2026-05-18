import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const VoiceVisualizer = ({ isActive }) => {
  const bars = Array.from({ length: 20 }, (_, i) => i);

  return (
    <div className="flex items-center justify-center gap-0.5 h-16">
      {bars.map((i) => (
        <motion.div
          key={i}
          className="w-1 bg-gradient-to-t from-purple-500 to-pink-500 rounded-full"
          animate={{
            height: isActive ? [4, 30 + Math.random() * 20, 4] : 4,
          }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            delay: i * 0.03,
          }}
        />
      ))}
    </div>
  );
};

export default VoiceVisualizer;