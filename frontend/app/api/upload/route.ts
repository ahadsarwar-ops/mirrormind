import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { uploadToS3 } from '@/lib/storage'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('image') as File | null
    
    if (!file) {
      return NextResponse.json(
        { error: 'No image file provided', details: 'Please select an image file' },
        { status: 400 }
      )
    }

    // Validate file type (more lenient - accept any image type)
    if (!file.type || !file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload an image file (JPEG, PNG, WEBP, etc.)', details: `Received type: ${file.type || 'unknown'}` },
        { status: 400 }
      )
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size exceeds 10MB limit.', details: `File size: ${(file.size / 1024 / 1024).toFixed(2)}MB` },
        { status: 400 }
      )
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: 'File is empty. Please select a valid image file.' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    let buffer: Buffer
    try {
      const bytes = await file.arrayBuffer()
      buffer = Buffer.from(bytes)
    } catch (bufferError: any) {
      throw new Error(`Failed to process image file: ${bufferError.message}`)
    }

    // Upload to S3 (or use local storage for development)
    let imageUrl: string = ''
    
    // Check if S3 is properly configured (bucket name AND credentials)
    const s3Bucket = process.env.AWS_S3_BUCKET
    const hasS3Bucket = !!(s3Bucket && 
                          s3Bucket !== 'your_aws_s3_bucket' &&
                          s3Bucket.trim() !== '')
    const hasS3Credentials = !!(process.env.AWS_ACCESS_KEY_ID && 
                               process.env.AWS_SECRET_ACCESS_KEY && 
                               process.env.AWS_ACCESS_KEY_ID !== 'your_aws_access_key' &&
                               process.env.AWS_SECRET_ACCESS_KEY !== 'your_aws_secret_key' &&
                               process.env.AWS_ACCESS_KEY_ID.trim() !== '' &&
                               process.env.AWS_SECRET_ACCESS_KEY.trim() !== '')
    let useS3 = hasS3Bucket && hasS3Credentials
    
    if (useS3) {
      try {
        imageUrl = await uploadToS3(buffer, file.name, file.type)
      } catch (s3Error: any) {
        // Fall through to local storage
        useS3 = false
      }
    }
    
    if (!useS3) {
      // For development, save locally
      const uploadsDir = join(process.cwd(), 'public', 'uploads')
      
      // Ensure uploads directory exists
      try {
        if (!existsSync(uploadsDir)) {
          await mkdir(uploadsDir, { recursive: true })
        }
      } catch (mkdirError: any) {
        throw new Error(`Failed to create uploads directory: ${mkdirError.message}`)
      }
      
      // Sanitize filename
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
      const filename = `${Date.now()}-${sanitizedName}`
      const filePath = join(uploadsDir, filename)
      
      try {
        await writeFile(filePath, buffer)
        imageUrl = `/uploads/${filename}`
      } catch (writeError: any) {
        throw new Error(`Failed to save image: ${writeError.message}. Path: ${filePath}`)
      }
    }
    return NextResponse.json({
      success: true,
      imageUrl: imageUrl || '',
    })
  } catch (error: any) {
    return NextResponse.json(
      { 
        error: 'Failed to upload image', 
        details: error.message || 'Unknown error occurred',
        errorName: error.name,
        errorCode: error.code,
      },
      { status: 500 }
    )
  }
}

