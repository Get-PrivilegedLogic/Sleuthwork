import type { ReactNode } from 'react';
import { ButtonLink } from './Button';
import { Layout } from './Layout';

interface CaseMessageProps {
  title: string;
  children: ReactNode;
  link: { to: string; label: string };
}

/** Fills the page when there is no case to show: not found, locked or not written yet. */
export function CaseMessage({ title, children, link }: CaseMessageProps) {
  return (
    <Layout maxWidth="4xl" title={title}>
      <div className="mx-auto mt-12 max-w-2xl rounded-2xl border border-edge-quiet bg-card p-[min(2rem,6vw)] text-center">
        <h1 className="text-3xl font-bold text-ink">{title}</h1>
        <p className="mt-2 text-lg text-ink-soft">{children}</p>
        <ButtonLink to={link.to} className="mt-6">
          {link.label}
        </ButtonLink>
      </div>
    </Layout>
  );
}
