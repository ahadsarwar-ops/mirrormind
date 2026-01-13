import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import { User, Analysis } from '@/lib/models'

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

    const { imageUrl, analysis } = await request.json()

    if (!imageUrl || !analysis) {
      return NextResponse.json(
        { error: 'Image URL and analysis data are required' },
        { status: 400 }
      )
    }

    // Get user
    const user = await User.findOne({ email: session.user.email })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Save analysis to database
    const savedAnalysis = await Analysis.create({
      userId: user._id,
      imageUrl,
      beautyScore: analysis.beautyScore,
      skinType: analysis.skinType,
      metrics: JSON.stringify(analysis.metrics),
      strengths: JSON.stringify(analysis.strengths),
      concerns: JSON.stringify(analysis.concerns),
      recommendations: JSON.stringify(analysis.recommendations),
      explanation: analysis.explanation,
    })

    return NextResponse.json({
      success: true,
      analysis: {
        id: savedAnalysis._id.toString(),
        userId: savedAnalysis.userId.toString(),
        imageUrl: savedAnalysis.imageUrl,
        beautyScore: savedAnalysis.beautyScore,
        skinType: savedAnalysis.skinType,
        metrics: savedAnalysis.metrics,
        strengths: savedAnalysis.strengths,
        concerns: savedAnalysis.concerns,
        recommendations: savedAnalysis.recommendations,
        explanation: savedAnalysis.explanation,
        createdAt: savedAnalysis.createdAt,
      },
    })
  } catch (error: any) {
    console.error('Save analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to save analysis', details: error.message },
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

    const { searchParams } = new URL(request.url)
    const analysisId = searchParams.get('id')

    const user = await User.findOne({ email: session.user.email })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    let query: any = { userId: user._id }
    if (analysisId) {
      query._id = analysisId
    }

    const analyses = await Analysis.find(query)
      .sort({ createdAt: -1 })
      .limit(analysisId ? 1 : 10)
      .lean()

    let result = analyses.map((a: any) => ({
      id: a._id.toString(),
      userId: a.userId.toString(),
      imageUrl: a.imageUrl,
      beautyScore: a.beautyScore,
      skinType: a.skinType,
      metrics: JSON.parse(a.metrics as string),
      strengths: JSON.parse(a.strengths as string),
      concerns: JSON.parse(a.concerns as string),
      recommendations: JSON.parse(a.recommendations as string),
      explanation: a.explanation,
      createdAt: a.createdAt,
    }))

    // If ID specified, filter to that analysis
    if (analysisId) {
      result = result.filter((a: any) => a.id === analysisId)
    }

    return NextResponse.json({
      success: true,
      analyses: result,
    })
  } catch (error: any) {
    console.error('Get analyses error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analyses', details: error.message },
      { status: 500 }
    )
  }
}

