import { QRCodeCanvas } from 'qrcode.react'
import type { QRDataPayload, QRCodeConfig } from '../../core/qr'

export interface QRGeneratorProps {
  data: QRDataPayload
  config?: Partial<QRCodeConfig>
  className?: string
}

export function QRGenerator({ data, config, className }: QRGeneratorProps) {
  const merged: QRCodeConfig = {
    errorCorrectionLevel: 'M',
    size: 256,
    margin: 2,
    darkColor: '#000000',
    lightColor: '#ffffff',
    ...config,
  }

  return (
    <div className={className}>
      <QRCodeCanvas
        value={JSON.stringify(data)}
        size={merged.size}
        bgColor={merged.lightColor}
        fgColor={merged.darkColor}
        level={merged.errorCorrectionLevel}
        includeMargin={merged.margin > 0}
      />
    </div>
  )
}
