"use client";

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Imajin</p>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <a className="hover:text-foreground" href="#about">
            About
          </a>
          <a className="hover:text-foreground" href="#events">
            Events
          </a>
          <a className="hover:text-foreground" href="#artists">
            Artists
          </a>
        </div>
      </div>
    </footer>
  );
}