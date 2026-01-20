'use client'

import { useState } from 'react'

interface ControlBarProps {
  isMicOn: boolean
  onMicToggle: () => void
  onLeave: () => void
  isConnected: boolean
}

export default function ControlBar({
  isMicOn,
  onMicToggle,
  onLeave,
  isConnected,
}: ControlBarProps) {
  const [showTooltip, setShowTooltip] = useState<string | null>(null)

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-meet-bg/90 backdrop-blur-sm border-t border-meet-surface/30">
      <div className="flex items-center justify-center gap-4 py-4 px-6">
        {/* Mic Button */}
        <div className="relative">
          <button
            onClick={onMicToggle}
            onMouseEnter={() => setShowTooltip('mic')}
            onMouseLeave={() => setShowTooltip(null)}
            className={`control-btn ${
              isMicOn
                ? 'bg-meet-surface hover:bg-meet-hover'
                : 'bg-meet-red hover:bg-red-600'
            }`}
            disabled={!isConnected}
          >
            {isMicOn ? (
              <svg
                className="w-6 h-6 text-meet-text"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6 text-meet-text"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
                />
              </svg>
            )}
          </button>
          {showTooltip === 'mic' && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-meet-surface rounded text-xs text-meet-text whitespace-nowrap">
              {isMicOn ? 'Turn off microphone' : 'Turn on microphone'}
            </div>
          )}
        </div>

        {/* Camera Button (decorative for now) */}
        <div className="relative">
          <button
            onMouseEnter={() => setShowTooltip('camera')}
            onMouseLeave={() => setShowTooltip(null)}
            className="control-btn bg-meet-surface hover:bg-meet-hover opacity-50 cursor-not-allowed"
            disabled
          >
            <svg
              className="w-6 h-6 text-meet-text"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
          </button>
          {showTooltip === 'camera' && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-meet-surface rounded text-xs text-meet-text whitespace-nowrap">
              Camera (coming soon)
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-meet-surface/50 mx-2" />

        {/* Leave Button */}
        <div className="relative">
          <button
            onClick={onLeave}
            onMouseEnter={() => setShowTooltip('leave')}
            onMouseLeave={() => setShowTooltip(null)}
            className="control-btn danger px-6"
          >
            <svg
              className="w-6 h-6 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" transform="rotate(45 12 12)" />
            </svg>
          </button>
          {showTooltip === 'leave' && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-meet-surface rounded text-xs text-meet-text whitespace-nowrap">
              Leave interview
            </div>
          )}
        </div>
      </div>

      {/* Status indicator */}
      <div className="absolute left-6 bottom-4 flex items-center gap-2">
        <div
          className={`w-2 h-2 rounded-full ${
            isConnected ? 'bg-meet-green' : 'bg-meet-red'
          }`}
        />
        <span className="text-meet-text-secondary text-xs">
          {isConnected ? 'Connected' : 'Connecting...'}
        </span>
      </div>

      {/* Time */}
      <div className="absolute right-6 bottom-4 text-meet-text-secondary text-xs">
        Wayne Interview
      </div>
    </div>
  )
}


