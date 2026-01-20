import StreamingAvatar, {
  AvatarQuality,
  StreamingEvents,
  TaskType,
  VoiceEmotion,
} from '@heygen/streaming-avatar'

export const HEYGEN_API_URL = 'https://api.heygen.com'

export interface HeyGenSession {
  sessionId: string
  accessToken: string
}

export async function createHeyGenToken(): Promise<string> {
  const response = await fetch(`${HEYGEN_API_URL}/v1/streaming.create_token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.HEYGEN_API_KEY || '',
    },
  })

  const data = await response.json()
  
  if (data.error) {
    throw new Error(data.error.message || 'Failed to create HeyGen token')
  }

  return data.data.token
}

export function createStreamingAvatar(token: string): StreamingAvatar {
  return new StreamingAvatar({ token })
}

export { StreamingAvatar, AvatarQuality, StreamingEvents, TaskType, VoiceEmotion }


