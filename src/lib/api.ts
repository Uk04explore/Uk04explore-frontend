import axios from 'axios';

export const api = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_API_URL || 'https://uk04explore-backend-1.onrender.com/api').replace(/\/+$/, ''),
  withCredentials: true,
});

let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem('uk04_staff_token', token);
    else localStorage.removeItem('uk04_staff_token');
  }
};
export const getAccessToken = () => {
  if (accessToken) return accessToken;
  if (typeof window !== 'undefined') accessToken = localStorage.getItem('uk04_staff_token');
  return accessToken;
};

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && !original.url?.includes('/staff-auth/')) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api
            .post('/staff-auth/refresh')
            .then((r) => {
              const token = r.data.accessToken as string;
              setAccessToken(token);
              return token;
            })
            .catch(() => {
              setAccessToken(null);
              return null;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const newToken = await refreshPromise;
        if (newToken) {
          original.headers.Authorization = `Bearer ${newToken}`;
          return api(original);
        }
      } catch {
        /* fall through */
      }
    }
    return Promise.reject(error);
  }
);

export const apiErrorMessage = (err: any): string =>
  err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.';

export const uploadImages = async (files: FileList | File[], folder: string): Promise<string[]> => {
  const formData = new FormData();
  Array.from(files).forEach((f) => formData.append('images', f));
  formData.append('folder', folder);
  const { data } = await api.post('/upload/images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.images.map((i: { url: string }) => i.url);
};
