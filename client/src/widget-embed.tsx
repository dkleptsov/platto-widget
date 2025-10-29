import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import { ChatWidget } from '@/components/ChatWidget';
import { ApiProvider } from '@/contexts/ApiContext';
import '@/index.css';

// Create a query client for the widget
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

interface WidgetConfig {
  apiUrl?: string;
  containerId?: string;
}

// Global widget initialization function
function initChatWidget(config: WidgetConfig = {}) {
  console.log('🚀 Инициализация виджета...', config);
  
  const apiUrl = config.apiUrl || window.location.origin;
  const containerId = config.containerId || 'chat-widget-root';

  console.log('📍 API URL:', apiUrl);
  console.log('📦 Container ID:', containerId);

  // Create container if it doesn't exist
  let container = document.getElementById(containerId);
  if (!container) {
    console.log('🔨 Создаем новый контейнер');
    container = document.createElement('div');
    container.id = containerId;
    container.className = 'chat-widget-container';
    // Add CSS isolation - убираем pointer-events: none с основного контейнера
    container.style.cssText = `
      all: initial;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 2147483647;
      pointer-events: none;
    `;
    document.body.appendChild(container);
    console.log('✅ Контейнер создан и добавлен в DOM');
  } else {
    console.log('♻️ Используем существующий контейнер');
  }

  // Render the widget with ApiProvider
  console.log('🎨 Рендерим виджет...');
  const root = createRoot(container);
  root.render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ApiProvider apiBaseUrl={apiUrl}>
          <div style={{ pointerEvents: 'auto', width: '100%', height: '100%' }}>
            <ChatWidget />
            <Toaster />
          </div>
        </ApiProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
  
  console.log('✅ Виджет инициализирован');
}

// Export to global window object
declare global {
  interface Window {
    initChatWidget: typeof initChatWidget;
  }
}

window.initChatWidget = initChatWidget;

// Auto-initialize if data-api-url attribute is present on the script tag
function autoInitialize() {
  console.log('🔍 Поиск скрипта с data-api-url...');
  
  // Find script tag with data-api-url attribute
  const scripts = document.querySelectorAll('script[data-api-url]');
  console.log('📜 Найдено скриптов с data-api-url:', scripts.length);
  
  const currentScript = scripts[scripts.length - 1] as HTMLScriptElement;
  
  if (currentScript) {
    const apiUrl = currentScript.getAttribute('data-api-url');
    console.log('🌐 Найден API URL:', apiUrl);
    
    if (apiUrl) {
      console.log('🚀 Запускаем автоинициализацию...');
      initChatWidget({ apiUrl });
    } else {
      console.warn('⚠️ Атрибут data-api-url пустой');
    }
  } else {
    console.warn('⚠️ Скрипт с data-api-url не найден');
  }
}

// Wait for DOM to be ready
console.log('📄 Состояние документа:', document.readyState);

if (document.readyState === 'loading') {
  console.log('⏳ Ждем загрузки DOM...');
  document.addEventListener('DOMContentLoaded', autoInitialize);
} else {
  console.log('✅ DOM готов, запускаем инициализацию');
  autoInitialize();
}
