import { useRef, useCallback } from 'react'

export interface FilePickerProps {
  onFilesSelected: (files: File[]) => void
  accept?: string
  multiple?: boolean
  maxSize?: number
  disabled?: boolean
}

export function FilePicker({
  onFilesSelected,
  accept = '*/*',
  multiple = true,
  maxSize,
  disabled = false,
}: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? [])
      const valid = maxSize ? files.filter(f => f.size <= maxSize) : files
      if (valid.length) onFilesSelected(valid)
      if (inputRef.current) inputRef.current.value = ''
    },
    [onFilesSelected, maxSize],
  )

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        disabled={disabled}
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        className="btn btn-primary w-full disabled:opacity-50"
      >
        Choose Files
      </button>
    </div>
  )
}
