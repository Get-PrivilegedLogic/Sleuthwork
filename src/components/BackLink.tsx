import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface BackLinkProps {
  to: string;
  children: ReactNode;
  /** `story` for Rook's pages, `finch` for daily and archive cases */
  tone?: 'finch' | 'story';
  className?: string;
}

/** The way up from a page. The ::after gives it a 44px touch target without moving the layout. */
export function BackLink({ to, children, tone = 'finch', className = '' }: BackLinkProps) {
  return (
    <Link
      to={to}
      className={`relative inline-flex items-center gap-2 underline-offset-4 after:absolute after:-inset-2.5 after:content-[''] hover:underline ${
        tone === 'story' ? 'text-story' : 'text-finch'
      } ${className}`}
    >
      <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
      {children}
    </Link>
  );
}
