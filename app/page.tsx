'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LobbyPage() {
  const router = useRouter()
  const [isJoining, setIsJoining] = useState(false)

  const handleJoin = () => {
    setIsJoining(true)
    router.push('/interview')
  }

  return (
    <div className="min-h-screen bg-meet-bg flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
            </svg>
          </div>
          <span className="text-xl font-medium text-meet-text">Wayne Interview</span>
        </div>
        <div className="text-meet-text-secondary text-sm">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-4xl w-full grid md:grid-cols-2 gap-12 items-center">
          {/* Left side - Preview */}
          <div className="relative">
            <div className="video-container aspect-video flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-meet-blue to-blue-600 flex items-center justify-center">
                  <span className="text-4xl font-medium text-white">W</span>
                </div>
                <p className="text-meet-text text-lg font-medium">Wayne</p>
                <p className="text-meet-text-secondary text-sm mt-1">Your AI Interviewer</p>
              </div>
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              <div className="w-3 h-3 rounded-full bg-meet-green animate-pulse"></div>
              <span className="text-meet-text-secondary text-xs">Ready to interview</span>
            </div>
          </div>

          {/* Right side - Join form */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-medium text-meet-text mb-2">
                Ready for your interview?
              </h1>
              <p className="text-meet-text-secondary">
                Wayne will conduct a professional interview based on your background and experience.
              </p>
            </div>

            <div className="bg-meet-surface/50 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-meet-surface flex items-center justify-center">
                  <svg className="w-5 h-5 text-meet-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <div>
                  <p className="text-meet-text text-sm font-medium">Microphone Required</p>
                  <p className="text-meet-text-secondary text-xs">Wayne will listen to your responses</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-meet-surface flex items-center justify-center">
                  <svg className="w-5 h-5 text-meet-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-meet-text text-sm font-medium">Candidate: Aamir Sattar</p>
                  <p className="text-meet-text-secondary text-xs">CV loaded and ready</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleJoin}
              disabled={isJoining}
              className="w-full py-4 px-6 rounded-full bg-meet-blue hover:bg-blue-400 text-meet-bg font-medium text-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isJoining ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Connecting...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
                  </svg>
                  Join Interview
                </>
              )}
            </button>

            <p className="text-meet-text-secondary text-xs text-center">
              By joining, you agree to be interviewed by Wayne, an AI-powered interviewer.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 text-center text-meet-text-secondary text-xs">
        Powered by HeyGen, Gemini & Deepgram
      </footer>
    </div>
  )
}


