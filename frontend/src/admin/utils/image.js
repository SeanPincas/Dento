// Dish photos are shown at most ~400px wide, so they are scaled down and
// saved as WebP before uploading. If the browser can't convert the file, the
// original is uploaded instead.
const MAX_PHOTO_SIDE = 900
const WEBP_QUALITY = 0.82

export const toWebp = (file) => new Promise((resolve) => {
  const img = new Image()
  const src = URL.createObjectURL(file)
  img.onload = () => {
    const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    URL.revokeObjectURL(src)
    canvas.toBlob((blob) => {
      if (!blob || blob.type !== 'image/webp') return resolve(file)
      resolve(new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' }))
    }, 'image/webp', WEBP_QUALITY)
  }
  img.onerror = () => { URL.revokeObjectURL(src); resolve(file) }
  img.src = src
})
