import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import { User, Challenge, ChallengePhoto } from '@/lib/models'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    // Verify models are available
    if (!Challenge || !ChallengePhoto || !User) {
      console.error('❌ Models not properly initialized')
      throw new Error('Database models not available')
    }

    const user = await User.findOne({ email: session.user.email })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Check if user already has an active challenge
    const existingChallenge = await Challenge.findOne({
      userId: user._id,
      completed: false,
    }).lean()

    if (existingChallenge) {
      const challenge = Array.isArray(existingChallenge) ? existingChallenge[0] : existingChallenge
      if (!challenge || !challenge._id) {
        return NextResponse.json({ error: 'Challenge not found' }, { status: 404 })
      }
      
      const challengeId = challenge._id as any
      const photos = await ChallengePhoto.find({ challengeId })
        .sort({ uploadedAt: -1 })
        .lean()

      return NextResponse.json({
        success: true,
        challenge: {
          id: challengeId.toString(),
          userId: (challenge.userId as any).toString(),
          startDate: challenge.startDate,
          endDate: challenge.endDate,
          currentDay: challenge.currentDay,
          completed: challenge.completed,
          progress: typeof challenge.progress === 'string'
            ? JSON.parse(challenge.progress)
            : challenge.progress,
          createdAt: challenge.createdAt,
          updatedAt: challenge.updatedAt,
          photos: photos.map((p: any) => ({
            id: p._id.toString(),
            challengeId: p.challengeId.toString(),
            day: p.day,
            photoUrl: p.photoUrl,
            uploadedAt: p.uploadedAt,
          })),
        },
        message: 'You already have an active challenge',
      })
    }

    // Create new challenge (14 days)
    const startDate = new Date()
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + 14)

    const progressData = JSON.stringify({
      day1: { completed: false, tasks: [] },
      day2: { completed: false, tasks: [] },
      day3: { completed: false, tasks: [] },
      day4: { completed: false, tasks: [] },
      day5: { completed: false, tasks: [] },
      day6: { completed: false, tasks: [] },
      day7: { completed: false, tasks: [] },
      day8: { completed: false, tasks: [] },
      day9: { completed: false, tasks: [] },
      day10: { completed: false, tasks: [] },
      day11: { completed: false, tasks: [] },
      day12: { completed: false, tasks: [] },
      day13: { completed: false, tasks: [] },
      day14: { completed: false, tasks: [] },
    })

    // Validate data before creating
    if (!user._id) {
      throw new Error('User ID is missing')
    }

    console.log('Creating challenge with data:', {
      userId: user._id.toString(),
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      progressLength: progressData.length,
    })

    const challenge = await Challenge.create({
      userId: user._id,
      startDate,
      endDate,
      currentDay: 1,
      completed: false,
      progress: progressData,
    })

    const challengeId = (challenge._id as any).toString()
    console.log('Challenge created successfully:', challengeId)

    const photos = await ChallengePhoto.find({ challengeId: challenge._id as any })
      .sort({ uploadedAt: -1 })
      .lean()

    return NextResponse.json({
      success: true,
      challenge: {
        id: challengeId,
        userId: (challenge.userId as any).toString(),
        startDate: challenge.startDate,
        endDate: challenge.endDate,
        currentDay: challenge.currentDay,
        completed: challenge.completed,
        progress: typeof challenge.progress === 'string'
          ? JSON.parse(challenge.progress)
          : challenge.progress,
        createdAt: challenge.createdAt,
        updatedAt: challenge.updatedAt,
        photos: photos.map((p: any) => ({
          id: p._id.toString(),
          challengeId: p.challengeId.toString(),
          day: p.day,
          photoUrl: p.photoUrl,
          uploadedAt: p.uploadedAt,
        })),
      },
    })
  } catch (error: any) {
    console.error('❌ Create challenge error:', error)
    console.error('❌ Error name:', error?.name)
    console.error('❌ Error message:', error?.message)
    console.error('❌ Error stack:', error?.stack)
    
    // Handle specific Mongoose errors
    if (error?.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors || {}).map((err: any) => err.message)
      console.error('❌ Validation errors:', validationErrors)
      return NextResponse.json(
        { 
          error: 'Failed to create challenge', 
          details: `Validation error: ${validationErrors.join(', ')}`,
          validationErrors 
        },
        { status: 400 }
      )
    }
    
    if (error?.name === 'MongoServerError') {
      console.error('❌ MongoDB server error:', error.code, error.message)
      return NextResponse.json(
        { 
          error: 'Failed to create challenge', 
          details: `Database error: ${error.message}`,
          code: error.code 
        },
        { status: 500 }
      )
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to create challenge', 
        details: error?.message || 'Unknown error occurred',
        errorName: error?.name 
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    const user = await User.findOne({ email: session.user.email })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const challengeDoc = await Challenge.findOne({
      userId: user._id,
      completed: false,
    }).lean()

    if (!challengeDoc || Array.isArray(challengeDoc) || !challengeDoc._id) {
      return NextResponse.json({
        success: true,
        challenge: null,
      })
    }

    const challenge = challengeDoc as any
    const challengeId = challenge._id
    const photos = await ChallengePhoto.find({ challengeId })
      .sort({ uploadedAt: -1 })
      .lean()

    return NextResponse.json({
      success: true,
      challenge: {
        id: challengeId.toString(),
        userId: (challenge.userId as any).toString(),
        startDate: challenge.startDate,
        endDate: challenge.endDate,
        currentDay: challenge.currentDay,
        completed: challenge.completed,
        progress: typeof challenge.progress === 'string' 
          ? JSON.parse(challenge.progress) 
          : challenge.progress,
        createdAt: challenge.createdAt,
        updatedAt: challenge.updatedAt,
        photos: photos.map((p: any) => ({
          id: p._id.toString(),
          challengeId: p.challengeId.toString(),
          day: p.day,
          photoUrl: p.photoUrl,
          uploadedAt: p.uploadedAt,
        })),
      },
    })
  } catch (error: any) {
    console.error('Get challenge error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch challenge', details: error.message },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    const { day, tasks, photoUrl } = await request.json()

    const user = await User.findOne({ email: session.user.email })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const challenge = await Challenge.findOne({
      userId: user._id,
      completed: false,
    })

    if (!challenge) {
      return NextResponse.json(
        { error: 'No active challenge found' },
        { status: 404 }
      )
    }

    // Update progress
    const progress = typeof challenge.progress === 'string' 
      ? JSON.parse(challenge.progress) 
      : challenge.progress
      
    if (day && tasks) {
      progress[`day${day}`] = {
        completed: tasks.every((t: any) => t.completed),
        tasks,
      }
    }

    // Save photo if provided
    if (photoUrl && day) {
      await ChallengePhoto.create({
        challengeId: challenge._id as any,
        day,
        photoUrl,
      })
    }

    // Update challenge
    challenge.currentDay = day || challenge.currentDay
    challenge.progress = JSON.stringify(progress)
    challenge.completed = Object.values(progress).every((d: any) => d && d.completed === true)
    await challenge.save()

    const challengeId = challenge._id as any
    const photos = await ChallengePhoto.find({ challengeId })
      .sort({ uploadedAt: -1 })
      .lean()

    return NextResponse.json({
      success: true,
      challenge: {
        id: challengeId.toString(),
        userId: (challenge.userId as any).toString(),
        startDate: challenge.startDate,
        endDate: challenge.endDate,
        currentDay: challenge.currentDay,
        completed: challenge.completed,
        progress: JSON.parse(challenge.progress as string),
        createdAt: challenge.createdAt,
        updatedAt: challenge.updatedAt,
        photos: photos.map((p: any) => ({
          id: p._id.toString(),
          challengeId: p.challengeId.toString(),
          day: p.day,
          photoUrl: p.photoUrl,
          uploadedAt: p.uploadedAt,
        })),
      },
    })
  } catch (error: any) {
    console.error('Update challenge error:', error)
    return NextResponse.json(
      { error: 'Failed to update challenge', details: error.message },
      { status: 500 }
    )
  }
}
