import type { DeviceInfo } from './device'

export interface FileTransferRequest {
  id: string
  sender: DeviceInfo
  files: FileTransferMeta[]
  message?: string
  createdAt: Date
  expiresAt: Date
}

export interface FileTransferMeta {
  id: string
  name: string
  size: number
  mimeType: string
  checksum: string
}

export interface TransferSession {
  id: string
  status: TransferStatus
  files: FileTransferMeta[]
  progress: TransferProgress
  startTime: Date
  endTime?: Date
  error?: string
}

export interface TransferProgress {
  currentFile: number
  totalFiles: number
  bytesTransferred: number
  totalBytes: number
  percentage: number
}

export type TransferStatus =
  | 'pending'
  | 'in-progress'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'cancelled'

export interface TransferChunk {
  sessionId: string
  fileIndex: number
  offset: number
  data: ArrayBuffer
  checksum: string
  isLast: boolean
}

export interface TransferOptions {
  maxChunkSize: number
  retryCount: number
  timeout: number
  encryption: boolean
  compression: boolean
}
