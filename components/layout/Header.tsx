import { CommandTrigger } from "@/components/layout/CommandTrigger";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="ml-auto flex items-center gap-1.5" aria-label="Main">
          <CommandTrigger />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
