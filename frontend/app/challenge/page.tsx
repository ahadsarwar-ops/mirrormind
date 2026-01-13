'use client'

import Link from 'next/link'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { useApiCall } from '@/hooks/use-api'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

export default function ChallengePage() {
  const { data: session, status } = useSession()
  const { apiCall } = useApiCall()
  const [challengeStarted, setChallengeStarted] = useState(false)
  const [currentDay, setCurrentDay] = useState(1)
  const [challenge, setChallenge] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [dayPhotos, setDayPhotos] = useState<Record<number, string[]>>({})
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const hasLoadedOnceRef = useRef(false)
  const isRefreshingRef = useRef(false)

  const fetchChallengeData = useCallback(async () => {
    if (!session?.user?.email) return

    // Ensure state is cleared before fetching
    setChallenge(null)
    setChallengeStarted(false)
    setCurrentDay(1)
    setDayPhotos({})

    try {
      // Add cache busting to ensure fresh data
      const timestamp = Date.now()
      const data = await apiCall(`/api/challenge?_t=${timestamp}`, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'include',
      })
      if (data.success && data.challenge) {
        setChallenge(data.challenge)
        setChallengeStarted(true)
        setCurrentDay(data.challenge.currentDay || 1)
        
        // Fetch photos for the challenge
        if (data.challenge.photos) {
          const photosByDay: Record<number, string[]> = {}
          data.challenge.photos.forEach((photo: any) => {
            if (!photosByDay[photo.day]) {
              photosByDay[photo.day] = []
            }
            photosByDay[photo.day].push(photo.photoUrl)
          })
          setDayPhotos(photosByDay)
        }
      }
    } catch (error) {
      console.error('Failed to fetch challenge:', error)
    }
  }, [session?.user?.email, apiCall])

  useEffect(() => {
    // Wait for session to load
    if (status === 'loading') {
      return
    }
    
    // Clear any stale data FIRST before loading
    setChallenge(null)
    setChallengeStarted(false)
    setCurrentDay(1)
    setDayPhotos({})
    setUploadError(null)
    setLoading(true)
    
    // Skip if currently refreshing
    if (isRefreshingRef.current) {
      setLoading(false)
      return
    }
    
    // Only load if we haven't loaded yet OR if session just became available
    if (!session?.user?.email) {
      setLoading(false)
      return
    }
    
    if (!hasLoadedOnceRef.current) {
      hasLoadedOnceRef.current = true
      // Small delay to ensure state is cleared before loading
      setTimeout(() => {
        fetchChallengeData().finally(() => {
          setLoading(false)
        })
      }, 100)
    } else {
      setLoading(false)
    }
    // Only depend on session?.user?.email and status, not fetchChallengeData to prevent re-runs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.email, status])

  const handleRefresh = async () => {
    if (!session?.user?.email) {
      console.warn('⚠️ No session found, cannot refresh')
      return
    }
    
    // Clear all data immediately
    setChallenge(null)
    setChallengeStarted(false)
    setCurrentDay(1)
    setDayPhotos({})
    setUploadError(null)
    setRefreshing(true)
    
    // Clear any cached data
    if (typeof window !== 'undefined') {
      // Clear sessionStorage and localStorage
      sessionStorage.clear()
      localStorage.removeItem('challenge-data')
      localStorage.removeItem('challenge-cache')
    }
    
    // Small delay to show clearing effect, then reload page with cache busting
    setTimeout(() => {
      // Reload with cache busting parameter
      window.location.href = window.location.pathname + '?refresh=' + Date.now()
    }, 300)
  }

  // Clear success message after 5 seconds
  useEffect(() => {
    if (uploadSuccess) {
      const timer = setTimeout(() => {
        setUploadSuccess(false)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [uploadSuccess])

  const handleStartChallenge = async () => {
    // Check if session is still loading
    if (status === 'loading') {
      toast.info('Please wait', {
        description: 'Checking your session...',
      })
      return
    }

    // Check if user is authenticated
    if (!session?.user?.email) {
      toast.error('Sign in required', {
        description: 'Please sign in to start a challenge',
        action: {
          label: 'Sign In',
          onClick: () => {
            window.location.href = '/auth/signin'
          },
        },
      })
      return
    }

    try {
      const data = await apiCall('/api/challenge', { method: 'POST' })
      
      if (data.success) {
        setChallenge(data.challenge)
        setChallengeStarted(true)
        setCurrentDay(1)
        // Initialize photos if they exist
        if (data.challenge.photos) {
          const photosByDay: Record<number, string[]> = {}
          data.challenge.photos.forEach((photo: any) => {
            if (!photosByDay[photo.day]) {
              photosByDay[photo.day] = []
            }
            photosByDay[photo.day].push(photo.photoUrl)
          })
          setDayPhotos(photosByDay)
        }
        toast.success('Challenge started!', {
          description: 'Your 14-day glow challenge has begun',
        })
      } else {
        toast.error('Failed to start challenge', {
          description: data.error || 'Please try again',
          action: {
            label: 'Retry',
            onClick: handleStartChallenge,
          },
        })
      }
    } catch (error: any) {
      console.error('Failed to start challenge:', error)
      console.error('Error details:', {
        message: error?.message,
        name: error?.name,
        stack: error?.stack,
      })
      
      const errorMessage = error?.message || error?.error || 'Failed to start challenge'
      
      // Check if it's an authentication error
      if (errorMessage.includes('Unauthorized') || errorMessage.includes('401')) {
        toast.error('Session expired', {
          description: 'Please sign in again',
          action: {
            label: 'Sign In',
            onClick: () => {
              window.location.href = '/auth/signin'
            },
          },
        })
      } else {
        // Show detailed error message
        const detailedMessage = errorMessage.includes('Failed to create challenge')
          ? errorMessage
          : `Failed to start challenge: ${errorMessage}`
        toast.error('Challenge failed', {
          description: detailedMessage,
          action: {
            label: 'Retry',
            onClick: handleStartChallenge,
          },
        })
      }
    }
  }

  const handleUpdateProgress = async (day: number, tasks: any[]) => {
    if (!session?.user?.email) return

    try {
      const data = await apiCall('/api/challenge', {
        method: 'PATCH',
        body: JSON.stringify({ day, tasks }),
      })
      if (data.success) {
        setChallenge(data.challenge)
        // Update current day if needed
        if (data.challenge.currentDay !== currentDay) {
          setCurrentDay(data.challenge.currentDay)
        }
        
        // Check if challenge is now completed
        if (data.challenge.completed) {
          // Refresh to show results
          setTimeout(() => {
            window.location.reload()
          }, 500)
        }
      }
    } catch (error) {
      console.error('Failed to update progress:', error)
      toast.error('Failed to save progress', {
        description: 'Please try again',
        action: {
          label: 'Retry',
          onClick: () => handleUpdateProgress(day, tasks),
        },
      })
    }
  }

  const handleDayChange = async (newDay: number) => {
    if (!session?.user?.email || !challenge) return
    
    setCurrentDay(newDay)
    
    // Update backend with new current day
    try {
      const data = await apiCall('/api/challenge', {
        method: 'PATCH',
        body: JSON.stringify({ day: newDay }),
      })
      if (data.success) {
        setChallenge(data.challenge)
        // Update photos if they exist
        if (data.challenge.photos) {
          const photosByDay: Record<number, string[]> = {}
          data.challenge.photos.forEach((photo: any) => {
            if (!photosByDay[photo.day]) {
              photosByDay[photo.day] = []
            }
            photosByDay[photo.day].push(photo.photoUrl)
          })
          setDayPhotos(photosByDay)
        }
      }
    } catch (error) {
      console.error('Failed to update day:', error)
    }
  }

  const handleFileSelect = async (file: File) => {
    if (!session?.user?.email || !challenge) {
      setUploadError('Please sign in and start a challenge first')
      return
    }

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file')
      return
    }
    setUploadingPhoto(true)
    setUploadSuccess(false)
    setUploadError(null)

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewImage(reader.result as string)
    }
    reader.readAsDataURL(file)

    await uploadPhotoFile(file)
  }

  const uploadPhotoFile = async (file: File) => {
    try {
      // Upload the image file using Next.js API route
      const formData = new FormData()
      formData.append('image', file)
      
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include', // Include session cookies
      })

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to upload image')
      }

      const uploadData = await uploadResponse.json()
      
      if (!uploadData.success || !uploadData.imageUrl) {
        throw new Error('Invalid response from upload endpoint')
      }

      // Save photo URL to challenge
      
      const updateResponse = await apiCall('/api/challenge', {
        method: 'PATCH',
        body: JSON.stringify({
          day: currentDay,
          photoUrl: uploadData.imageUrl,
        }),
      })

      if (updateResponse.success) {
        // Update local state
        const newPhotos = { ...dayPhotos }
        if (!newPhotos[currentDay]) {
          newPhotos[currentDay] = []
        }
        newPhotos[currentDay].push(uploadData.imageUrl)
        setDayPhotos(newPhotos)
        setChallenge(updateResponse.challenge)
        setUploadSuccess(true)
        
        // Clear preview after a moment
        setTimeout(() => {
          setPreviewImage(null)
        }, 2000)
        
        // Scroll to show the uploaded photo
        setTimeout(() => {
          const photoSection = document.getElementById('uploaded-photos')
          if (photoSection) {
            photoSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
          }
        }, 300)
      } else {
        throw new Error(updateResponse.error || 'Failed to save photo to challenge')
      }
    } catch (error: any) {
      console.error('❌ Failed to upload photo:', error)
      setUploadError(error.message || 'Failed to upload photo. Please try again.')
      setPreviewImage(null)
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) {
      return
    }
    await handleFileSelect(e.target.files[0])
    // Reset file input
    e.target.value = ''
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      await handleFileSelect(file)
    } else {
      setUploadError('Please drop a valid image file')
    }
  }

  if (loading || status === 'loading') {
    return (
      <main className="min-h-screen bg-[#050505] py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-2 border-white/10 border-t-mind-violet mx-auto"></div>
            <p 
              className="mt-6 text-white/60 text-lg font-light"
             
            >
              Loading challenge...
            </p>
          </div>
        </div>
      </main>
    )
  }

  const challengeDays = [
    {
      day: 1,
      title: 'Cleanse & Hydrate',
      tasks: [
        'Use a gentle cleanser morning and night',
        'Apply hyaluronic acid serum',
        'Moisturize with a hydrating cream',
      ],
      tip: 'Start your day with a clean slate!',
    },
    {
      day: 2,
      title: 'Exfoliate & Protect',
      tasks: [
        'Gentle exfoliation (if suitable for your skin)',
        'Apply SPF 30+ sunscreen',
        'Evening: Use a calming serum',
      ],
      tip: 'Exfoliation helps reveal brighter skin underneath.',
    },
    {
      day: 3,
      title: 'Nourish & Repair',
      tasks: [
        'Morning: Vitamin C serum',
        'Evening: Retinol or niacinamide treatment',
        'Don\'t forget your moisturizer',
      ],
      tip: 'Nighttime is prime time for skin repair.',
    },
    {
      day: 4,
      title: 'Mask & Glow',
      tasks: [
        'Apply a hydrating face mask',
        'Take a progress selfie',
        'Share your glow on social media',
      ],
      tip: 'Masks provide an extra boost of hydration.',
    },
    {
      day: 5,
      title: 'Consistency Check',
      tasks: [
        'Review your routine so far',
        'Continue with your products',
        'Stay hydrated (drink water!)',
      ],
      tip: 'Consistency is key to seeing results.',
    },
    {
      day: 6,
      title: 'Deep Cleanse',
      tasks: [
        'Double cleanse in the evening',
        'Use a gentle scrub if needed',
        'Apply a nourishing overnight mask',
      ],
      tip: 'Deep cleansing helps remove buildup.',
    },
    {
      day: 7,
      title: 'Midpoint Check',
      tasks: [
        'Take a progress selfie',
        'Review your routine so far',
        'Adjust products if needed',
      ],
      tip: 'You\'re halfway there! Keep going!',
    },
    {
      day: 8,
      title: 'Advanced Hydration',
      tasks: [
        'Use a hydrating serum morning and night',
        'Apply a sheet mask',
        'Drink extra water today',
      ],
      tip: 'Deep hydration helps maintain your glow.',
    },
    {
      day: 9,
      title: 'Targeted Treatment',
      tasks: [
        'Focus on your main skin concern',
        'Use targeted treatment products',
        'Be gentle with your skin',
      ],
      tip: 'Targeted treatments work best on hydrated skin.',
    },
    {
      day: 10,
      title: 'Rest & Repair',
      tasks: [
        'Use gentle, calming products',
        'Avoid harsh exfoliants',
        'Get a good night\'s sleep',
      ],
      tip: 'Rest days are important for skin recovery.',
    },
    {
      day: 11,
      title: 'Brightening Boost',
      tasks: [
        'Apply vitamin C serum in the morning',
        'Use brightening products',
        'Protect with SPF',
      ],
      tip: 'Brightening ingredients work best with consistent use.',
    },
    {
      day: 12,
      title: 'Deep Nourishment',
      tasks: [
        'Use a nourishing face oil',
        'Apply overnight mask',
        'Massage your face gently',
      ],
      tip: 'Facial massage improves circulation and absorption.',
    },
    {
      day: 13,
      title: 'Final Prep',
      tasks: [
        'Complete all daily tasks',
        'Take a progress photo',
        'Prepare for final comparison',
      ],
      tip: 'You\'re almost at the finish line!',
    },
    {
      day: 14,
      title: 'Final Glow',
      tasks: [
        'Take your final selfie',
        'Compare Day 1 vs Day 14',
        'Share your transformation!',
      ],
      tip: 'Celebrate your amazing progress!',
    },
  ]

  if (!challengeStarted) {
    // Show sign-in prompt if user is not authenticated
    if (status === 'unauthenticated' || !session?.user?.email) {
    return (
      <>
      <main className="min-h-screen bg-[#050505]">
        {/* Hero Section - Dark Background */}
        <section className="bg-[#050505] py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
            {/* Hero Section */}
            <div className="text-center mb-12">
              <div className="inline-block mb-6">
                <div className="w-20 h-20 bg-mind-violet/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-mind-violet/30">
                  <svg className="w-10 h-10 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <h1 
                className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight"
               
              >
                14-Day Glow Challenge
              </h1>
              <p 
                className="text-lg text-white/60 max-w-3xl mx-auto mb-2 font-light"
               
              >
                Transform your skin in just one week with our personalized skincare challenge
              </p>
              <p 
                className="text-base text-white/50 max-w-2xl mx-auto font-light"
               
              >
                Track your progress, upload daily selfies, and see your transformation unfold
              </p>
            </div>

            <div className="luxury-card p-10 md:p-12 mb-8">
              <div className="text-center mb-10">
                <div className="w-28 h-28 bg-mind-violet/20 rounded-full flex items-center justify-center mx-auto mb-8 border border-mind-violet/30">
                  <svg className="w-14 h-14 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h2 
                  className="text-3xl font-bold text-white mb-4 tracking-tight"
                 
                >
                  Sign In Required
                </h2>
                <p 
                  className="text-lg text-white/60 mb-8 font-light"
                 
                >
                  Please sign in to start your 14-Day Glow Challenge
                </p>
                <Button 
                  href="/auth/signin" 
                  size="lg" 
                  className="bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl font-semibold tracking-wider uppercase"
                 
                >
                  Sign In to Start
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      </>
    )
    }

    return (
      <>
      <main className="min-h-screen bg-[#050505]">
        {/* Hero Section - Dark Background */}
        <section className="bg-[#050505] py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
            {/* Hero Section */}
            <div className="text-center mb-12">
              <div className="inline-block mb-6">
                <div className="w-20 h-20 bg-mind-violet/30 rounded-xl flex items-center justify-center mx-auto mb-4 border border-mind-violet/30">
                  <svg className="w-10 h-10 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <h1 
                className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight"
               
              >
                14-Day Glow Challenge
              </h1>
              <p 
                className="text-lg text-white/60 max-w-3xl mx-auto mb-2 font-light"
               
              >
                Transform your skin in just one week with our personalized skincare challenge
              </p>
              <p 
                className="text-base text-white/40 max-w-2xl mx-auto font-light"
               
              >
                Join thousands of users transforming their skin with our proven 14-day routine
              </p>
            </div>

            <div className="luxury-card p-10 md:p-12 mb-8">
              <div className="text-center mb-10">
                <div className="w-28 h-28 bg-mind-violet/20 rounded-full flex items-center justify-center mx-auto mb-8 border border-mind-violet/30">
                  <svg className="w-14 h-14 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 
                  className="text-3xl font-bold text-white mb-4 tracking-tight"
                 
                >
                  Ready to Glow?
                </h2>
                <p 
                  className="text-lg text-white/60 mb-10 font-light"
                 
                >
                  Join thousands of users transforming their skin with our proven 14-day routine
                </p>
              </div>

              <div className="space-y-6 mb-10">
                {[
                  { num: '1', title: 'Personalized Routine', desc: 'Get daily tasks tailored to your skin type and concerns' },
                  { num: '2', title: 'Track Progress', desc: 'Upload daily selfies and see your transformation unfold' },
                  { num: '3', title: 'Share & Inspire', desc: 'Join a community of beauty enthusiasts sharing their glow-up journey' },
                ].map((item, idx) => {
                  return (
                    <div key={idx} className="flex items-start gap-6 luxury-card p-6 hover:border-mind-violet/30 transition-all">
                      <div className="w-16 h-16 bg-mind-violet/20 rounded-xl flex items-center justify-center flex-shrink-0 border border-mind-violet/30">
                        <span 
                          className="font-bold text-2xl text-white"
                         
                        >
                          {item.num}
                        </span>
                      </div>
                      <div>
                        <h3 
                          className="text-xl font-bold text-white mb-2 tracking-tight"
                         
                        >
                          {item.title}
                        </h3>
                        <p 
                          className="text-white/60 leading-relaxed font-light"
                         
                        >
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <Button
                onClick={handleStartChallenge}
                disabled={!session?.user?.email}
                size="lg"
                className="w-full bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl font-semibold tracking-wider uppercase disabled:opacity-50"
               
              >
                {!session?.user?.email ? 'Please Sign In' : 'Start Challenge'}
              </Button>
            </div>

            <div className="luxury-card p-10">
              <h3 
                className="text-2xl font-bold text-white mb-6 tracking-tight"
               
              >
                What to Expect
              </h3>
              <ul className="space-y-4">
                {[
                  'Daily skincare tasks based on your skin analysis',
                  'Progress tracking with before/after comparisons',
                  'Product recommendations for each step',
                  'Community support and sharing features',
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-green-300 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                    </svg>
                    <span 
                      className="text-base text-white/80 font-light"
                     
                    >
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      </>
    )
  }

  const currentDayData = challengeDays[currentDay - 1]
  const challengeProgress = challenge?.progress ? (typeof challenge.progress === 'string' ? JSON.parse(challenge.progress) : challenge.progress) : {}
  const dayProgress = challengeProgress[`day${currentDay}`] || { completed: false, tasks: [] }
  const completedTasks = dayProgress.tasks?.map((t: any) => t.completed) || currentDayData.tasks.map(() => false)
  const progressPercentage = (currentDay / 14) * 100
  
  // Check if challenge is completed
  const isCompleted = challenge?.completed === true
  const completedDays = Object.values(challengeProgress).filter((d: any) => d && d.completed === true).length
  const totalDaysCompleted = completedDays || 0
  
  // Also check if all days are completed even if challenge.completed is not set
  const allDaysDone = Object.keys(challengeProgress).length === 14 && 
                      Object.keys(challengeProgress).every(key => {
                        const dayProg = challengeProgress[key]
                        return dayProg && dayProg.completed === true
                      })
  
  const showResults = isCompleted || allDaysDone

  // Show completion results if challenge is completed
  if (showResults) {
    const allPhotos: Record<number, string[]> = {}
    if (challenge?.photos) {
      challenge.photos.forEach((photo: any) => {
        if (!allPhotos[photo.day]) {
          allPhotos[photo.day] = []
        }
        allPhotos[photo.day].push(photo.photoUrl)
      })
    }

    return (
      <main className="min-h-screen bg-[#050505]">
        {/* Hero Section - Dark Background */}
        <section className="bg-[#050505] py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          {/* Completion Celebration */}
          <div className="luxury-card p-10 md:p-12 mb-8 text-center">
            <div className="w-24 h-24 bg-green-400/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-400/30">
              <svg className="w-12 h-12 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 
              className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight"
             
            >
              Challenge Complete! 🎉
            </h1>
            <p 
              className="text-lg text-white/60 mb-2 font-light"
             
            >
              Congratulations on completing your 14-Day Glow Challenge!
            </p>
            <p 
              className="text-base text-white/40 font-light"
             
            >
              You completed {totalDaysCompleted} out of 14 days
            </p>
          </div>

          {/* Results Summary */}
          <div className="luxury-card p-10 mb-8">
            <h2 
              className="text-2xl font-bold text-white mb-8 tracking-tight"
             
            >
              Your Challenge Results
            </h2>
            
            {/* Progress Overview */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="luxury-card p-8 border-green-400/30">
                <h3 
                  className="text-base font-semibold text-white/60 mb-3 tracking-wider uppercase"
                 
                >
                  Days Completed
                </h3>
                <div 
                  className="text-4xl font-bold text-white mb-4 tracking-tight"
                 
                >
                  {totalDaysCompleted}/14
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-green-400 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(totalDaysCompleted / 14) * 100}%` }}
                  />
                </div>
              </div>
              
              <div className="luxury-card p-8 border-mind-violet/30">
                <h3 
                  className="text-base font-semibold text-white/60 mb-3 tracking-wider uppercase"
                 
                >
                  Photos Uploaded
                </h3>
                <div 
                  className="text-4xl font-bold text-white mb-2 tracking-tight"
                 
                >
                  {challenge?.photos?.length || 0}
                </div>
                <p 
                  className="text-sm text-white/40 font-light"
                 
                >
                  Progress photos captured
                </p>
              </div>
            </div>

            {/* Day-by-Day Progress */}
            <div className="mb-8">
              <h3 
                className="text-xl font-bold text-white mb-4"
               
              >
                Day-by-Day Progress
              </h3>
              <div className="space-y-3">
                {challengeDays.map((day) => {
                  const dayProg = challengeProgress[`day${day.day}`] || { completed: false, tasks: [] }
                  const completedTasksCount = dayProg.tasks?.filter((t: any) => t.completed).length || 0
                  const totalTasks = day.tasks.length
                  
                  return (
                    <div
                      key={day.day}
                      className={`flex items-center gap-4 luxury-card p-5 transition-all ${
                        dayProg.completed
                          ? 'border-green-400/50'
                          : 'border-white/10'
                      }`}
                    >
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                          dayProg.completed
                            ? 'bg-green-400/20 text-green-300 border border-green-400/30'
                            : 'bg-white/10 text-white/60 border border-white/20'
                        }`}
                      >
                        {dayProg.completed ? (
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <span>{day.day}</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 
                          className="font-bold text-white text-lg"
                         
                        >
                          {day.title}
                        </h4>
                        <p 
                          className="text-sm text-white/60"
                         
                        >
                          {completedTasksCount}/{totalTasks} tasks completed
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Challenge Photos Gallery */}
            {Object.keys(allPhotos).length > 0 && (
              <div className="mb-8">
                <h3 
                  className="text-xl font-bold text-white mb-4"
                 
                >
                  Your Progress Photos
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(allPhotos).map(([day, photos]) => (
                    <div key={day} className="space-y-2">
                      <h4 className="text-sm font-semibold text-white/80">Day {day}</h4>
                      <div className="space-y-2">
                        {photos.map((photoUrl, idx) => {
                          const getImageUrl = (url: string) => {
                            if (url.startsWith('http://') || url.startsWith('https://')) return url
                            if (url.startsWith('/uploads')) return url
                            return `/uploads/${url}`
                          }
                          
                          const fullImageUrl = getImageUrl(photoUrl)
                          
                          return (
                            <div key={idx} className="relative group bg-[#1A1A1A] rounded-xl overflow-hidden shadow-md border border-white/10">
                              <img
                                src={fullImageUrl}
                                alt={`Day ${day} photo ${idx + 1}`}
                                className="w-full h-32 object-cover rounded-xl"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement
                                  target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="150"%3E%3Crect fill="%23e5e7eb" width="200" height="150"/%3E%3Ctext fill="%239ca3af" font-family="sans-serif" font-size="12" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage%3C/text%3E%3C/svg%3E'
                                }}
                              />
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button href="/dashboard" className="flex-1" size="lg">
                View Dashboard
              </Button>
              <Button
                variant="secondary"
                onClick={handleStartChallenge}
                className="flex-1"
                size="lg"
              >
                Start New Challenge
              </Button>
            </div>
          </div>
        </div>
        </section>
      </main>
    )
  }

  return (
    <>
      <main className="min-h-screen bg-[#050505]">
        {/* Hero Section - Dark Background */}
        <section className="bg-[#050505] py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        {/* Progress Header */}
        <div className="luxury-card p-8 mb-8">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1">
              <div className="flex justify-between items-center mb-3">
                <span 
                  className="text-sm font-semibold text-white/60 uppercase tracking-wider"
                 
                >
                  Day {currentDay} of 14
                </span>
                <span 
                  className="text-sm font-semibold text-white/60"
                 
                >
                  {Math.round(progressPercentage)}% Complete
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-mind-violet h-3 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="ml-4 p-2.5 rounded-xl bg-mind-violet/20 hover:bg-mind-violet/30 text-mind-violet-light transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center border border-mind-violet/30"
              title="Refresh challenge data"
            >
              {refreshing ? (
                <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              )}
            </button>
          </div>
          <h1 
            className="text-4xl md:text-5xl font-bold text-white mb-3"
           
          >
            {currentDayData.title}
          </h1>
          <p 
            className="text-lg text-white/60"
           
          >
            {currentDayData.tip}
          </p>
        </div>

        {/* Daily Tasks */}
        <div className="luxury-card p-8 mb-8">
          <h2 
            className="text-2xl font-bold text-white mb-6"
           
          >
            Today's Tasks
          </h2>
          <div className="space-y-4">
            {currentDayData.tasks.map((task, idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 luxury-card p-5 hover:border-mind-violet/30 transition-all"
              >
                <input
                  type="checkbox"
                  checked={completedTasks[idx]}
                  onChange={async (e) => {
                    const newTasks = [...completedTasks]
                    newTasks[idx] = e.target.checked
                    
                    // Update progress immediately
                    await handleUpdateProgress(currentDay, newTasks.map((completed, i) => ({
                      task: currentDayData.tasks[i],
                      completed,
                    })))
                    
                    // If all tasks for current day are completed, show a message
                    const allCompleted = newTasks.every(completed => completed === true)
                    if (allCompleted && currentDay < 14) {
                      setTimeout(() => {
                        if (confirm(`Great job! You completed Day ${currentDay}! Would you like to move to Day ${currentDay + 1}?`)) {
                          handleDayChange(currentDay + 1)
                        }
                      }, 500)
                    }
                  }}
                  className="mt-1 w-6 h-6 text-mind-violet rounded focus:ring-mind-violet focus:ring-2 cursor-pointer accent-mind-violet"
                />
                <span 
                  className={`flex-1 text-lg ${
                    completedTasks[idx] 
                      ? 'line-through text-white/40' 
                      : 'text-white/80'
                  }`}
                 
                >
                  {task}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Upload Progress Photo */}
        <div className="luxury-card p-8 mb-8">
          <h2 
            className="text-2xl font-bold text-white mb-6"
           
          >
            Progress Photo - Day {currentDay}
          </h2>
          
          {/* Success Message */}
          {uploadSuccess && (
            <div className="mb-6 p-4 bg-green-50 border-2 border-green-500 rounded-xl flex items-center gap-3 animate-slide-down">
              <svg className="w-6 h-6 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-green-800 font-semibold">Photo uploaded successfully! Your progress has been saved.</p>
            </div>
          )}

          {/* Error Message */}
          {uploadError && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-500 rounded-xl flex items-center gap-3 animate-slide-down">
              <svg className="w-6 h-6 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <p className="text-red-800 font-semibold">Upload failed</p>
                <p className="text-red-600 text-sm">{uploadError}</p>
              </div>
              <button
                onClick={() => setUploadError(null)}
                className="text-red-600 hover:text-red-800 smooth-transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Preview Image */}
          {previewImage && (
            <div className="mb-6">
              <h3 
                className="text-lg font-semibold text-white mb-3"
               
              >
                Preview
              </h3>
              <div className="relative rounded-xl overflow-hidden bg-[#1A1A1A] border-2 border-white/10 max-w-md mx-auto">
                <div className="aspect-square flex items-center justify-center p-8">
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-full h-full object-contain rounded-lg shadow-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Display existing photos */}
          {dayPhotos[currentDay] && dayPhotos[currentDay].length > 0 && (
            <div id="uploaded-photos" className="mb-6">
              <h3 
                className="text-lg font-semibold text-white mb-4"
               
              >
                Your Photos ({dayPhotos[currentDay].length})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {dayPhotos[currentDay].map((photoUrl, idx) => {
                  const getImageUrl = (url: string) => {
                    if (url.startsWith('http://') || url.startsWith('https://')) return url
                    if (url.startsWith('/uploads')) return url
                    return `/uploads/${url}`
                  }
                  
                  const fullImageUrl = getImageUrl(photoUrl)
                  
                  return (
                    <div key={idx} className="relative group bg-[#1A1A1A] rounded-xl overflow-hidden shadow-md border border-white/10">
                      <img
                        src={fullImageUrl}
                        alt={`Day ${currentDay} progress photo ${idx + 1}`}
                        className="w-full h-48 object-cover rounded-xl"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23e5e7eb" width="400" height="300"/%3E%3Ctext fill="%239ca3af" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage not available%3C/text%3E%3C/svg%3E'
                        }}
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 smooth-transition rounded-xl flex items-center justify-center">
                        <a
                          href={fullImageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="opacity-0 group-hover:opacity-100 smooth-transition text-white bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg"
                          onClick={(e) => e.stopPropagation()}
                        >
                          View Full Size
                        </a>
                      </div>
                      <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg">
                        Photo {idx + 1}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Upload area */}
          <div 
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
              uploadingPhoto 
                ? 'border-mind-violet bg-mind-violet/10 scale-[1.02]' 
                : uploadSuccess
                ? 'border-green-400 bg-green-400/10'
                : isDragging
                ? 'border-mind-violet bg-mind-violet/10 scale-[1.02]'
                : 'border-white/20 hover:border-mind-violet/50 hover:bg-white/5'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              id="photo-upload"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handlePhotoUpload}
              className="hidden"
              disabled={uploadingPhoto}
            />
            <label htmlFor="photo-upload" className={`cursor-pointer ${uploadingPhoto ? 'cursor-wait' : ''}`}>
              {uploadingPhoto ? (
                <div className="flex flex-col items-center">
                  <div className={`w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center transition-all bg-blue-600 scale-110`}>
                    <svg className="animate-spin h-12 w-12 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                  <p className="text-blue-600 font-semibold mb-4 text-lg">Uploading your photo...</p>
                </div>
              ) : (
                <>
                  <div className={`w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center transition-all ${
                    isDragging ? 'bg-blue-600 scale-110' : 'bg-blue-50'
                  }`}>
                    <svg className={`w-12 h-12 ${isDragging ? 'text-white' : 'text-blue-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <h3 
                    className="text-2xl font-bold text-white mb-3"
                   
                  >
                    {isDragging ? 'Drop your photo here' : dayPhotos[currentDay] && dayPhotos[currentDay].length > 0 
                      ? 'Upload another progress photo' 
                      : 'Upload your daily progress photo'}
                  </h3>
                  <p className="text-lg text-white/60 mb-8">
                    Drag and drop or click to browse
                  </p>
                  <Button
                    type="button"
                    onClick={() => document.getElementById('photo-upload')?.click()}
                    disabled={uploadingPhoto}
                    size="lg"
                    className="bg-mind-violet hover:bg-mind-violet-dark text-white"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    Choose Photo
                  </Button>
                  <p className="text-sm text-white/40 mt-6 flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Supported: JPG, PNG, WEBP (Max 10MB)
                  </p>
                </>
              )}
            </label>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mb-8">
          <Button
            variant="secondary"
            onClick={() => handleDayChange(Math.max(1, currentDay - 1))}
            disabled={currentDay === 1}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous Day
          </Button>
          {currentDay < 14 ? (
            <Button
              onClick={() => handleDayChange(Math.min(14, currentDay + 1))}
            >
              Next Day
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Button>
          ) : (
            <Button href="/dashboard">
              View Results
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Button>
          )}
        </div>

        {/* Challenge Timeline */}
        <div className="luxury-card p-8">
          <h2 
            className="text-2xl font-bold text-white mb-6"
           
          >
            Challenge Timeline
          </h2>
          <div className="space-y-4">
            {challengeDays.map((day) => (
              <div
                key={day.day}
                className={`flex items-center gap-4 p-5 rounded-xl transition-colors ${
                  day.day === currentDay
                    ? 'bg-mind-violet/20 border-2 border-mind-violet shadow-md'
                    : day.day < currentDay
                    ? 'bg-green-500/20 border-2 border-green-500/30'
                    : 'bg-white/5 border-2 border-white/10'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center font-bold shadow-md ${
                    day.day === currentDay
                      ? 'bg-mind-violet text-white'
                      : day.day < currentDay
                      ? 'bg-green-500 text-white'
                      : 'bg-white/10 text-white/60'
                  }`}
                >
                  {day.day < currentDay ? (
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    day.day
                  )}
                </div>
                <div className="flex-1">
                  <h3 
                    className="font-bold text-white text-lg"
                   
                  >
                    {day.title}
                  </h3>
                  <p 
                    className="text-sm text-white/60 mt-1"
                   
                  >
                    {day.tip}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
        </section>
      </main>
    </>
  )
}

