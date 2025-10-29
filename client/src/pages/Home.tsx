import { ThemeToggle } from '@/components/ThemeToggle';
import { MessageCircle, Zap, Shield, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Демо виджет от компании Первый Бит</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h1 className="text-5xl font-bold tracking-tight">
            Добавьте умный чат-бот на ваш сайт
            <span className="block text-primary mt-2">одной строкой кода</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Встраиваемый виджет на базе Искусственного интеллекта с потоковыми ответами в реальном времени и постоянными ветками диалогов.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Button size="lg" data-testid="button-get-started">
              Начать
            </Button>
            <Button size="lg" variant="outline" data-testid="button-documentation">
              Документация
            </Button>
          </div>
        </div>

        <div className="mt-24 grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-card border rounded-lg p-6 space-y-3">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Потоковые ответы</h3>
            <p className="text-muted-foreground text-sm">
              Ответы передаются токен за токеном для естественного диалога
            </p>
          </div>

          <div className="bg-card border rounded-lg p-6 space-y-3">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Безопасность</h3>
            <p className="text-muted-foreground text-sm">
              API ключи остаются на вашем сервере, вся связь зашифрована
            </p>
          </div>

          <div className="bg-card border rounded-lg p-6 space-y-3">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Globe className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Простая интеграция</h3>
            <p className="text-muted-foreground text-sm">
              Добавьте один тег скрипта и всё готово
            </p>
          </div>
        </div>

        <div className="mt-24 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Быстрая настройка</h2>
          <div className="bg-muted/50 rounded-lg p-6 font-mono text-sm">
            <code className="text-foreground">
              {'<script src="https://your-domain.com/widget.js"></script>'}
            </code>
          </div>
          <p className="text-center text-muted-foreground mt-4">
            Вот и всё! Виджет автоматически появится на вашем сайте.
          </p>
        </div>
      </main>
    </div>
  );
}
