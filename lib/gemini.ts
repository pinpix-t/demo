import { GoogleGenerativeAI } from '@google/generative-ai'
import { interviewerSystemPrompt } from './candidate'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export interface Message {
  role: 'user' | 'model'
  content: string
}

export async function generateInterviewResponse(
  conversationHistory: Message[],
  userMessage: string
): Promise<string> {
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-2.0-flash',
    generationConfig: {
      temperature: 0.8,
      topP: 0.9,
      maxOutputTokens: 150,
    }
  })

  const chat = model.startChat({
    history: [
      {
        role: 'user',
        parts: [{ text: interviewerSystemPrompt }]
      },
      {
        role: 'model',
        parts: [{ text: 'I understand. I am Wayne, a friendly HR interviewer. I will conduct this interview naturally and professionally, keeping my responses short and conversational.' }]
      },
      ...conversationHistory.map(msg => ({
        role: msg.role as 'user' | 'model',
        parts: [{ text: msg.content }]
      }))
    ]
  })

  const result = await chat.sendMessage(userMessage)
  const response = result.response.text()
  
  return response
}

export async function getInitialGreeting(): Promise<string> {
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-2.0-flash',
    generationConfig: {
      temperature: 0.8,
      topP: 0.9,
      maxOutputTokens: 100,
    }
  })

  const result = await model.generateContent([
    interviewerSystemPrompt,
    'Generate your opening greeting for the interview. Be warm and natural. Keep it to 2-3 sentences max.'
  ])

  return result.response.text()
}

