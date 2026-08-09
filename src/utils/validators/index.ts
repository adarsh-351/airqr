export function isImageFile(filename: string): boolean {
  const ext = filename.split('.').pop()?.toLowerCase()
  return ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].includes(ext ?? '')
}

export function isVideoFile(filename: string): boolean {
  const ext = filename.split('.').pop()?.toLowerCase()
  return ['mp4', 'avi', 'mov', 'mkv', 'webm'].includes(ext ?? '')
}

export function isAudioFile(filename: string): boolean {
  const ext = filename.split('.').pop()?.toLowerCase()
  return ['mp3', 'wav', 'flac', 'aac', 'ogg'].includes(ext ?? '')
}

export function isDocumentFile(filename: string): boolean {
  const ext = filename.split('.').pop()?.toLowerCase()
  return ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'].includes(ext ?? '')
}

export function isValidFileName(name: string): boolean {
  return name.length > 0 && !/[\\/:*?"<>|]/.test(name)
}

export function isWithinSizeLimit(size: number, maxSize: number): boolean {
  return size <= maxSize
}

export function getFileCategory(filename: string): string {
  if (isImageFile(filename)) return 'image'
  if (isVideoFile(filename)) return 'video'
  if (isAudioFile(filename)) return 'audio'
  if (isDocumentFile(filename)) return 'document'
  return 'other'
}
