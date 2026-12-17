import Link from 'next/link';

type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
};

export default function InternalLink({ href, children, className = "" }: Props) {
  return (
    <Link
      href={href}
      className={`text-primary hover:underline font-medium ${className}`}
      prefetch={false} 
    >
      {children}
    </Link>
  );
}