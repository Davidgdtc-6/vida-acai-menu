import { useEffect, useRef, useState } from 'react'
import { imageSrcSet, imageUrl } from '../lib/assets'
import { DropletIcon } from './Icons'

interface ProductImageProps {
  imageKey: string | null
  alt: string
  sizes: string
  widths?: number[]
  eager?: boolean
  className?: string
  fallback?: 'agua'
}

export function ProductImage({
  imageKey,
  alt,
  sizes,
  widths = [480, 960],
  eager = false,
  className = '',
  fallback,
}: ProductImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    setLoaded(false)
    setFailed(false)
    if (imageRef.current?.complete) {
      setLoaded(true)
    }
  }, [imageKey])

  if (!imageKey || failed) {
    return (
      <div
        className={`product-image product-image--fallback ${className}`}
        role="img"
        aria-label={alt}
      >
        <img
          className="product-image__flower"
          src={`${import.meta.env.BASE_URL}images/flower-purple.png`}
          alt=""
          aria-hidden="true"
        />
        {fallback === 'agua' ? (
          <span className="product-image__fallback-icon">
            <DropletIcon size={34} />
          </span>
        ) : (
          <span className="product-image__fallback-label">Vida Açaí Bar</span>
        )}
      </div>
    )
  }

  return (
    <div className={`product-image ${loaded ? 'is-loaded' : ''} ${className}`}>
      <img
        ref={imageRef}
        src={imageUrl(imageKey, widths[widths.length - 1])}
        srcSet={imageSrcSet(imageKey, widths)}
        sizes={sizes}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </div>
  )
}
