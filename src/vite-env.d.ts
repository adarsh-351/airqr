/// <reference types="vite/client" />

declare module 'qrcode.react' {
  export function QRCodeSVG(props: {
    value: string;
    size?: number;
    bgColor?: string;
    fgColor?: string;
    level?: 'L' | 'M' | 'Q' | 'H';
    includeMargin?: boolean;
  }): import('react').ReactElement;
  export function QRCodeCanvas(props: {
    value: string;
    size?: number;
    bgColor?: string;
    fgColor?: string;
    level?: 'L' | 'M' | 'Q' | 'H';
    includeMargin?: boolean;
  }): import('react').ReactElement;
}

declare module 'html5-qrcode' {
  export class Html5Qrcode {
    constructor(readerId: string)
    start(
      cameraIdOrConfig: any,
      configuration: any,
      qrCodeSuccessCallback: (decodedText: string) => void,
      qrCodeErrorCallback?: (errorMessage: string) => void
    ): Promise<void>
    stop(): Promise<void>
    clear(): Promise<void>
  }
}
