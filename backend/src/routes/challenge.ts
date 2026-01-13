import { Router, Request, Response } from 'express'
import connectDB from '../utils/mongodb'
import { User, Challenge, ChallengePhoto } from '../utils/models'

const router = Router()

const authenticate = async (req: Request, res: Response, next: any) => {
  const userEmail = req.headers['x-user-email'] as string || req.body.userEmail
  if (!userEmail) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  (req as any).userEmail = userEmail
  next()
}

router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    await connectDB()

    const userEmail = (req as any).userEmail
    const user = await User.findOne({ email: userEmail })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    const existingChallenge = await Challenge.findOne({
      userId: user._id,
      completed: false,
    }).lean() as any

    if (existingChallenge) {
      const photos = await ChallengePhoto.find({ challengeId: existingChallenge._id })
        .sort({ uploadedAt: -1 })
        .lean()

      return res.json({
        success: true,
        challenge: {
          id: existingChallenge._id.toString(),
          userId: existingChallenge.userId.toString(),
          startDate: existingChallenge.startDate,
          endDate: existingChallenge.endDate,
          currentDay: existingChallenge.currentDay,
          completed: existingChallenge.completed,
          progress: JSON.parse(existingChallenge.progress as string),
          createdAt: existingChallenge.createdAt,
          updatedAt: existingChallenge.updatedAt,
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

    const startDate = new Date()
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + 14)

    const challenge = await Challenge.create({
      userId: user._id,
      startDate,
      endDate,
      currentDay: 1,
      completed: false,
      progress: JSON.stringify({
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
      }),
    })

    const photos = await ChallengePhoto.find({ challengeId: challenge._id })
      .sort({ uploadedAt: -1 })
      .lean()

    res.json({
      success: true,
      challenge: {
        id: challenge._id.toString(),
        userId: challenge.userId.toString(),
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
    console.error('Create challenge error:', error)
    res.status(500).json({
      error: 'Failed to create challenge',
      details: error.message
    })
  }
})

router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    await connectDB()

    const userEmail = (req as any).userEmail
    const user = await User.findOne({ email: userEmail })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Get active challenge first
    let challenge = await Challenge.findOne({
      userId: user._id,
      completed: false,
    }).lean() as any

    // If no active challenge, get the most recent completed challenge
    if (!challenge) {
      challenge = await Challenge.findOne({
        userId: user._id,
        completed: true,
      })
        .sort({ endDate: -1 })
        .lean() as any
    }

    if (!challenge) {
      return res.json({
        success: true,
        challenge: null,
      })
    }

    const photos = await ChallengePhoto.find({ challengeId: challenge._id })
      .sort({ uploadedAt: -1 })
      .lean()

    res.json({
      success: true,
      challenge: {
        id: challenge._id.toString(),
        userId: challenge.userId.toString(),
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
    console.error('Get challenge error:', error)
    res.status(500).json({
      error: 'Failed to fetch challenge',
      details: error.message
    })
  }
})

// Get completed challenges
router.get('/completed', authenticate, async (req: Request, res: Response) => {
  try {
    await connectDB()

    const userEmail = (req as any).userEmail
    const user = await User.findOne({ email: userEmail })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    const challenges = await Challenge.find({
      userId: user._id,
      completed: true,
    })
      .sort({ endDate: -1 })
      .lean()

    const challengesWithPhotos = await Promise.all(
      challenges.map(async (challenge: any) => {
        const photos = await ChallengePhoto.find({ challengeId: challenge._id })
          .sort({ uploadedAt: -1 })
          .lean()
        return {
          id: challenge._id.toString(),
          userId: challenge.userId.toString(),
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
        }
      })
    )

    res.json({
      success: true,
      challenges: challengesWithPhotos,
    })
  } catch (error: any) {
    console.error('Get completed challenges error:', error)
    res.status(500).json({
      error: 'Failed to fetch completed challenges',
      details: error.message
    })
  }
})

router.patch('/', authenticate, async (req: Request, res: Response) => {
  try {
    await connectDB()

    const { day, tasks, photoUrl } = req.body
    const userEmail = (req as any).userEmail

    const user = await User.findOne({ email: userEmail })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Try to find active challenge first, but also allow updating completed challenges
    let challenge = await Challenge.findOne({
      userId: user._id,
      completed: false,
    })

    // If no active challenge, try to find the most recent challenge (completed or not)
    if (!challenge) {
      challenge = await Challenge.findOne({
        userId: user._id,
      })
        .sort({ createdAt: -1 })
    }

    if (!challenge) {
      return res.status(404).json({ error: 'No challenge found' })
    }

    const progress = JSON.parse(challenge.progress as string)
    
    // Update day progress if tasks are provided
    if (day && tasks && Array.isArray(tasks)) {
      const allTasksCompleted = tasks.length > 0 && tasks.every((t: any) => t.completed === true)
      progress[`day${day}`] = {
        completed: allTasksCompleted,
        tasks: tasks,
      }
    }

    // Save photo if provided
    if (photoUrl && day) {
      await ChallengePhoto.create({
        challengeId: challenge._id,
        day,
        photoUrl,
      })
    }

    // Check if all days are completed
    const allDaysCompleted = Object.keys(progress).every((key) => {
      const dayProgress = progress[key]
      return dayProgress && dayProgress.completed === true
    })

    // Update challenge
    challenge.currentDay = day || challenge.currentDay
    challenge.progress = JSON.stringify(progress)
    challenge.completed = allDaysCompleted
    if (allDaysCompleted && !challenge.completed) {
      challenge.endDate = new Date()
    }
    await challenge.save()

    const photos = await ChallengePhoto.find({ challengeId: challenge._id })
      .sort({ uploadedAt: -1 })
      .lean()

    console.log(`📊 Challenge update: Day ${day || challenge.currentDay}, Completed: ${allDaysCompleted}, All days done: ${allDaysCompleted}`)

    res.json({
      success: true,
      challenge: {
        id: challenge._id.toString(),
        userId: challenge.userId.toString(),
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
    res.status(500).json({
      error: 'Failed to update challenge',
      details: error.message
    })
  }
})

export default router
