export interface SignalingMessage {
  type: 'offer' | 'answer' | 'ice-candidate' | 'offer-request'
  sessionId: string
  payload: any
}
