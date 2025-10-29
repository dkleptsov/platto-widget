import { ThemeToggle } from '../ThemeToggle';

export default function ThemeToggleExample() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Theme Toggle Demo</h1>
          <ThemeToggle />
        </div>
        
        <div className="space-y-4">
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">Light Mode</h2>
            <p className="text-muted-foreground">
              Clean and bright interface for daytime use
            </p>
          </div>
          
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">Dark Mode</h2>
            <p className="text-muted-foreground">
              Easy on the eyes for nighttime browsing
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
