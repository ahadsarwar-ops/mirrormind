'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import Button from '@/components/ui/Button'

export default function UploadPage() {
  const [image, setImage] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [textDescription, setTextDescription] = useState<string>('')
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      handleFileSelect(file)
    }
  }

  const handleFileSelect = (file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Invalid file type', {
        description: 'Please upload an image file (JPG, PNG, or WEBP)',
      })
      return
    }
    
    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large', {
        description: 'Please upload an image smaller than 10MB',
      })
      return
    }
    
    const reader = new FileReader()
    reader.onloadend = () => {
      setImage(reader.result as string)
      toast.success('Image uploaded', {
        description: 'Ready to analyze',
        duration: 2000,
      })
    }
    reader.onerror = () => {
      toast.error('Upload failed', {
        description: 'Could not read the image file. Please try again.',
      })
    }
    reader.readAsDataURL(file)
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleAnalyze = async () => {
    if (!image) return
    
    setIsAnalyzing(true)
    try {
      let blob: Blob
      let fileName = 'selfie.jpg'
      let mimeType = 'image/jpeg'
      
      if (image.startsWith('data:')) {
        const mimeMatch = image.match(/data:image\/(\w+);/)
        if (mimeMatch) {
          const ext = mimeMatch[1]
          mimeType = `image/${ext}`
          fileName = `selfie.${ext === 'jpeg' ? 'jpg' : ext}`
        }
        
        try {
          const response = await fetch(image)
          blob = await response.blob()
        } catch (fetchError) {
          const base64Data = image.split(',')[1]
          const byteCharacters = atob(base64Data)
          const byteNumbers = new Array(byteCharacters.length)
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i)
          }
          const byteArray = new Uint8Array(byteNumbers)
          blob = new Blob([byteArray], { type: mimeType })
        }
      } else {
        const response = await fetch(image)
        blob = await response.blob()
      }
      
      if (!blob || blob.size === 0) {
        throw new Error('Failed to create image blob. The image file may be corrupted.')
      }
      
      const formData = new FormData()
      formData.append('image', blob, fileName)
      
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      
      if (!uploadRes.ok) {
        const errorData = await uploadRes.json().catch(() => ({}))
        const errorMessage = errorData.details || errorData.error || 'Failed to upload image'
        const errorInfo = errorData.errorName ? ` (${errorData.errorName})` : ''
        throw new Error(`${errorMessage}${errorInfo}`)
      }
      
      const uploadData = await uploadRes.json()
      const imageUrl = uploadData.imageUrl

      if (!imageUrl) {
        throw new Error('No image URL returned from upload')
      }

      const analyzeFormData = new FormData()
      analyzeFormData.append('image', blob, fileName)
      analyzeFormData.append('imageUrl', imageUrl)
      // Add text description if provided
      if (textDescription && textDescription.trim()) {
        analyzeFormData.append('description', textDescription.trim())
        console.log('📝 Including text description in analysis:', textDescription.trim().substring(0, 50) + '...')
      }

      // Try Next.js API first
      let analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        body: analyzeFormData,
      })

      let analyzeData: any = null

      // If Next.js API fails, try backend API as fallback
      if (!analyzeRes.ok) {
        console.warn('⚠️ Next.js analyze API failed, trying backend API as fallback...')
        
        // Try to get error details from Next.js API
        let nextJsErrorData: any = {}
        try {
          nextJsErrorData = await analyzeRes.json()
          console.error('Next.js API error:', nextJsErrorData)
        } catch (e) {
          console.error('Could not parse Next.js API error response')
        }
        
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'
        
        try {
          // Create new FormData for backend
          const backendFormData = new FormData()
          backendFormData.append('image', blob, fileName)
          backendFormData.append('imageUrl', imageUrl)
          // Add text description if provided
          if (textDescription && textDescription.trim()) {
            backendFormData.append('description', textDescription.trim())
          }
          
          const backendRes = await fetch(`${backendUrl}/api/analyze`, {
            method: 'POST',
            body: backendFormData,
          })
          
          if (backendRes.ok) {
            analyzeData = await backendRes.json()
            console.log('✅ Backend API analysis successful')
          } else {
            // Both APIs failed - get error from backend
            let backendErrorData: any = {}
            try {
              backendErrorData = await backendRes.json()
              console.error('Backend API error:', backendErrorData)
            } catch (e) {
              console.error('Could not parse backend API error response')
            }
            
            // Use backend error if available, otherwise use Next.js error
            const errorData = backendErrorData.error || backendErrorData.details ? backendErrorData : nextJsErrorData
            const errorMessage = errorData.details || errorData.error || 'Failed to analyze image'
            const troubleshooting = errorData.troubleshooting || []
            
            // Build comprehensive error message
            let fullErrorMessage = errorMessage
            if (troubleshooting.length > 0) {
              fullErrorMessage += '\n\n' + troubleshooting.join('\n')
            }
            
            throw new Error(fullErrorMessage)
          }
        } catch (backendError: any) {
          // If backend fetch fails, use Next.js error
          const errorData = nextJsErrorData
          const errorMessage = errorData.details || errorData.error || backendError.message || 'Failed to analyze image'
          const troubleshooting = errorData.troubleshooting || []
          
          // Build comprehensive error message
          let fullErrorMessage = errorMessage
          if (troubleshooting.length > 0) {
            fullErrorMessage += '\n\n' + troubleshooting.join('\n')
          }
          
          throw new Error(fullErrorMessage)
        }
      } else {
        // Next.js API succeeded
        analyzeData = await analyzeRes.json()
      }

      if (!analyzeData || !analyzeData.analysis) {
        throw new Error('No analysis data returned from API')
      }
      
      const analysis = analyzeData.analysis

      let explanation = ''
      try {
        const explainRes = await fetch('/api/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ analysisData: analysis }),
          credentials: 'include',
        })
        if (explainRes.ok) {
          const explainData = await explainRes.json()
          explanation = explainData.explanation || ''
        }
      } catch (explainError) {
        console.log('Explanation generation failed:', explainError)
      }

      try {
        await fetch('/api/analyses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl, analysis: { ...analysis, explanation } }),
          credentials: 'include',
        })
      } catch (err) {
        console.log('Could not save analysis:', err)
      }

      sessionStorage.setItem('lastAnalysis', JSON.stringify({
        ...analysis,
        explanation,
        imageUrl,
        source: analyzeData.source || 'unknown',
        warning: analyzeData.warning || null,
        description: textDescription || null, // Store text description
      }))
      
      // Clear text description after successful analysis
      setTextDescription('')

      // Show success toast
      toast.success('Analysis complete', {
        description: 'Your skin analysis is ready!',
        duration: 3000,
      })

      router.push('/results')
    } catch (error: any) {
      console.error('❌ Analysis error:', error)
      let errorMessage = error.message || 'An unexpected error occurred. Please try again.'
      
      // Check if it's a quota error
      const isQuotaError = errorMessage.toLowerCase().includes('quota') || errorMessage.includes('429')
      
      // Format error message for toast
      let toastTitle = 'Analysis failed'
      let toastDescription = 'Please check your image and try again.'
      
      if (isQuotaError) {
        toastTitle = 'API Quota Exceeded'
        toastDescription = 'You have reached your free tier limit. Please wait 30-60 minutes or upgrade your plan.'
      } else if (errorMessage.includes('Invalid input') || errorMessage.includes('format')) {
        toastTitle = 'Invalid image'
        toastDescription = 'Please upload a valid image file (JPG, PNG, or WEBP).'
      } else if (errorMessage.includes('size') || errorMessage.includes('too large')) {
        toastTitle = 'Image too large'
        toastDescription = 'Please upload an image smaller than 10MB.'
      } else if (errorMessage.length > 0) {
        // Use first line of error as description if it's short enough
        const firstLine = errorMessage.split('\n')[0]
        if (firstLine.length < 100) {
          toastDescription = firstLine
        }
      }
      
      // Show error toast with retry action
      toast.error(toastTitle, {
        description: toastDescription,
        action: {
          label: 'Retry',
          onClick: () => {
            if (image) {
              handleAnalyze()
            }
          },
        },
        duration: 5000,
      })
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
      <main className="min-h-screen bg-[#050505] py-16 page-enter">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          {/* Header */}
          <div className="text-center mb-16 animate-fade-in-up">
            <div className="inline-block mb-8 animate-scale-in">
              <div className="w-16 h-16 bg-mind-violet/20 rounded-full flex items-center justify-center mx-auto border border-mind-violet/30 animate-float">
                <svg className="w-8 h-8 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <h1 
              className="text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight animate-fade-in-up"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              AI Skin Analysis
            </h1>
            <p 
              className="text-lg text-white/60 max-w-2xl mx-auto font-light animate-fade-in-up"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.02em' }}
            >
              Upload your selfie and get instant, personalized beauty insights powered by advanced AI
            </p>
          </div>

        {/* Upload Card */}
        <div className="luxury-card p-10 md:p-12 mb-10 animate-fade-in-up">
          {!image ? (
            <div
              className={`border-2 border-dashed rounded-xl p-16 md:p-20 text-center transition-all duration-300 ${
                isDragging
                  ? 'border-mind-violet bg-mind-violet/10'
                  : 'border-white/20 hover:border-mind-violet/50 hover:bg-white/5'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className={`w-20 h-20 mx-auto mb-10 rounded-full flex items-center justify-center transition-all border hover-scale-smooth ${
                isDragging ? 'bg-mind-violet/30 border-mind-violet/50 animate-pulse' : 'bg-mind-violet/20 border-mind-violet/30'
              }`}>
                <svg
                  className={`w-10 h-10 ${isDragging ? 'text-mind-violet-light' : 'text-mind-violet'}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <h3 
                className="text-2xl md:text-3xl font-semibold text-white mb-4 tracking-tight"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {isDragging ? 'Drop your photo here' : 'Drag and drop your photo'}
              </h3>
              <p 
                className="text-sm text-white/50 mb-6 font-light max-w-md mx-auto"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Upload your image, download for later, or add text descriptions to enhance your skin analysis
              </p>
              <p 
                className="text-base text-white/60 mb-10 font-light"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                or
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileInput}
              />
              <Button 
                size="lg" 
                onClick={() => fileInputRef.current?.click()}
                className="bg-mind-violet hover:bg-mind-violet-dark text-white border border-mind-violet hover:border-mind-violet-dark px-8 py-4 text-base font-semibold tracking-wider rounded-xl uppercase transition-all"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                <svg className="w-4 h-4 mr-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Browse Files
              </Button>
              <p 
                className="text-xs text-white/40 mt-10 flex items-center justify-center gap-2 font-light tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Supported formats: JPG, PNG, WEBP (Max 10MB)
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="relative rounded-xl overflow-hidden bg-[#1A1A1A] border border-white/10">
                <div className="aspect-square max-h-[500px] flex items-center justify-center p-10">
                  <img
                    src={image}
                    alt="Uploaded selfie"
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>
                <button
                  onClick={() => setImage(null)}
                  className="absolute top-6 right-6 bg-[#1A1A1A] rounded-full p-2.5 hover:bg-white/10 transition-all border border-white/10"
                  title="Remove image"
                >
                  <svg className="w-4 h-4 text-white/60 hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {/* Text Description Input */}
              <div className="space-y-2">
                <label 
                  htmlFor="text-description"
                  className="block text-sm font-semibold text-white/80 mb-2"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Add Text Description (Optional)
                  </span>
                </label>
                <textarea
                  id="text-description"
                  value={textDescription}
                  onChange={(e) => setTextDescription(e.target.value)}
                  placeholder="e.g., 'I have dry skin with occasional breakouts'"
                  rows={3}
                  maxLength={500}
                  className="w-full px-4 py-3 bg-[#1A1A1A] border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-mind-violet/50 focus:border-mind-violet/50 transition-all resize-none"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                />
                <div className="flex items-center justify-between mt-2">
                  <p className="text-xs text-white/40" style={{ fontFamily: 'Inter, sans-serif' }}>
                    Optional: Help us personalize your analysis
                  </p>
                  <p className="text-xs text-white/40" style={{ fontFamily: 'Inter, sans-serif' }}>
                    {textDescription.length}/500
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileInput}
                />
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="flex-1 border-2 border-white/20 text-white hover:bg-white/10 px-6 py-4 text-base font-semibold tracking-wider rounded-xl uppercase transition-all"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <svg className="w-4 h-4 mr-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Change Photo
                </Button>
                <div className="flex-1 space-y-3">
                  <Button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    size="lg"
                    className="w-full bg-mind-violet hover:bg-mind-violet-dark text-white px-8 py-4 text-base font-semibold tracking-wider rounded-xl uppercase transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    {isAnalyzing ? (
                      <>
                        <svg className="animate-spin h-4 w-4 mr-2 inline-block" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Analyzing Your Image...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Analyze Skin
                      </>
                    )}
                  </Button>
                  <p 
                    className="text-xs text-white/50 text-center font-light leading-relaxed"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    💡 You can <span className="text-mind-violet-light">upload</span> or <span className="text-mind-violet-light">download</span> images, and also <span className="text-mind-violet-light">insert text</span> descriptions for better analysis
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

          {/* Tips Section */}
          <div className="grid md:grid-cols-2 gap-8">
          <div className="luxury-card p-8 md:p-10 animate-fade-in-up">
            <div className="flex items-start gap-5">
              <div className="w-10 h-10 bg-mind-violet/20 rounded-full flex items-center justify-center flex-shrink-0 border border-mind-violet/30 hover-scale-smooth">
                <svg className="w-5 h-5 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 
                  className="text-xl font-semibold text-white mb-6 tracking-tight"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Tips for Best Results
                </h3>
                <ul className="space-y-4 text-white/60">
                  {[
                    'Use natural lighting or a well-lit room',
                    'Remove makeup or heavy filters for accurate analysis',
                    'Look directly at the camera with a neutral expression',
                    'Ensure your entire face is visible in the frame',
                  ].map((tip, idx) => (
                    <li key={idx} className={`flex items-start gap-3 animate-stagger-${idx + 1}`}>
                      <svg className="w-4 h-4 text-mind-violet-light mt-0.5 flex-shrink-0 hover-scale-smooth" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="font-light text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="luxury-card p-8 md:p-10 animate-fade-in-up">
            <div className="flex items-start gap-5">
              <div className="w-10 h-10 bg-mind-violet/20 rounded-full flex items-center justify-center flex-shrink-0 border border-mind-violet/30 hover-scale-smooth">
                <svg className="w-5 h-5 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h3 
                  className="text-xl font-semibold text-white mb-6 tracking-tight"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Privacy & Security
                </h3>
                <ul className="space-y-4 text-white/60">
                  {[
                    'Your photos are processed securely and never shared',
                    'AI analysis happens instantly on our secure servers',
                    'You can delete your data anytime from your dashboard',
                    '100% private - your beauty journey stays confidential',
                  ].map((item, idx) => (
                    <li key={idx} className={`flex items-start gap-3 animate-stagger-${idx + 1}`}>
                      <svg className="w-4 h-4 text-mind-violet-light mt-0.5 flex-shrink-0 hover-scale-smooth" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="font-light text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
