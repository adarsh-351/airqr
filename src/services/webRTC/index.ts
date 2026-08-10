import { ConnectionState, TransferProtocol } from '../../types'

const STUN_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
}

export interface WebRTCService {
  createOffer(deviceId: string): Promise<RTCSessionDescriptionInit>
  createAnswer(offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit>
  setRemoteDescription(description: RTCSessionDescriptionInit): Promise<void>
  addIceCandidate(candidate: RTCIceCandidateInit): Promise<void>
  sendChunk(data: ArrayBuffer): void
  onMessage(callback: (data: ArrayBuffer) => void): () => void
  onConnectionStateChange(callback: (state: ConnectionState) => void): () => void
  getConnectionState(): ConnectionState
  disconnect(): void
  getLocalDescription(): RTCSessionDescriptionInit | null
  getIceCandidates(): RTCIceCandidateInit[]
}

export function createWebRTCService(): WebRTCService {
  let peerConnection: RTCPeerConnection | null = null
  let dataChannel: RTCDataChannel | null = null
  const state: ConnectionState = {
    deviceId: null,
    status: 'disconnected',
    protocol: 'webrtc' as TransferProtocol,
    latency: null,
    connectedAt: null,
  }
  const messageListeners = new Set<(data: ArrayBuffer) => void>()
  const stateListeners = new Set<(state: ConnectionState) => void>()
  const iceCandidates: RTCIceCandidateInit[] = []

  function notifyState() {
    stateListeners.forEach(cb => cb({ ...state }))
  }

  function setupDataChannel(channel: RTCDataChannel) {
    dataChannel = channel
    channel.binaryType = 'arraybuffer'
    channel.onopen = () => {
      state.status = 'connected'
      state.connectedAt = new Date()
      notifyState()
    }
    channel.onclose = () => {
      state.status = 'disconnected'
      notifyState()
    }
    channel.onerror = () => {
      state.status = 'error'
      notifyState()
    }
    channel.onmessage = (event: MessageEvent) => {
      messageListeners.forEach(cb => cb(event.data as ArrayBuffer))
    }
  }

  return {
    async createOffer(deviceId: string): Promise<RTCSessionDescriptionInit> {
      state.deviceId = deviceId
      state.status = 'connecting'
      notifyState()

      peerConnection = new RTCPeerConnection(STUN_SERVERS)

      peerConnection.onconnectionstatechange = () => {
        if (peerConnection?.connectionState === 'connected') {
          state.status = 'connected'
          state.connectedAt = new Date()
        } else if (
          peerConnection?.connectionState === 'failed' ||
          peerConnection?.connectionState === 'disconnected'
        ) {
          state.status = 'error'
        }
        notifyState()
      }

      peerConnection.oniceconnectionstatechange = () => {
        if (peerConnection?.iceConnectionState === 'failed') {
          state.status = 'error'
          notifyState()
        }
      }

      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          iceCandidates.push(event.candidate.toJSON())
        }
      }

      const channel = peerConnection.createDataChannel('airqr-transfer', {
        ordered: true,
      })
      setupDataChannel(channel)

      const offer = await peerConnection.createOffer()
      await peerConnection.setLocalDescription(offer)
      return offer
    },

    async createAnswer(offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
      state.status = 'connecting'
      notifyState()

      peerConnection = new RTCPeerConnection(STUN_SERVERS)

      peerConnection.onconnectionstatechange = () => {
        if (peerConnection?.connectionState === 'connected') {
          state.status = 'connected'
          state.connectedAt = new Date()
        } else if (
          peerConnection?.connectionState === 'failed' ||
          peerConnection?.connectionState === 'disconnected'
        ) {
          state.status = 'error'
        }
        notifyState()
      }

      peerConnection.oniceconnectionstatechange = () => {
        if (peerConnection?.iceConnectionState === 'failed') {
          state.status = 'error'
          notifyState()
        }
      }

      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          iceCandidates.push(event.candidate.toJSON())
        }
      }

      peerConnection.ondatachannel = (event: RTCDataChannelEvent) => {
        setupDataChannel(event.channel)
      }

      await peerConnection.setRemoteDescription(offer)
      const answer = await peerConnection.createAnswer()
      await peerConnection.setLocalDescription(answer)
      return answer
    },

    async setRemoteDescription(description: RTCSessionDescriptionInit): Promise<void> {
      if (!peerConnection) {
        throw new Error('Peer connection not initialized')
      }
      await peerConnection.setRemoteDescription(description)
    },

    async addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
      if (!peerConnection) {
        throw new Error('Peer connection not initialized')
      }
      await peerConnection.addIceCandidate(new RTCIceCandidate(candidate))
    },

    sendChunk(data: ArrayBuffer): void {
      if (dataChannel?.readyState === 'open') {
        dataChannel.send(data)
      }
    },

    onMessage(callback: (data: ArrayBuffer) => void): () => void {
      messageListeners.add(callback)
      return () => messageListeners.delete(callback)
    },

    onConnectionStateChange(callback: (state: ConnectionState) => void): () => void {
      stateListeners.add(callback)
      return () => stateListeners.delete(callback)
    },

    getConnectionState(): ConnectionState {
      return { ...state }
    },

    getLocalDescription(): RTCSessionDescriptionInit | null {
      return peerConnection?.localDescription || null
    },

    getIceCandidates(): RTCIceCandidateInit[] {
      return [...iceCandidates]
    },

    disconnect(): void {
      dataChannel?.close()
      peerConnection?.close()
      dataChannel = null
      peerConnection = null
      iceCandidates.length = 0
      state.status = 'disconnected'
      state.deviceId = null
      state.connectedAt = null
      notifyState()
    },
  }
}
