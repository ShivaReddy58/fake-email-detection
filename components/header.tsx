export function Header() {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">FM</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">MailGuard</h1>
              <p className="text-sm text-muted-foreground">Fake Mail Detection</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#analyzer" className="text-foreground hover:text-primary transition-colors">
              Analyzer
            </a>
            <a href="#features" className="text-foreground hover:text-primary transition-colors">
              Features
            </a>
            <a href="#about" className="text-foreground hover:text-primary transition-colors">
              About
            </a>
          </nav>
        </div>
      </div>
    </header>
  )
}
