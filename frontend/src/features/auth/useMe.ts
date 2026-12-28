import { useQuery } from '@tanstack/react-query';
import { endpoints, type User } from '@/entities/endpoints';
import { getToken } from '@/shared/lib/auth';

export function useMe() {
  const token = getToken();
  return useQuery<User>({
    queryKey: ['me'],
    queryFn: ({ signal }) => endpoints.me(signal),
    enabled: Boolean(token),
    retry: false,
  });
}
