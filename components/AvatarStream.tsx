'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import StreamingAvatar, {
  AvatarQuality,
  StreamingEvents,
  TaskType,
} from '@heygen/streaming-avatar'
import { WAYNE_AVATAR_ID } from '@/lib/candidate'

interface AvatarStreamProps {
  onReady: (avatar: StreamingAvatar | null) => void
  onSpeakingChange: (isSpeaking: boolean) => void
  onError: (error: string) => void
  onFallbackMode: () => void
}

export default function AvatarStream({
  onReady,
  onSpeakingChange,
  onError,
  onFallbackMode,
}: AvatarStreamProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const avatarRef = useRef<StreamingAvatar | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadingText, setLoadingText] = useState('Initializing...')
  const [hasError, setHasError] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const mountedRef = useRef(true)
  const initStartedRef = useRef(false)
  
  // Store callbacks in refs to avoid stale closures
  const onReadyRef = useRef(onReady)
  const onSpeakingChangeRef = useRef(onSpeakingChange)
  const onErrorRef = useRef(onError)
  
  // Keep refs updated
  useEffect(() => {
    onReadyRef.current = onReady
    onSpeakingChangeRef.current = onSpeakingChange
    onErrorRef.current = onError
  }, [onReady, onSpeakingChange, onError])

  const initializeAvatar = useCallback(async () => {
    // Prevent double initialization (React Strict Mode)
    if (initStartedRef.current) {
      console.log('Init already started, skipping...')
      return
    }
    initStartedRef.current = true

    try {
      setLoadingText('Getting access token...')
      
      // Get HeyGen token
      const tokenResponse = await fetch('/api/heygen/token', { method: 'POST' })
      const tokenData = await tokenResponse.json()
      
      if (!mountedRef.current) return
      
      console.log('Token received successfully')
      
      if (tokenData.error) {
        throw new Error(tokenData.error)
      }

      if (!tokenData.token) {
        throw new Error('No token received from HeyGen API')
      }

      setLoadingText('Creating avatar session...')

      // Create streaming avatar instance
      const avatar = new StreamingAvatar({ token: tokenData.token })
      avatarRef.current = avatar

      // Set up event listeners
      avatar.on(StreamingEvents.STREAM_READY, (event) => {
        if (!mountedRef.current) return
        console.log('Stream ready!')
        if (videoRef.current && event.detail) {
          videoRef.current.srcObject = event.detail
          videoRef.current.play().catch((e) => {
            // Ignore autoplay errors
            console.log('Play error (likely autoplay restriction):', e.message)
          })
        }
        setIsLoading(false)
        setHasError(false)
        onReadyRef.current(avatar)
      })

      avatar.on(StreamingEvents.AVATAR_START_TALKING, () => {
        if (mountedRef.current) onSpeakingChangeRef.current(true)
      })

      avatar.on(StreamingEvents.AVATAR_STOP_TALKING, () => {
        if (mountedRef.current) onSpeakingChangeRef.current(false)
      })

      avatar.on(StreamingEvents.STREAM_DISCONNECTED, () => {
        console.log('Stream disconnected')
      })

      setLoadingText('Starting avatar stream...')

      console.log('Starting avatar with ID:', WAYNE_AVATAR_ID)

      // Start the avatar session - use avatar's default voice
      await avatar.createStartAvatar({
        quality: AvatarQuality.High,
        avatarName: WAYNE_AVATAR_ID,
        language: 'en',
        disableIdleTimeout: true,
      })

      if (!mountedRef.current) {
        // Component unmounted during init, clean up
        avatar.stopAvatar().catch(() => {})
        return
      }

      console.log('Avatar session created successfully')

    } catch (error: unknown) {
      if (!mountedRef.current) return
      
      console.error('Avatar initialization error:', error)
      
      let message = 'Failed to initialize avatar'
      if (error instanceof Error) {
        message = error.message
      } else if (typeof error === 'object' && error !== null && 'message' in error) {
        message = String((error as { message: unknown }).message)
      }
      
      setErrorMessage(message)
      setHasError(true)
      setIsLoading(false)
      onErrorRef.current(message)
      initStartedRef.current = false // Allow retry
    }
  }, []) // No deps - uses refs for callbacks

  const handleContinueWithoutAvatar = useCallback(() => {
    setHasError(false)
    setIsLoading(false)
    onFallbackMode()
  }, [onFallbackMode])

  const handleRetry = useCallback(async () => {
    initStartedRef.current = false
    setHasError(false)
    setIsLoading(true)
    setLoadingText('Cleaning up old sessions...')
    
    // Clean up any existing sessions before retrying
    try {
      await fetch('/api/heygen/stop-all', { method: 'POST' })
      await new Promise(r => setTimeout(r, 500))
    } catch (e) {
      console.log('Cleanup error:', e)
    }
    
    setLoadingText('Retrying...')
    initializeAvatar()
  }, [initializeAvatar])

  useEffect(() => {
    mountedRef.current = true
    // Don't reset initStartedRef here - that was causing re-initialization!
    
    // Small delay to avoid React Strict Mode double-mount issues
    const timer = setTimeout(() => {
      if (mountedRef.current && !initStartedRef.current) {
        initializeAvatar()
      }
    }, 100)

    return () => {
      mountedRef.current = false
      clearTimeout(timer)
      if (avatarRef.current) {
        avatarRef.current.stopAvatar().catch(() => {})
        avatarRef.current = null
      }
    }
  }, [initializeAvatar]) // Safe now - initializeAvatar has no deps

  return (
    <div className="relative w-full h-full">
      {/* Video element for avatar stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={false}
        className={`w-full h-full object-cover transition-opacity duration-500 ${
          isLoading || hasError ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Loading state */}
      {isLoading && !hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#1a1a2e] to-[#16213e]">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-meet-blue to-blue-600 flex items-center justify-center mb-4 pulse-speaking">
            <span className="text-3xl font-medium text-white">W</span>
          </div>
          <p className="text-meet-text font-medium mb-2">Wayne</p>
          <p className="text-meet-text-secondary text-sm">{loadingText}</p>
          <div className="mt-4 flex gap-1">
            <div className="w-2 h-2 rounded-full bg-meet-blue animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 rounded-full bg-meet-blue animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 rounded-full bg-meet-blue animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      )}

      {/* Error state */}
      {hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#1a1a2e] to-[#16213e] p-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-meet-blue to-blue-600 flex items-center justify-center mb-4">
            <span className="text-3xl font-medium text-white">W</span>
          </div>
          <p className="text-meet-text font-medium mb-2">Wayne</p>
          <p className="text-meet-red text-sm mb-4 text-center max-w-md">
            {errorMessage || 'Failed to connect to avatar service'}
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-meet-surface hover:bg-meet-hover rounded-lg text-meet-text text-sm transition-colors"
            >
              Retry
            </button>
            <button
              onClick={handleContinueWithoutAvatar}
              className="px-4 py-2 bg-meet-blue hover:bg-blue-400 rounded-lg text-meet-bg text-sm font-medium transition-colors"
            >
              Continue without avatar
            </button>
          </div>
        </div>
      )}

      {/* Name badge */}
      {!isLoading && !hasError && (
        <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-md px-3 py-1.5">
          <span className="text-meet-text text-sm font-medium">Wayne</span>
        </div>
      )}
    </div>
  )
}

// Export speak function type for parent component
export async function speakText(
  avatar: StreamingAvatar,
  text: string
): Promise<void> {
  try {
    await avatar.speak({
      text,
      taskType: TaskType.REPEAT,
    })
  } catch (error) {
    console.error('Speak error:', error)
    throw error
  }
}
