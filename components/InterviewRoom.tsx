'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import StreamingAvatar, { TaskType } from '@heygen/streaming-avatar'
import AvatarStream from './AvatarStream'
import ControlBar from './ControlBar'
import Captions from './Captions'

interface Message {
  role: 'user' | 'model'
  content: string
}

export default function InterviewRoom() {
  const router = useRouter()
  const [isConnected, setIsConnected] = useState(false)
  const [isMicOn, setIsMicOn] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [currentCaption, setCurrentCaption] = useState('')
  const [captionSpeaker, setCaptionSpeaker] = useState<'wayne' | 'user'>('wayne')
  const [conversationHistory, setConversationHistory] = useState<Message[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [userTranscript, setUserTranscript] = useState('')
  const [isFallbackMode, setIsFallbackMode] = useState(false)

  const avatarRef = useRef<StreamingAvatar | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const socketRef = useRef<WebSocket | null>(null)
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const transcriptRef = useRef('')

  // Text-to-speech for fallback mode
  const speakWithTTS = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 1.0
      utterance.pitch = 1.0
      utterance.voice = speechSynthesis.getVoices().find(v => v.lang.startsWith('en')) || null
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      speechSynthesis.speak(utterance)
    }
  }, [])

  // Handle avatar ready
  const handleAvatarReady = useCallback(async (avatar: StreamingAvatar | null) => {
    avatarRef.current = avatar
    setIsConnected(true)

    // Get initial greeting from Gemini
    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isGreeting: true }),
      })
      const data = await response.json()

      if (data.response) {
        setCurrentCaption(data.response)
        setCaptionSpeaker('wayne')
        setConversationHistory([{ role: 'model', content: data.response }])

        // Make Wayne speak the greeting
        if (avatar) {
          // Wait a moment for session to stabilize
          await new Promise(resolve => setTimeout(resolve, 1000))
          try {
            await avatar.speak({
              text: data.response,
              taskType: TaskType.REPEAT,
            })
          } catch (speakError) {
            console.error('Failed to speak greeting:', speakError)
            // Fall back to browser TTS if avatar speak fails
            speakWithTTS(data.response)
          }
        } else if (isFallbackMode) {
          speakWithTTS(data.response)
        }
      }
    } catch (error) {
      console.error('Failed to get greeting:', error)
    }
  }, [isFallbackMode, speakWithTTS])

  // Handle fallback mode
  const handleFallbackMode = useCallback(async () => {
    setIsFallbackMode(true)
    setIsConnected(true)
    
    // Get initial greeting from Gemini for fallback mode
    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isGreeting: true }),
      })
      const data = await response.json()

      if (data.response) {
        setCurrentCaption(data.response)
        setCaptionSpeaker('wayne')
        setConversationHistory([{ role: 'model', content: data.response }])
        
        // Use browser TTS for fallback
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(data.response)
          utterance.rate = 1.0
          utterance.pitch = 1.0
          utterance.onstart = () => setIsSpeaking(true)
          utterance.onend = () => setIsSpeaking(false)
          speechSynthesis.speak(utterance)
        }
      }
    } catch (error) {
      console.error('Failed to get greeting:', error)
    }
  }, [])

  // Process user speech and get Wayne's response
  const processUserSpeech = useCallback(async (transcript: string) => {
    if (!transcript.trim() || isProcessing) return
    if (!avatarRef.current && !isFallbackMode) return

    setIsProcessing(true)
    setCurrentCaption(transcript)
    setCaptionSpeaker('user')

    // Add user message to history
    const updatedHistory = [...conversationHistory, { role: 'user' as const, content: transcript }]
    setConversationHistory(updatedHistory)

    try {
      // Get Wayne's response
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationHistory: updatedHistory,
          userMessage: transcript,
        }),
      })
      const data = await response.json()

      if (data.response) {
        // Update history with Wayne's response
        setConversationHistory([...updatedHistory, { role: 'model', content: data.response }])
        
        setCurrentCaption(data.response)
        setCaptionSpeaker('wayne')

        // Make Wayne speak
        if (avatarRef.current) {
          try {
            await avatarRef.current.speak({
              text: data.response,
              taskType: TaskType.REPEAT,
            })
          } catch (speakError) {
            console.error('Failed to speak response:', speakError)
            speakWithTTS(data.response)
          }
        } else if (isFallbackMode) {
          speakWithTTS(data.response)
        }
      }
    } catch (error) {
      console.error('Failed to get response:', error)
    } finally {
      setIsProcessing(false)
      setUserTranscript('')
      transcriptRef.current = ''
    }
  }, [conversationHistory, isProcessing, isFallbackMode, speakWithTTS])

  // Start Deepgram connection
  const startListening = useCallback(async () => {
    try {
      // Get Deepgram API key
      const tokenResponse = await fetch('/api/deepgram/token')
      const { apiKey } = await tokenResponse.json()

      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      // Create WebSocket connection to Deepgram
      console.log('Connecting to Deepgram with key:', apiKey ? 'key present' : 'NO KEY')
      
      const socket = new WebSocket(
        `wss://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true&interim_results=true&utterance_end_ms=1500&vad_events=true`,
        ['token', apiKey]
      )

      socketRef.current = socket

      socket.onopen = () => {
        console.log('Deepgram connected successfully!')
        
        // Create MediaRecorder to send audio
        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus',
        })
        mediaRecorderRef.current = mediaRecorder

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
            socket.send(event.data)
          }
        }

        mediaRecorder.start(250) // Send audio every 250ms
      }

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data)
        
        if (data.type === 'Results') {
          const transcript = data.channel?.alternatives?.[0]?.transcript || ''
          
          if (transcript) {
            // Update current transcript
            if (data.is_final) {
              transcriptRef.current += ' ' + transcript
              setUserTranscript(transcriptRef.current.trim())
              
              // Clear previous silence timeout
              if (silenceTimeoutRef.current) {
                clearTimeout(silenceTimeoutRef.current)
              }
              
              // Set new silence timeout - process after 1.5s of silence
              silenceTimeoutRef.current = setTimeout(() => {
                if (transcriptRef.current.trim()) {
                  processUserSpeech(transcriptRef.current.trim())
                }
              }, 1500)
            } else {
              // Show interim results
              setUserTranscript(transcriptRef.current + ' ' + transcript)
              setCurrentCaption(transcriptRef.current + ' ' + transcript)
              setCaptionSpeaker('user')
            }
          }
        }

        if (data.type === 'UtteranceEnd') {
          // User stopped speaking
          if (transcriptRef.current.trim()) {
            if (silenceTimeoutRef.current) {
              clearTimeout(silenceTimeoutRef.current)
            }
            processUserSpeech(transcriptRef.current.trim())
          }
        }
      }

      socket.onerror = (error) => {
        console.error('Deepgram error:', error)
      }

      socket.onclose = () => {
        console.log('Deepgram disconnected')
      }

      setIsMicOn(true)
    } catch (error) {
      console.error('Failed to start listening:', error)
    }
  }, [processUserSpeech])

  // Stop listening
  const stopListening = useCallback(() => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current = null
    }

    if (socketRef.current) {
      socketRef.current.close()
      socketRef.current = null
    }

    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current)
    }

    setIsMicOn(false)
  }, [])

  // Toggle microphone
  const handleMicToggle = useCallback(() => {
    if (isMicOn) {
      stopListening()
    } else {
      startListening()
    }
  }, [isMicOn, startListening, stopListening])

  // Leave interview
  const handleLeave = useCallback(() => {
    stopListening()
    if (avatarRef.current) {
      avatarRef.current.stopAvatar()
    }
    router.push('/')
  }, [router, stopListening])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening()
      if (avatarRef.current) {
        avatarRef.current.stopAvatar()
      }
    }
  }, [stopListening])

  return (
    <div className="relative w-full h-screen bg-meet-bg overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/50 to-transparent">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
            </svg>
          </div>
          <span className="text-meet-text font-medium">Wayne Interview</span>
          <span className="text-meet-text-secondary text-sm">• Now</span>
          {isFallbackMode && (
            <span className="text-xs bg-meet-surface px-2 py-0.5 rounded text-meet-text-secondary">
              Text Mode
            </span>
          )}
        </div>
        
        {/* Status indicators */}
        <div className="flex items-center gap-4">
          {isProcessing && (
            <div className="flex items-center gap-2 text-meet-text-secondary text-sm">
              <div className="w-2 h-2 rounded-full bg-meet-blue animate-pulse" />
              Wayne is thinking...
            </div>
          )}
          {isMicOn && !isProcessing && (
            <div className="flex items-center gap-2 text-meet-green text-sm">
              <div className="w-2 h-2 rounded-full bg-meet-green animate-pulse" />
              Listening...
            </div>
          )}
        </div>
      </div>

      {/* Main video area */}
      <div className="w-full h-full flex items-center justify-center p-4 pb-24">
        <div className="video-container w-full max-w-4xl aspect-video rounded-xl overflow-hidden shadow-2xl relative">
          {isFallbackMode ? (
            // Fallback mode - static avatar
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#1a1a2e] to-[#16213e]">
              <div className={`w-24 h-24 rounded-full bg-gradient-to-br from-meet-blue to-blue-600 flex items-center justify-center mb-4 ${isSpeaking ? 'pulse-speaking' : ''}`}>
                <span className="text-4xl font-medium text-white">W</span>
              </div>
              <p className="text-meet-text font-medium text-xl mb-1">Wayne</p>
              <p className="text-meet-text-secondary text-sm">AI Interviewer</p>
              {isSpeaking && (
                <div className="mt-4 flex gap-1">
                  <div className="w-1 h-4 bg-meet-blue rounded-full animate-pulse" />
                  <div className="w-1 h-6 bg-meet-blue rounded-full animate-pulse" style={{ animationDelay: '100ms' }} />
                  <div className="w-1 h-3 bg-meet-blue rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
                  <div className="w-1 h-5 bg-meet-blue rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                </div>
              )}
            </div>
          ) : (
            <AvatarStream
              onReady={handleAvatarReady}
              onSpeakingChange={setIsSpeaking}
              onError={(error) => console.error('Avatar error:', error)}
              onFallbackMode={handleFallbackMode}
            />
          )}

          {/* Speaking indicator */}
          {isSpeaking && !isFallbackMode && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1.5">
              <div className="flex gap-0.5">
                <div className="w-1 h-3 bg-meet-blue rounded-full animate-pulse" />
                <div className="w-1 h-4 bg-meet-blue rounded-full animate-pulse" style={{ animationDelay: '100ms' }} />
                <div className="w-1 h-2 bg-meet-blue rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
              </div>
              <span className="text-meet-text text-xs">Speaking</span>
            </div>
          )}

          {/* Name badge */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-md px-3 py-1.5">
            <span className="text-meet-text text-sm font-medium">Wayne</span>
          </div>
        </div>
      </div>

      {/* Self view (placeholder) */}
      <div className="absolute bottom-28 right-4 w-40 aspect-video rounded-lg overflow-hidden bg-meet-surface shadow-lg border border-meet-surface/50">
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 mx-auto rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <span className="text-sm font-medium text-white">A</span>
            </div>
            <p className="text-meet-text-secondary text-xs mt-1">Aamir</p>
          </div>
        </div>
        <div className="absolute bottom-2 left-2 text-meet-text text-xs bg-black/50 px-1.5 py-0.5 rounded">
          You
        </div>
      </div>

      {/* Captions */}
      <Captions
        text={currentCaption}
        speaker={captionSpeaker}
        isVisible={!!currentCaption}
      />

      {/* Control bar */}
      <ControlBar
        isMicOn={isMicOn}
        onMicToggle={handleMicToggle}
        onLeave={handleLeave}
        isConnected={isConnected}
      />
    </div>
  )
}
