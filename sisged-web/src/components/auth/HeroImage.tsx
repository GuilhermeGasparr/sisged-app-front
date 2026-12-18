import { ImageIcon } from 'lucide-react'

type HeroImageProps = {
  src?: string
  alt?: string
}

export function HeroImage({ src, alt = '' }: HeroImageProps) {
  if (!src) {
    return (
      <div className="flex h-[236px] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-200 bg-blue-100/50 text-blue-400">
        <ImageIcon size={32} />
      </div>
    )
  }

  return (
    <div className="flex w-full justify-center">
      <img
        src={src}
        alt={alt}
        className="h-auto max-h-[240px] w-full rounded-2xl object-cover"
      />
    </div>
  )
}