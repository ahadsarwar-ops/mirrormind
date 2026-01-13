import { redirect } from 'next/navigation'

/**
 * MirrorScan Page
 * Redirects to /upload page (MirrorScan is the branding name for the upload/scan feature)
 */
export default function MirrorScanPage() {
  redirect('/upload')
}

