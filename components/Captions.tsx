'use client'

interface CaptionsProps {
  text: string
  speaker: 'wayne' | 'user'
  isVisible: boolean
}

export default function Captions({ text, speaker, isVisible }: CaptionsProps) {
  if (!isVisible || !text) return null

  return (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 max-w-2xl w-full px-4">
      <div className="bg-black/70 backdrop-blur-sm rounded-lg px-4 py-3 animate-fade-in">
        <div className="flex items-start gap-3">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              speaker === 'wayne'
                ? 'bg-gradient-to-br from-meet-blue to-blue-600'
                : 'bg-gradient-to-br from-purple-500 to-pink-500'
            }`}
          >
            <span className="text-xs font-medium text-white">
              {speaker === 'wayne' ? 'W' : 'A'}
            </span>
          </div>
          <div>
            <p className="text-meet-text-secondary text-xs mb-1">
              {speaker === 'wayne' ? 'Wayne' : 'Aamir'}
            </p>
            <p className="text-meet-text caption-text leading-relaxed">{text}</p>
          </div>
        </div>
      </div>
    </div>
  )
}


