import { useState } from 'react';
import { NeuralBrainMark } from './NeuralBrainHero';

interface BrandLogoProps {
  size?: number;
  glow?: boolean;
  className?: string;
}

const LOGO_ICON_SRC = '/src/assets/images/devour_ai_logo_icon_1798029700919.jpg';

export function BrandLogo({ size = 24, glow = false, className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return <NeuralBrainMark size={size} glow={glow} className={className} />;
  }

  return (
    <img
      src={LOGO_ICON_SRC}
      alt="DEVOUR AI"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`rounded-xl object-cover shrink-0 ${
        glow ? 'ring-1 ring-[#7C3AED]/35 shadow-md shadow-[#6366F1]/25' : ''
      } ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
