import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { randomUUID } from 'crypto'

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
})

export async function uploadToS3(
  fileBuffer: Buffer,
  originalFilename: string,
  contentType: string
): Promise<string> {
  try {
    const bucketName = process.env.AWS_S3_BUCKET
    if (!bucketName) {
      throw new Error('AWS_S3_BUCKET environment variable is not set')
    }

    const fileExtension = originalFilename.split('.').pop()
    const fileName = `${randomUUID()}.${fileExtension}`

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: `uploads/${fileName}`,
      Body: fileBuffer,
      ContentType: contentType,
      ACL: 'public-read',
    })

    await s3Client.send(command)

    // Return the public URL
    const region = process.env.AWS_REGION || 'us-east-1'
    return `https://${bucketName}.s3.${region}.amazonaws.com/uploads/${fileName}`
  } catch (error) {
    console.error('S3 upload error:', error)
    throw error
  }
}

// Alternative: Cloudinary upload function
export async function uploadToCloudinary(
  fileBuffer: Buffer,
  originalFilename: string
): Promise<string> {
  // Implementation for Cloudinary if preferred
  // This is a placeholder
  throw new Error('Cloudinary not configured')
}

