'use client'

import dynamic from 'next/dynamic'

// Dynamic import to avoid SSR issues with browser APIs
const InterviewRoom = dynamic(() => import('@/components/InterviewRoom'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-meet-bg flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-meet-blue to-blue-600 flex items-center justify-center mb-4 animate-pulse">
          <span className="text-2xl font-medium text-white">W</span>
        </div>
        <p className="text-meet-text font-medium">Loading interview room...</p>
        <p className="text-meet-text-secondary text-sm mt-1">Please wait</p>
      </div>
    </div>
  ),
})

export default function InterviewPage() {
  return <InterviewRoom />
}


