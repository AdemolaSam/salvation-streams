import { api, ApiError } from './api'

const MAX_SIDE = 1600

/**
 * Shrinks a photo and re-encodes it as JPEG. Phone photos are often over 5 MB, and
 * re-encoding also drops hidden details such as where the photo was taken.
 */
async function shrink(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new ApiError('That file could not be read as a photo. Use a JPEG, PNG or WebP image.')
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff' // JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  if (!blob) throw new ApiError('That photo could not be processed. Try a different one.')
  return blob
}

/** Uploads the chosen file and returns its image key. */
export async function uploadPhoto(file) {
  const { image_key } = await api.create('images', await shrink(file))
  return image_key
}
