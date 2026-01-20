import { NextResponse } from 'next/server'

const HEYGEN_API_URL = 'https://api.heygen.com'

export async function POST() {
  try {
    const response = await fetch(`${HEYGEN_API_URL}/v1/streaming.create_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.HEYGEN_API_KEY || '',
      },
    })

    const data = await response.json()

    if (data.error) {
      return NextResponse.json(
        { error: data.error.message || 'Failed to create token' },
        { status: 400 }
      )
    }

    return NextResponse.json({ token: data.data.token })
  } catch (error) {
    console.error('HeyGen token error:', error)
    return NextResponse.json(
      { error: 'Failed to create HeyGen token' },
      { status: 500 }
    )
  }
}


