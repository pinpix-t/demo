import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { interviewerSystemPrompt } from '@/lib/candidate'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export interface Message {
  role: 'user' | 'model'
  content: string
}

export async function POST(request: NextRequest) {
  try {
    const { conversationHistory, userMessage, isGreeting } = await request.json()

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.8,
        topP: 0.9,
        maxOutputTokens: 150,
      },
    })

    if (isGreeting) {
      const result = await model.generateContent([
        interviewerSystemPrompt,
        'Generate your opening greeting for the interview. Introduce yourself as Wayne, welcome the candidate Aamir, and ask your first question about their recent experience. Be warm and natural. Keep it to 3-4 sentences.',
      ])
      return NextResponse.json({ response: result.response.text() })
    }

    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: interviewerSystemPrompt }],
        },
        {
          role: 'model',
          parts: [
            {
              text: 'I understand. I am Wayne, a friendly HR interviewer. I will conduct this interview naturally and professionally, keeping my responses short and conversational.',
            },
          ],
        },
        ...(conversationHistory || []).map((msg: Message) => ({
          role: msg.role as 'user' | 'model',
          parts: [{ text: msg.content }],
        })),
      ],
    })

    const result = await chat.sendMessage(userMessage)
    const response = result.response.text()

    return NextResponse.json({ response })
  } catch (error) {
    console.error('Gemini error:', error)
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    )
  }
}

