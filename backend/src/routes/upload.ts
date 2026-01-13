import { Router, Request, Response } from 'express'
import multer from 'multer'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { uploadToS3 } from '../utils/storage'

const router = Router()

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and WEBP are allowed.'))
    }
  },
})

router.post('/', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No image file provided'
      })
    }

    const file = req.file
    const buffer = file.buffer

    // Upload to S3 (or use local storage for development)
    let imageUrl: string
    if (process.env.AWS_S3_BUCKET) {
      imageUrl = await uploadToS3(buffer, file.originalname, file.mimetype)
    } else {
      // For development, save locally to backend/public/uploads ONLY
      // Backend should NOT save to frontend directory - keep them completely separate
      const filename = `${Date.now()}-${file.originalname}`
      
      // Save to backend/public/uploads directory (relative to backend/src/routes)
      const uploadDir = join(__dirname, '..', 'public', 'uploads')
      const fs = await import('fs/promises')
      
      // Ensure directory exists
      try {
        await fs.mkdir(uploadDir, { recursive: true })
      } catch (e) {
        // Directory might already exist
      }
      
      const uploadPath = join(uploadDir, filename)
      await writeFile(uploadPath, buffer)
      
      console.log(`📸 Image saved to backend: ${uploadPath}`)
      console.log(`🔗 Image URL: /uploads/${filename}`)
      // Return the full URL path that can be accessed via the backend server
      imageUrl = `/uploads/${filename}`
    }

    res.json({
      success: true,
      imageUrl,
    })
  } catch (error: any) {
    console.error('Image upload error:', error)
    res.status(500).json({
      error: 'Failed to upload image',
      details: error.message
    })
  }
})

export default router

