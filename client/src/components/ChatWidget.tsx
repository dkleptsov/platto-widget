import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useApiFetch } from '@/contexts/ApiContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [threadId, setThreadId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();
  const apiFetch = useApiFetch();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initialize thread on mount
    const initThread = async () => {
      // Get or create user ID
      let userId = localStorage.getItem('chat_user_id');
      
      // Clear invalid user ID from localStorage
      if (!userId || userId === 'undefined' || userId === 'null') {
        userId = crypto.randomUUID();
        localStorage.setItem('chat_user_id', userId);
      }

      try {
        // Create or retrieve thread for this user
        const response = await apiFetch('/api/chat/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_uid: userId }),
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Не удалось создать тред');
        }
        
        const data = await response.json();
        if (!data.thread_id) {
          throw new Error('ID треда не получен');
        }
        
        setThreadId(data.thread_id);
      } catch (error) {
        console.error('Failed to create thread:', error);
        toast({
          title: 'Ошибка соединения',
          description: error instanceof Error ? error.message : 'Не удалось инициализировать чат. Пожалуйста, обновите страницу.',
          variant: 'destructive',
        });
      }
    };

    initThread();
  }, [toast]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !threadId || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const messageContent = inputValue.trim();
    setInputValue('');
    setIsTyping(true);

    try {
      // Send message and get streaming response
      const response = await apiFetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thread_id: threadId, content: messageContent }),
      });

      if (!response.ok) {
        const error = await response.json();
        
        // If thread not found or invalid, reset and create new thread
        if (response.status === 404 || response.status === 500) {
          const userId = localStorage.getItem('chat_user_id');
          const resetResponse = await apiFetch('/api/chat/start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_uid: userId }),
          });
          const data = await resetResponse.json();
          setThreadId(data.thread_id);
          throw new Error('Тред был сброшен. Попробуйте отправить сообщение снова.');
        }
        
        throw new Error(error.error || 'Не удалось отправить сообщение');
      }

      // Process SSE stream from response body
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      if (!reader) {
        throw new Error('Поток ответа недоступен');
      }

      let assistantMessageContent = '';
      const assistantMessageId = (Date.now() + 1).toString();
      let buffer = ''; // Buffer for incomplete SSE frames

      // Read stream chunks
      const processStream = async () => {
        try {
          while (true) {
            const { done, value } = await reader.read();
            
            if (done) {
              setIsTyping(false);
              break;
            }

            // Decode chunk and add to buffer
            buffer += decoder.decode(value, { stream: true });
            
            // Split by lines and process complete ones
            const lines = buffer.split('\n');
            
            // Keep the last incomplete line in the buffer
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const jsonStr = line.slice(6).trim();
                if (!jsonStr) continue;
                
                try {
                  const data = JSON.parse(jsonStr);

                  if (data.type === 'token') {
                    assistantMessageContent += data.content;
                    
                    // Update or create assistant message
                    setMessages((prev) => {
                      const existingIndex = prev.findIndex((m) => m.id === assistantMessageId);
                      if (existingIndex >= 0) {
                        const updated = [...prev];
                        updated[existingIndex] = {
                          ...updated[existingIndex],
                          content: assistantMessageContent,
                        };
                        return updated;
                      } else {
                        return [
                          ...prev,
                          {
                            id: assistantMessageId,
                            role: 'assistant',
                            content: assistantMessageContent,
                            timestamp: new Date(),
                          },
                        ];
                      }
                    });
                  } else if (data.type === 'message_done') {
                    // Finalize the assistant message
                    setMessages((prev) => {
                      const existingIndex = prev.findIndex((m) => m.id === assistantMessageId);
                      if (existingIndex >= 0) {
                        const updated = [...prev];
                        updated[existingIndex] = {
                          ...updated[existingIndex],
                          content: assistantMessageContent,
                        };
                        return updated;
                      }
                      return prev;
                    });
                    setIsTyping(false);
                  } else if (data.type === 'error') {
                    setIsTyping(false);
                    toast({
                      title: 'Ошибка',
                      description: data.message || 'Не удалось получить ответ',
                      variant: 'destructive',
                    });
                  }
                } catch (e) {
                  console.error('JSON parse error:', e, 'for line:', jsonStr);
                }
              }
            }
          }
        } catch (error) {
          console.error('Stream processing error:', error);
          setIsTyping(false);
          toast({
            title: 'Ошибка соединения',
            description: 'Потеряно соединение с сервером',
            variant: 'destructive',
          });
        }
      };

      processStream();
    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
      
      // Remove the optimistic user message on error
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось отправить сообщение. Попробуйте еще раз.',
        variant: 'destructive',
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      <div 
        className={cn(
          "fixed bottom-6 right-6 z-50 transition-transform duration-200",
          isOpen && "scale-0"
        )}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 2147483647,
          transform: isOpen ? 'scale(0)' : 'scale(1)',
          transition: 'transform 0.2s ease'
        }}
      >
        <Button
          size="icon"
          className="h-14 w-14 rounded-full shadow-2xl"
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onClick={() => {
            console.log('🖱️ Кнопка чата нажата');
            setIsOpen(true);
          }}
          data-testid="button-chat-open"
        >
          <MessageCircle className="h-6 w-6" style={{ width: '24px', height: '24px' }} />
        </Button>
      </div>

      {isOpen && (
        <div
          className={cn(
            "fixed bottom-6 right-6 z-50 flex flex-col bg-background border rounded-2xl shadow-2xl transition-all duration-200",
            "w-96 h-[600px] max-h-[80vh]",
            "max-sm:w-[calc(100vw-3rem)] max-sm:right-6"
          )}
          data-testid="chat-panel"
        >
          <div className="flex items-center justify-between h-16 px-4 border-b">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <MessageCircle className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <h3 className="text-sm font-semibold" data-testid="text-chat-title">ИИ-помощник</h3>
                <p className="text-xs text-muted-foreground">Онлайн</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              data-testid="button-chat-close"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground text-sm mt-8">
                <p>Привет! Чем могу помочь?</p>
              </div>
            )}
            
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.role === 'user' ? "justify-end" : "justify-start"
                )}
                data-testid={`message-${message.role}-${message.id}`}
              >
                <div
                  className={cn(
                    "max-w-[80%] px-4 py-3 rounded-2xl",
                    message.role === 'user'
                      ? "bg-secondary rounded-br-md ml-12"
                      : "bg-primary text-primary-foreground rounded-bl-md mr-12"
                  )}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <span className="text-xs opacity-70 mt-1 block">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start" data-testid="typing-indicator">
                <div className="bg-primary text-primary-foreground max-w-[80%] px-4 py-3 rounded-2xl rounded-bl-md mr-12">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-primary-foreground animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-primary-foreground animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-primary-foreground animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="border-t p-4">
            <div className="flex gap-2">
              <Textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Введите сообщение..."
                className="resize-none min-h-[60px] max-h-32"
                data-testid="input-message"
              />
              <Button
                size="icon"
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                data-testid="button-send"
              >
                {isTyping ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
