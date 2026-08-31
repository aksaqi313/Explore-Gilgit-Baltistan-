import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

interface ApiRequestOptions {
  method: string;
  endpoint: string;
  data?: unknown;
  isFormData?: boolean;
}

// The main API request function with support for either object parameter or individual parameters
export async function apiRequest(
  methodOrOptions: string | ApiRequestOptions, 
  endpointParam?: string, 
  dataParam?: unknown, 
  isFormDataParam: boolean = false
): Promise<Response> {
  let method: string;
  let endpoint: string;
  let data: unknown | undefined;
  let isFormData: boolean = false;
  
  // Check if first parameter is an object (options style) or a string (individual params style)
  if (typeof methodOrOptions === 'object') {
    // Object parameter style
    const options = methodOrOptions;
    method = options.method;
    endpoint = options.endpoint;
    data = options.data;
    isFormData = options.isFormData || false;
    console.log('API Request (object style):', options);
  } else {
    // Individual parameters style
    method = methodOrOptions;
    endpoint = endpointParam!;
    data = dataParam;
    isFormData = isFormDataParam;
    console.log('API Request (params style):', { method, endpoint, isFormData });
  }
  
  const headers: Record<string, string> = {};
  let body: any = undefined;
  
  if (data) {
    if (isFormData) {
      // FormData will automatically set the correct Content-Type
      body = data as FormData;
    } else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(data);
    }
  }
  
  const res = await fetch(endpoint, {
    method,
    headers,
    body,
    credentials: "include",
  });

  // For logout requests, we consider any response as successful
  if (endpoint === '/api/logout' && method === 'POST') {
    // Return a success response regardless of the actual response
    // This ensures logout always "succeeds" from the client's perspective
    return new Response(JSON.stringify({ success: true, message: "Logged out successfully" }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const responseText = await res.text();
    let responseData;
    
    // Special handling for 401 Unauthorized responses with plain text
    if (res.status === 401 && responseText === "Unauthorized") {
      throw new Error("Invalid username or password. Please try again.");
    }
    
    try {
      // Try to parse the JSON response, but handle non-JSON responses gracefully
      responseData = responseText ? JSON.parse(responseText) : null;
    } catch (error) {
      console.error('Failed to parse response as JSON:', error);
      console.log('Response text:', responseText.substring(0, 100) + '...');
      
      // If we get "Unauthorized" text response, provide a better error message
      if (responseText === "Unauthorized") {
        throw new Error("Invalid username or password. Please try again.");
      }
      
      // If this is the specific endpoint that's failing, throw an error with helpful message
      if (res.url.includes('/api/public/reviews/all')) {
        throw new Error('The reviews endpoint returned invalid JSON. Endpoint may not exist or might be returning HTML instead of JSON.');
      }
      
      // For other endpoints, throw the original parsing error
      throw error;
    }
    
    // Create a new response with the cloned body
    const newRes = new Response(responseText, {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers
    });
    
    if (!newRes.ok) {
      throw new Error(`${newRes.status}: ${responseText || newRes.statusText}`);
    }
    
    return newRes;
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn = <T>(options?: { on401?: UnauthorizedBehavior }): QueryFunction<T> =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey[0] as string, {
      credentials: "include",
    });

    if (options?.on401 === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: true,
      staleTime: 5 * 60 * 1000,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
