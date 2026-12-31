import { Heart } from 'lucide-react';

const BrandMark = ({ size = 'md' }) => {
  const isSmall = size === 'sm';

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`inline-flex items-center justify-center bg-clinical text-white shrink-0 ${
          isSmall ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 rounded-[10px]'
        }`}
      >
        <Heart className={isSmall ? 'w-4 h-4' : 'w-[18px] h-[18px]'} strokeWidth={2} />
      </span>
      <span
        className={`font-semibold tracking-[-0.02em] text-ink leading-none ${
          isSmall ? 'text-[1.0625rem]' : 'text-[1.125rem]'
        }`}
      >
        Medi<span className="text-clinical">Connect</span>
      </span>
    </span>
  );
};

export default BrandMark;
