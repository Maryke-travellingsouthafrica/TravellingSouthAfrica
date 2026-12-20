import Image from 'next/image';
import { cn } from '@/lib/utils';

const Logo = ({ className, priority = false }: { className?: string, priority?: boolean }) => {
  return (
    <Image
      src="/Images/tsa-logo.png"
      alt="Travelling South Africa Logo"
      width={347}
      height={183}
      className={cn('h-auto w-64', className)}
      priority={priority}
    />
  );
};

export default Logo;
