import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Return the API key for client-side Deepgram connection
    // In production, you'd want to create a temporary key
    const apiKey = process.env.DEEPGRAM_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Deepgram API key not configured' },
        { status: 500 }
      )
    }

    return NextResponse.json({ apiKey })
  } catch (error) {
    console.error('Deepgram token error:', error)
    return NextResponse.json(
      { error: 'Failed to get Deepgram token' },
      { status: 500 }
    )
  }
}


