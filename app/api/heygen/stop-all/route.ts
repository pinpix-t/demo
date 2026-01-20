import { NextResponse } from 'next/server'

const HEYGEN_API_URL = 'https://api.heygen.com'

export async function POST() {
  try {
    // List all active sessions
    const listResponse = await fetch(`${HEYGEN_API_URL}/v1/streaming.list`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.HEYGEN_API_KEY || '',
      },
    })

    const listData = await listResponse.json()
    
    if (listData.data?.sessions?.length > 0) {
      // Stop each active session
      for (const session of listData.data.sessions) {
        await fetch(`${HEYGEN_API_URL}/v1/streaming.stop`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': process.env.HEYGEN_API_KEY || '',
          },
          body: JSON.stringify({ session_id: session.session_id }),
        })
        console.log(`Stopped session: ${session.session_id}`)
      }
    }

    return NextResponse.json({ 
      success: true, 
      stoppedCount: listData.data?.sessions?.length || 0 
    })
  } catch (error) {
    console.error('Error stopping sessions:', error)
    return NextResponse.json(
      { error: 'Failed to stop sessions' },
      { status: 500 }
    )
  }
}


