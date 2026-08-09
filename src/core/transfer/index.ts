import { v4 as uuidv4 } from 'uuid'
import type { TransferOptions } from '../../types/transfer'
import type { TransferSession, FileTransferMeta, TransferChunk, TransferStatus } from '../../types/transfer'

export interface TransferManagerDeps {
  protocol?: string
  options?: Partial<TransferOptions>
}

export interface ChunkSender {
  send(data: ArrayBuffer): void
}

export interface TransferCallbacks {
  onProgress?: (currentFile: number, bytesTransferred: number, percentage: number) => void
  onStatusChange?: (status: TransferStatus) => void
  onComplete?: (session: TransferSession) => void
  onError?: (error: Error) => void
}

export function createTransferManager({ protocol: _protocol, options }: TransferManagerDeps) {
  const config: TransferOptions = {
    maxChunkSize: 256 * 1024,
    retryCount: 3,
    timeout: 30000,
    encryption: true,
    compression: true,
    ...options,
  }

  const sessions = new Map<string, TransferSession>()

  async function startSession(files: FileTransferMeta[]): Promise<TransferSession> {
    const session: TransferSession = {
      id: uuidv4(),
      status: 'pending',
      files,
      progress: {
        currentFile: 0,
        totalFiles: files.length,
        bytesTransferred: 0,
        totalBytes: files.reduce((acc, f) => acc + f.size, 0),
        percentage: 0,
      },
      startTime: new Date(),
    }
    sessions.set(session.id, session)
    return session
  }

  function getSession(sessionId: string): TransferSession | undefined {
    return sessions.get(sessionId)
  }

  function updateProgress(session: TransferSession, callback?: TransferCallbacks): void {
    const totalBytes = session.progress.totalBytes
    const percentage =
      totalBytes > 0
        ? Math.min(Math.round((session.progress.bytesTransferred / totalBytes) * 100), 100)
        : 0
    session.progress.percentage = percentage
    callback?.onProgress?.(
      session.progress.currentFile,
      session.progress.bytesTransferred,
      percentage,
    )
  }

  async function sendFile(
    session: TransferSession,
    readChunk: (offset: number, size: number) => Promise<ArrayBuffer>,
    sender: ChunkSender,
    callbacks?: TransferCallbacks,
  ): Promise<void> {
    const file = session.files[session.progress.currentFile]
    const chunkSize = config.maxChunkSize
    const totalChunks = Math.ceil(file.size / chunkSize)

    for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
      session.status = 'in-progress'
      callbacks?.onStatusChange?.('in-progress')

      const offset = chunkIndex * chunkSize
      const size = Math.min(chunkSize, file.size - offset)
      let data: ArrayBuffer | null = null
      let attempts = 0

      while (data === null && attempts <= config.retryCount) {
        try {
          data = await readChunk(offset, size)
        } catch {
          attempts++
          if (attempts > config.retryCount) {
            session.status = 'failed'
            session.error = `Failed to read chunk ${chunkIndex} of ${file.name}`
            callbacks?.onStatusChange?.('failed')
            callbacks?.onError?.(new Error(session.error))
            return
          }
        }
      }

      if (data === null) return

      sender.send(data)
      session.progress.bytesTransferred += data.byteLength
      session.progress.currentFile = session.progress.currentFile
      updateProgress(session, callbacks)
    }
  }

  async function runTransfer(
    files: FileTransferMeta[],
    readChunk: (offset: number, size: number) => Promise<ArrayBuffer>,
    sender: ChunkSender,
    callbacks?: TransferCallbacks,
  ): Promise<TransferSession> {
    const session = await startSession(files)
    callbacks?.onStatusChange?.('pending')

    for (let i = 0; i < files.length; i++) {
      session.progress.currentFile = i
      await sendFile(session, readChunk, sender, callbacks)
      if (session.status === 'failed') break
    }

    if (session.status !== 'failed') {
      session.status = 'completed'
      session.endTime = new Date()
      callbacks?.onStatusChange?.('completed')
      callbacks?.onComplete?.(session)
    }

    return session
  }

  function pauseSession(sessionId: string, callbacks?: TransferCallbacks): void {
    const session = sessions.get(sessionId)
    if (session && session.status === 'in-progress') {
      session.status = 'paused'
      callbacks?.onStatusChange?.('paused')
    }
  }

  function resumeSession(sessionId: string, callbacks?: TransferCallbacks): void {
    const session = sessions.get(sessionId)
    if (session && session.status === 'paused') {
      session.status = 'in-progress'
      callbacks?.onStatusChange?.('in-progress')
    }
  }

  function cancelSession(sessionId: string, callbacks?: TransferCallbacks): void {
    const session = sessions.get(sessionId)
    if (session) {
      session.status = 'cancelled'
      session.endTime = new Date()
      callbacks?.onStatusChange?.('cancelled')
    }
  }

  function buildChunk(sessionId: string, fileIndex: number, offset: number, data: ArrayBuffer, isLast: boolean): TransferChunk {
    return {
      sessionId,
      fileIndex,
      offset,
      data,
      checksum: '',
      isLast,
    }
  }

  return {
    startSession,
    getSession,
    runTransfer,
    pauseSession,
    resumeSession,
    cancelSession,
    buildChunk,
    sessions,
    config,
  }
}
