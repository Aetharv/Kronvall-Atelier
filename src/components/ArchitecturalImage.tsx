import { useState } from 'react';
import { Compass } from 'lucide-react';

interface ArchitecturalImageProps {
  src: string;
  alt: string;
  title: string;
  index: string;
  className?: string;
}

export default function ArchitecturalImage({
  src,
  alt,
  title,
  index,
  className = '',
}: ArchitecturalImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`w-full h-full bg-[#141416] text-[#F7F6F2] flex flex-col justify-between p-6 border border-[#F7F6F2]/10 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex items-center justify-between text-xs font-mono text-[#F7F6F2]/60">
          <span className="tabular-nums">Plate {index}</span>
          <Compass className="w-4 h-4 text-[#E63B1F]" aria-hidden="true" />
        </div>
        <div className="my-auto py-8">
          <svg
            viewBox="0 0 320 120"
            className="w-full h-24 stroke-[#F7F6F2]/30 fill-none"
            aria-hidden="true"
          >
            <line x1="0" y1="60" x2="320" y2="60" strokeDasharray="4 4" />
            <rect x="40" y="24" width="240" height="72" stroke="#F7F6F2" strokeOpacity="0.45" />
            <line x1="40" y1="24" x2="280" y2="96" stroke="#E63B1F" strokeOpacity="0.7" />
          </svg>
        </div>
        <p className="text-sm font-medium text-[#F7F6F2]/85">{title}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
