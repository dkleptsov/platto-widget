import { createContext, useContext } from 'react';

interface ApiContextType {
  apiBaseUrl: string;
}

const ApiContext = createContext<ApiContextType>({
  apiBaseUrl: '',
});

export function ApiProvider({ 
  children, 
  apiBaseUrl 
}: { 
  children: React.ReactNode; 
  apiBaseUrl: string;
}) {
  return (
    <ApiContext.Provider value={{ apiBaseUrl }}>
      {children}
    </ApiContext.Provider>
  );
}

export function useApi() {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within ApiProvider');
  }
  return context;
}

export function useApiFetch() {
  const { apiBaseUrl } = useApi();
  
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let url: string;
    
    // Handle string input - only rewrite relative paths
    if (typeof input === 'string') {
      url = input.startsWith('/') && apiBaseUrl ? apiBaseUrl + input : input;
      return fetch(url, init);
    }
    
    // Handle URL input - only rewrite if it's a relative URL (no protocol)
    if (input instanceof URL) {
      // If there's no apiBaseUrl or the URL has a different origin, use as-is
      if (!apiBaseUrl || input.origin !== window.location.origin) {
        return fetch(input, init);
      }
      url = apiBaseUrl + input.pathname + input.search + input.hash;
      return fetch(url, init);
    }
    
    // Handle Request input
    if (input instanceof Request) {
      const requestUrl = new URL(input.url);
      
      // Only rewrite if it's a same-origin request and we have an apiBaseUrl
      if (apiBaseUrl && requestUrl.origin === window.location.origin) {
        url = apiBaseUrl + requestUrl.pathname + requestUrl.search + requestUrl.hash;
        
        // Clone the request with all properties
        // Only include body for methods that support it
        const methodsWithoutBody = ['GET', 'HEAD'];
        const includeBody = !methodsWithoutBody.includes(input.method.toUpperCase());
        
        const clonedBody = includeBody && !input.bodyUsed ? await input.clone().blob() : undefined;
        
        const newInit: RequestInit = {
          method: input.method,
          headers: input.headers,
          ...(includeBody && clonedBody !== undefined ? { body: clonedBody } : {}),
          mode: input.mode,
          credentials: input.credentials,
          cache: input.cache,
          redirect: input.redirect,
          referrer: input.referrer,
          integrity: input.integrity,
          signal: input.signal,
          keepalive: input.keepalive,
          ...init,
        };
        
        return fetch(url, newInit);
      }
      return fetch(input, init);
    }
    
    return fetch(input, init);
  };
}
