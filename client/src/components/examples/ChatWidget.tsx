import { ChatWidget } from '../ChatWidget';

export default function ChatWidgetExample() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">Демо ИИ-чат-виджета</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Нажмите на кнопку чата в правом нижнем углу, чтобы начать разговор с ИИ-помощником.
        </p>
        
        <div className="bg-card rounded-lg p-6 space-y-4">
          <h2 className="text-2xl font-semibold">Функции</h2>
          <ul className="space-y-2 text-muted-foreground">
            <li>• Потоковые ответы в реальном времени</li>
            <li>• Постоянные ветки разговоров</li>
            <li>• Адаптивный дизайн для мобильных устройств</li>
            <li>• Поддержка темного режима</li>
            <li>• Индикаторы набора текста</li>
          </ul>
        </div>
      </div>
      
      <ChatWidget />
    </div>
  );
}
