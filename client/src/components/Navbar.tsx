import { Link, NavLink } from 'react-router-dom';
import { Github, Menu, Sparkles } from 'lucide-react';
import { Button } from './ui/button';

const links = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '/#features' },
  { label: 'How it Works', href: '/#how-it-works' },
  { label: 'About', href: '/#about' },
];

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-slate-950/50 backdrop-blur-xl">
      <nav className="container flex h-20 items-center justify-between">
        <Link to="/" className="flex items-center gap-3 font-semibold">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#FF9933] to-[#FF6B00] shadow-lg shadow-orange-500/25">
            <Sparkles className="h-5 w-5 text-white" />
          </span>
          <span className="text-lg">AWAAZ AI</span>
        </Link>
        <div className="hidden items-center gap-7 text-sm text-muted-foreground lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-white">
              {link.label}
            </a>
          ))}
          <a href="https://github.com" className="inline-flex items-center gap-2 transition hover:text-white">
            <Github className="h-4 w-4" />
            Github
          </a>
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <Button asChild variant="ghost">
            <NavLink to="/login">Login</NavLink>
          </Button>
          <Button asChild>
            <NavLink to="/signup">Get Started</NavLink>
          </Button>
        </div>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </Button>
      </nav>
    </header>
  );
}
