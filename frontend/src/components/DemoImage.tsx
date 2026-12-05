import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { resolveDemoImageSource } from '../data/demoImageStorage';

type DemoImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src: string };

export function DemoImage({ src, alt, ...props }: DemoImageProps) {
  const [resolvedSource, setResolvedSource] = useState(src.startsWith('dwellsafe-local-image:') ? '' : src);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setUnavailable(false);
    if (!src.startsWith('dwellsafe-local-image:')) {
      setResolvedSource(src);
      return () => {
        active = false;
      };
    }

    setResolvedSource('');
    void resolveDemoImageSource(src).then((resolved) => {
      if (!active) {
        if (resolved.startsWith('blob:')) URL.revokeObjectURL(resolved);
        return;
      }
      objectUrl = resolved.startsWith('blob:') ? resolved : null;
      setResolvedSource(resolved);
    }).catch(() => {
      if (active) setUnavailable(true);
    });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (unavailable) {
    return <span className={`demo-image-placeholder${props.className ? ` ${props.className}` : ''}`} role="img" aria-label={alt || 'Photo unavailable'}>Photo unavailable</span>;
  }
  return <img {...props} src={resolvedSource || undefined} alt={alt} />;
}
