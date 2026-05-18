# 🏥 AI Medical Transcription System

[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?logo=node.js)](https://nodejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Groq](https://img.shields.io/badge/Groq-Whisper-FF6B6B)](https://groq.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An intelligent medical transcription system that converts medical audio into clean, structured text with AI-powered speech recognition and automatic medical term correction.

## ✨ Features

### 🎤 Dual Input Methods
- **File Upload** - Upload MP3, WAV, M4A, MP4 audio files
- **Live Recording** - Record directly from microphone with real-time visualization

### 🧠 AI-Powered Processing
- **Speech-to-Text** - Powered by Groq Cloud Whisper API
- **Medical Term Correction** - Automatically fixes common medical spelling errors
- **Condition Extraction** - Detects and lists medical conditions from transcript
- **Confidence Scoring** - High/Medium/Low confidence indicators

### 🎨 Modern Interface
- **Dark/Light Theme** - Toggle between dark and light mode
- **Glass Morphism** - Modern blurred background effects
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Real-time Feedback** - Volume meter, recording timer, upload progress

### 📋 Output Features
- **Copy to Clipboard** - One-click copy of transcription
- **Download JSON** - Export results as structured JSON
- **Print Report** - Print formatted medical report
- **Metadata Display** - View processing details and corrections

## 🚀 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI Framework |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| React Dropzone | File upload |
| React Hot Toast | Notifications |
| Lucide React | Icons |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express.js | Web framework |
| Groq SDK | Whisper API integration |
| Multer | File upload handling |
| FFmpeg | Audio conversion |

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Groq API Key ([Get free key](https://console.groq.com))
- FFmpeg installed on system

## 🔧 Installation

### Clone Repository
```bash
git clone https://github.com/prateekapphivey-byte/aimedicaltranscription.git
cd aimedicaltranscription