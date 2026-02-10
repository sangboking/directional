/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/api-utils.ts
const BASE_URL = 'https://fe-hiring-rest-api.vercel.app'; 

async function fetcher<T>(endpoint: string, config: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'API Error');
  }

  // 데이터가 없는 응답(204 등) 처리
  if (response.status === 204) return {} as T;
  return response.json();
}

export const http = {
  get: <T>(url: string, options?: RequestInit) => 
    fetcher<T>(url, { ...options, method: 'GET' }),
    
  post: <T>(url: string, body: any, options?: RequestInit) => 
    fetcher<T>(url, {
      ...options,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: JSON.stringify(body),
    }),

  put: <T>(url: string, body: any, options?: RequestInit) => 
    fetcher<T>(url, {
      ...options,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: JSON.stringify(body),
    }),

  patch: <T>(url: string, body: any, options?: RequestInit) =>
    fetcher<T>(url, {
      ...options,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: JSON.stringify(body),
    }),

  delete: <T>(url: string, options?: RequestInit) => 
    fetcher<T>(url, { ...options, method: 'DELETE' }),
};
