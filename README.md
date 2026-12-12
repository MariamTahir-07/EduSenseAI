# EduSense AI - Early Emotional Learning Assistant

> AMD Developer Hackathon 2026 - Track 2: Video Captioning + Multimodal Video Understanding

AI-powered assistant that analyzes short classroom and home videos of children (30 seconds to 2 minutes) and provides emotional understanding, behaviour observations, early risk detection, and personalized recommendations for parents and teachers.

Live demo: [https://edusense-ai-one.vercel.app/](https://edusense-ai-one.vercel.app/)

Disclaimer: This application does not provide medical or psychological diagnosis. It offers AI-assisted early observations to help parents and teachers provide better support.

## Features

- Multimodal Video Analysis - Fireworks AI (Qwen3 Omni) analyzes video, facial expressions, body language, classroom interaction, and speech
- Track 2 Caption Styles - Formal, Sarcastic, Humorous-Tech, Humorous-Non-Tech captions via Fireworks LLM
- Emotional Analysis - 13 emotion categories with confidence scoring
- Personalized Recommendations - Teacher strategies, parent guidance, learning activities
- Progress Tracking - Charts for emotion distribution, confidence growth, participation
- PDF Reports - Downloadable emotional learning reports
- Voice Summary - AI-generated voice summary using browser speech synthesis
- Child Profiles - Store child info, concerns, and report history
- Demo Mode - Works without API key using sample analysis data

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, TailwindCSS, Framer Motion, Shadcn UI, Recharts |
| AI | Fireworks AI API - Qwen3 Omni (video), Qwen2.5-VL (vision fallback), Llama 3.3 (text) |
| Storage | Zustand + localStorage persistence |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Add your Fireworks API key to .env.local

# 3. Run development server
npm run dev
```

Open http://localhost:3000

## Sample Videos

Two short test clips are included under `public/sample-videos/` for judges to try the analysis flow without providing their own footage:

- `sample-happy-child.mp4` ([Google Drive](https://drive.google.com/file/d/1RYiFk09KEQ14VT_nRO5xsIWCJde0bdI1/view?usp=sharing)) - a child playing energetically; analyzes as a positive/thriving emotional state
- `sample-overwhelmed-child.mp4` ([Google Drive](https://drive.google.com/file/d/1vwvJDQ6gJPgYPJOYKdZgyLWcVJQj9una/view?usp=sharing)) - a child showing signs of distress; analyzes as a concerning emotional state

Download either file and upload it on the Upload Video page to see a full report end to end.

## Environment Variables

```env
FIREWORKS_API_KEY=your_key_here
FIREWORKS_VIDEO_MODEL=accounts/fireworks/models/qwen3-omni-30b-a3b-instruct
FIREWORKS_VISION_MODEL=accounts/fireworks/models/qwen2p5-vl-32b-instruct
FIREWORKS_TEXT_MODEL=accounts/fireworks/models/llama-v3p3-70b-instruct
FIREWORKS_VIDEO_DEPLOYMENT=  # Optional: dedicated deployment URL
```

Note: Video models require a [dedicated deployment](https://docs.fireworks.ai/guides/video-audio-inputs) on Fireworks AI. Without an API key, the app runs in demo mode.

## AI Pipeline

```
Upload Video (MP4/MOV/AVI, max 2 min)
    |
Extract Key Frames (client-side canvas)
    |
Speech Transcription (Fireworks Qwen3 Omni)
    |
Multimodal Analysis (Fireworks Video/Vision Model)
    |
Structured JSON Emotional Analysis
    |
Track 2 Caption Styling (4 styles via Fireworks LLM)
    |
Save Report + Display Dashboard
```

## Track 2 Compliance

Per hackathon Track 2 requirements, each video analysis generates captions in four styles:

1. Formal - Professional, direct description
2. Sarcastic - Playful, ironic tone
3. Humorous-Tech - Programming/AI-themed humor
4. Humorous-Non-Tech - General everyday humor

All captions are factually grounded in the observed scene summary - no hallucinated events.

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── dashboard/                  # Dashboard pages
│   │   ├── upload/                 # Video upload
│   │   ├── child-profile/          # Child management
│   │   ├── emotional-analysis/     # Emotion details
│   │   ├── recommendations/       # Learning activities
│   │   ├── teacher-strategy/       # Teacher guidance
│   │   ├── parent-guide/           # Parent guidance
│   │   ├── progress/               # Analytics charts
│   │   ├── settings/               # App settings
│   │   └── reports/[id]/           # Full AI report
│   └── api/
│       ├── analyze/                # Fireworks video analysis
│       ├── transcribe/             # Speech transcription
│       └── voice-summary/          # Voice script generation
├── components/
│   ├── ui/                         # Shadcn-style components
│   ├── layout/                     # Sidebar, header, disclaimer
│   └── dashboard/                  # Charts, upload, reports
├── lib/
│   ├── fireworks.ts                # Fireworks AI integration
│   ├── prompts.ts                  # AI prompt templates
│   ├── analytics.ts                # Progress metrics
│   └── pdf.ts                      # PDF report generation
├── store/                          # Zustand state management
└── types/                          # TypeScript interfaces
```

## License

Built for AMD Developer Hackathon 2026.
