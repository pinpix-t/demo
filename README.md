# Wayne Interview Bot

An AI-powered interview experience where Wayne, a realistic avatar, conducts professional interviews with candidates in real-time.

## Features

- **Real-time AI Avatar**: Wayne speaks naturally using HeyGen's streaming avatar technology
- **Speech Recognition**: Deepgram captures candidate responses in real-time
- **Intelligent Conversation**: Gemini AI generates contextual interview questions based on the candidate's CV
- **Google Meet-style UI**: Clean, professional interface familiar to users

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Avatar**: HeyGen Streaming Avatar SDK
- **Speech-to-Text**: Deepgram WebSocket API
- **AI**: Google Gemini 1.5 Flash
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- API keys for HeyGen, Deepgram, and Gemini

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd interview-demo
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file with your API keys:
```env
HEYGEN_API_KEY=your_heygen_api_key
DEEPGRAM_API_KEY=your_deepgram_api_key
GEMINI_API_KEY=your_gemini_api_key
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

1. Push your code to GitHub

2. Connect your repository to Vercel

3. Add environment variables in Vercel dashboard:
   - `HEYGEN_API_KEY`
   - `DEEPGRAM_API_KEY`
   - `GEMINI_API_KEY`

4. Deploy!

## How It Works

1. **Candidate joins** the interview from the lobby page
2. **Wayne greets** the candidate and introduces himself
3. **Candidate speaks** - their audio is transcribed by Deepgram
4. **Gemini generates** Wayne's response based on conversation context and CV
5. **HeyGen streams** Wayne speaking the response in real-time
6. **Loop continues** until the interview concludes

## Customization

### Changing the Candidate CV

Edit `lib/candidate.ts` to update the candidate information and CV content.

### Modifying Wayne's Personality

Adjust the `interviewerSystemPrompt` in `lib/candidate.ts` to change Wayne's interview style.

### Using a Different Avatar

Change the `WAYNE_AVATAR_ID` in `lib/candidate.ts` to use a different HeyGen avatar.

## License

MIT


