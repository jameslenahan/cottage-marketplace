import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = '/api';

/**
 * Custom hook for making API requests
 */
export function useApi() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = useCallback(
    async (endpoint, options = {}) => {
      setLoading(true);
      setError(null);

      const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      try {
        const response = await fetch(`${API_URL}${endpoint}`, {
          ...options,
          headers,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || `Request failed with status ${response.status}`);
        }

        return data;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  const get = useCallback(
    (endpoint, params) => {
      const queryString = params
        ? '?' + new URLSearchParams(params).toString()
        : '';
      return request(`${endpoint}${queryString}`);
    },
    [request]
  );

  const post = useCallback(
    (endpoint, body) => {
      return request(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },
    [request]
  );

  const patch = useCallback(
    (endpoint, body) => {
      return request(endpoint, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
    },
    [request]
  );

  const del = useCallback(
    (endpoint) => {
      return request(endpoint, {
        method: 'DELETE',
      });
    },
    [request]
  );

  return {
    loading,
    error,
    request,
    get,
    post,
    patch,
    delete: del,
  };
}

/**
 * Hook for fetching data with automatic loading state
 */
export function useFetch(endpoint, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        headers,
        ...options,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Request failed');
      }

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, token, options]);

  return { data, loading, error, refetch: fetchData };
}

export default useApi;
