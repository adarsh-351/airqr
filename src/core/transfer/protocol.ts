export interface FileMetaMessage {
  type: 'file-meta'
  files: Array<{
    id: string
    name: string
    size: number
    mimeType: string
  }>
}

export interface FileStartMessage {
  type: 'file-start'
  fileIndex: number
  name: string
  size: number
  mimeType: string
}

export interface FileEndMessage {
  type: 'file-end'
  fileIndex: number
}

export interface TransferReadyMessage {
  type: 'ready'
}

export interface TransferProgressMessage {
  type: 'progress'
  fileIndex: number
  bytesReceived: number
}

export interface TransferCompleteMessage {
  type: 'complete'
}

export type TransferMessage =
  | FileMetaMessage
  | FileStartMessage
  | FileEndMessage
  | TransferReadyMessage
  | TransferProgressMessage
  | TransferCompleteMessage

export function encodeMessage(message: TransferMessage): ArrayBuffer {
  const json = JSON.stringify(message)
  const encoder = new TextEncoder()
  return encoder.encode(json).buffer
}

export function decodeMessage(buffer: ArrayBuffer): TransferMessage | null {
  try {
    const decoder = new TextDecoder()
    const json = decoder.decode(buffer)
    return JSON.parse(json) as TransferMessage
  } catch {
    return null
  }
}
