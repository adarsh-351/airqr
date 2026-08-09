export function computeFileHash(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = file.stream().getReader()
    const chunks: Uint8Array[] = []
    let total = 0
    const cryptoRef = crypto.subtle
    if (!cryptoRef) {
      reject(new Error('WebCrypto not available'))
      return
    }
    async function read(): Promise<void> {
      const { value, done } = await reader.read()
      if (done) {
        const full = new Uint8Array(total)
        let offset = 0
        for (const c of chunks) {
          full.set(c, offset)
          offset += c.length
        }
        const hash = await cryptoRef.digest('SHA-256', full)
        resolve(Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join(''))
        return
      }
      chunks.push(value)
      total += value.length
      await read()
    }
    read().catch(reject)
  })
}
