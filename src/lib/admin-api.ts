import { supabase } from "@/integrations/supabase/client";

const TOKEN_KEY = 'dark-vault-admin-token';

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function adminFetch(path: string, options: RequestInit = {}) {
  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const url = `https://${projectId}.supabase.co/functions/v1/admin-api${path}`;
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    clearToken();
    throw new Error('Unauthorized');
  }
  return res.json();
}

export async function adminLogin(password: string) {
  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const url = `https://${projectId}.supabase.co/functions/v1/admin-api/login`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  setToken(data.token);
  return data;
}

export async function adminVerify() {
  try {
    const data = await adminFetch('/verify');
    return data.valid === true;
  } catch {
    return false;
  }
}

export async function adminLogout() {
  try {
    await adminFetch('/logout', { method: 'POST' });
  } finally {
    clearToken();
  }
}

export async function getAdminProducts() {
  return adminFetch('/products');
}

export async function createProduct(product: any) {
  return adminFetch('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  });
}

export async function updateProduct(id: string, product: any) {
  return adminFetch(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  });
}

export async function deleteProduct(id: string) {
  return adminFetch(`/products/${id}`, { method: 'DELETE' });
}

export async function getAdminOrders(status?: string) {
  const query = status ? `?status=${status}` : '';
  return adminFetch(`/orders${query}`);
}

export async function updateOrderStatus(id: string, status: string) {
  return adminFetch(`/orders/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
}

export async function uploadProductImage(file: File): Promise<string> {
  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const url = `https://${projectId}.supabase.co/functions/v1/admin-api/upload`;
  const token = getToken();
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.url;
}
