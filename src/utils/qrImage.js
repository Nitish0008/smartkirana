const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB
const MAX_DIMENSION = 640

/**
 * Validates, resizes, and compresses an uploaded merchant QR image
 * onto a white background so it stays crisp, scannable, and compact
 * enough for offline localStorage persistence.
 */
export function processMerchantQrFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No image selected.'))
      return
    }
    if (!file.type || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, or WebP).'))
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error('Image is too large. Please upload an image under 5 MB.'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid or corrupted image file.'))
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Image processing is not supported on this device.'))
          return
        }

        // Solid white background keeps transparent PNG QR codes scannable
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)

        resolve(canvas.toDataURL('image/jpeg', 0.9))
      }
      img.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
  })
}
