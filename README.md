# Voice-Powered Presentation Builder

A full-stack web application that converts voice to presentations using AI. Built with Next.js, MongoDB, Deepgram, and Google Gemini.

## Features

- 🎤 **Voice-to-Text**: Real-time speech recognition using Deepgram STT
- 🤖 **AI Processing**: Content generation with Google Gemini LLM  
- 🔊 **Text-to-Speech**: AI response playback using Deepgram TTS
- 💬 **Chat Interface**: Interactive conversation with AI
- 📊 **Dynamic Presentations**: Auto-generated slides with Tailwind CSS
- 🔄 **Version Control**: Create, update, and compare presentation versions
- 💾 **Data Persistence**: MongoDB storage for presentations and history
- 📱 **Responsive Design**: Works on desktop and mobile devices

## Setup Instructions

### 1. API Keys Setup

You'll need to obtain API keys from the following services:

#### Deepgram API Key
1. Go to [Deepgram Console](https://console.deepgram.com/)
2. Sign up or log in to your account
3. Navigate to "API Keys" section
4. Create a new API key
5. Copy the key (starts with something like `Token abcd1234...`)

#### Google Gemini API Key  
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API key"
4. Copy the generated key (starts with `AIza...`)

#### MongoDB Setup
Choose one of these options:

**Option A: MongoDB Atlas (Cloud - Recommended)**
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster
4. Get connection string (looks like `mongodb+srv://username:password@cluster.mongodb.net/dbname`)

**Option B: Local MongoDB**
1. Install MongoDB on your machine
2. Use connection string: `mongodb://localhost:27017/voice-presentation-builder`

### 2. Environment Variables

Create a `.env.local` file in the root directory and add your keys:

```env
# Deepgram API Key
DEEPGRAM_API_KEY=Token abcd1234efgh5678ijkl9012mnop3456qrst7890uvwx1234yz56

# Google Gemini API Key  
GOOGLE_GEMINI_API_KEY=AIzaSyABC123DEF456GHI789JKL012MNO345PQR678STU901VWX

# MongoDB Connection String
MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/voice-presentation-builder

# Next.js API URL (keep as is for local development)
NEXTAUTH_URL=http://localhost:3000
```

### 3. Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Usage Guide

### 1. Voice Recording
- Click the microphone button to start recording
- Speak clearly into your microphone
- Click stop to end recording
- View real-time transcription as you speak

### 2. AI Interaction  
- Send transcribed text or type messages manually
- AI will process your input and generate responses
- Listen to AI responses using text-to-speech
- View conversation history in the chat interface

### 3. Presentation Creation
- Ask AI to create presentations on any topic
- AI generates structured slides with HTML/CSS
- View presentations in full-screen mode
- Navigate between slides using arrow keys or buttons

### 4. Version Management
- Save presentation versions with custom names
- Switch between different versions
- Compare versions side-by-side
- Delete outdated versions

### 5. Data Persistence
- All presentations and versions are saved automatically
- Conversation history is maintained across sessions
- Access previous presentations anytime

## Project Structure

```
├── app/
│   ├── api/           # Next.js API routes
│   ├── components/    # React components  
│   ├── lib/          # Utilities and database
│   └── page.tsx      # Main page
├── types/            # TypeScript definitions
└── README.md         # This file
```

## Technologies Used

- **Frontend**: Next.js 13, React, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose ODM  
- **Speech Services**: Deepgram STT/TTS
- **AI**: Google Gemini LLM
- **Styling**: Tailwind CSS with custom components
- **Icons**: Lucide React

## Troubleshooting

### Common Issues

1. **Microphone not working**: 
   - Ensure browser has microphone permissions
   - Check if using HTTPS (required for some browsers)

2. **API key errors**:
   - Verify all API keys are correctly set in `.env.local`
   - Restart development server after changing environment variables

3. **Database connection issues**:
   - Check MongoDB connection string format
   - Ensure database is running (for local MongoDB)
   - Verify network access (for MongoDB Atlas)

4. **Audio playback issues**:
   - Check browser audio settings
   - Ensure speakers/headphones are connected

### Browser Compatibility

- Chrome 60+ (recommended)
- Firefox 55+  
- Safari 11+
- Edge 79+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your own applications.