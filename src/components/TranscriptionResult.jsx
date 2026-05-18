// src/components/TranscriptionResult.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Download, ChevronDown, ChevronUp, Activity, Heart, FileText, Brain, CheckCircle, AlertCircle, Share2, Printer } from 'lucide-react';
import toast from 'react-hot-toast';

const TranscriptionResult = ({ data }) => {
  const [showMetadata, setShowMetadata] = useState(false);
  const [copied, setCopied] = useState(false);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getConfidenceColor = (confidence) => {
    switch (confidence) {
      case 'high': return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      default: return 'text-red-400 bg-red-500/10 border-red-500/30';
    }
  };

  const getConfidenceIcon = (confidence) => {
    if (confidence === 'high') return <CheckCircle className="h-4 w-4" />;
    if (confidence === 'medium') return <AlertCircle className="h-4 w-4" />;
    return <AlertCircle className="h-4 w-4" />;
  };

  const handleCopy = async () => {
    const textToCopy = `🏥 MEDICAL TRANSCRIPTION RESULT\n\n📝 Transcript:\n${data.transcript}\n\n🏥 Detected Conditions:\n${data.conditions.join(', ') || 'None detected'}\n\n📊 Confidence Level: ${data.confidence.toUpperCase()}`;
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const content = {
      transcript: data.transcript,
      conditions: data.conditions,
      confidence: data.confidence,
      timestamp: new Date().toISOString(),
      metadata: data.metadata,
    };
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medical_transcription_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('JSON file downloaded!');
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head><title>Medical Transcription</title>
        <style>body{font-family:Arial;padding:40px;background:#0f0f0f;color:#fff}</style>
        </head>
        <body>
          <h1>Medical Transcription Report</h1>
          <h3>Transcript:</h3>
          <p>${data.transcript}</p>
          <h3>Detected Conditions:</h3>
          <p>${data.conditions.join(', ') || 'None'}</p>
          <h3>Confidence: ${data.confidence}</h3>
          <p><small>Generated on: ${new Date().toLocaleString()}</small></p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="backdrop-blur-xl bg-white/5 rounded-2xl p-6 border border-white/10 space-y-5"
    >
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-2">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">Transcription Result</h3>
            <p className="text-xs text-gray-400">AI-powered medical analysis</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleCopy} className="p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg transition-all">
            <Copy className="h-4 w-4" />
          </button>
          <button onClick={handleDownload} className="p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg transition-all">
            <Download className="h-4 w-4" />
          </button>
          <button onClick={handlePrint} className="p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg transition-all">
            <Printer className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center">
          <Activity className="h-3 w-3 mr-1" />
          Transcript
        </h4>
        <div className="bg-white/5 rounded-xl p-5 border border-white/10">
          <p className="text-gray-300 leading-relaxed">{data.transcript}</p>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center">
          <Heart className="h-3 w-3 mr-1" />
          Detected Medical Conditions
        </h4>
        <div className="flex flex-wrap gap-2">
          {data.conditions.length > 0 ? (
            data.conditions.map((condition, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="px-3 py-1.5 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 rounded-lg text-sm font-medium border border-purple-500/30"
              >
                {condition}
              </motion.span>
            ))
          ) : (
            <p className="text-gray-500 text-sm bg-white/5 rounded-lg p-3">No medical conditions detected</p>
          )}
        </div>
      </div>

      <div className={`flex items-center justify-between p-4 rounded-xl border ${getConfidenceColor(data.confidence)}`}>
        <div className="flex items-center space-x-3">
          {getConfidenceIcon(data.confidence)}
          <div>
            <p className="font-medium capitalize">{data.confidence} Confidence</p>
            <p className="text-xs opacity-75">AI transcription quality</p>
          </div>
        </div>
        {data.metadata?.mockMode && (
          <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">Mock Mode</span>
        )}
      </div>

      {data.metadata && (
        <div className="border-t border-white/10 pt-3">
          <button
            onClick={() => setShowMetadata(!showMetadata)}
            className="flex items-center justify-between w-full text-xs text-gray-400 hover:text-gray-300 transition-colors"
          >
            <span className="flex items-center">
              <Share2 className="h-3 w-3 mr-1" />
              Processing Details
            </span>
            {showMetadata ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
          
          <AnimatePresence>
            {showMetadata && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 text-xs text-gray-400 space-y-2 bg-white/5 rounded-lg p-4"
              >
                <div className="flex justify-between">
                  <span>Provider:</span>
                  <span className="font-medium text-purple-400">{data.metadata.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span>Corrections applied:</span>
                  <span>{data.metadata.correctionsMade}</span>
                </div>
                <div className="flex justify-between">
                  <span>Processed at:</span>
                  <span>{formatDate(data.metadata.processingTime)}</span>
                </div>
                {data.metadata.fileInfo && (
                  <div className="flex justify-between">
                    <span>File name:</span>
                    <span className="truncate max-w-[200px]">{data.metadata.fileInfo.originalName}</span>
                  </div>
                )}
                {data.metadata.source && (
                  <div className="flex justify-between">
                    <span>Source:</span>
                    <span className="capitalize">{data.metadata.source}</span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
};

export default TranscriptionResult;