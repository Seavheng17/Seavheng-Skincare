import { useEffect, useRef, useState } from 'react';

/** Local, responsive photo with a quiet placeholder while loading. `large` adds a 2560px file for full-width pictures. */
export default function Photo({ name, alt = '', sizes = '100vw', priority = false, large = false, className = '', imgClassName = '', position = 'center' }) {
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(Boolean(ref.current?.complete && ref.current.naturalWidth));
  }, [name]);

  return (
    <div className={`frame ${className}`}>
      {failed ? (
        <div className="h-full w-full" role={alt ? 'img' : undefined} aria-label={alt || undefined} />
      ) : (
        <img
          ref={ref}
          src={`/images/photos/${name}.webp`}
          srcSet={`/images/photos/${name}-sm.webp 640w, /images/photos/${name}.webp 1280w${large ? `, /images/photos/${name}-lg.webp 2560w` : ''}`}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          data-loaded={loaded}
          className={`zoom-target ${imgClassName}`}
          style={{ objectPosition: position }}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
