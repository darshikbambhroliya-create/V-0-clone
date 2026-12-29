import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { unwrapActionResult } from "@/lib/api-response";
import { createMessages, getMessages, GetProjectById } from "../action";

export const prefetchMessages = async (
  queryClient: QueryClient,
  projectId: string
) => {
  await queryClient.prefetchQuery({
    queryKey: ["messages", projectId],
    queryFn: async () => unwrapActionResult(await getMessages(projectId)),
    staleTime: 10_000,
  });
};

export const useGetMessages = (projectId: string) => {
  return useQuery({
    queryKey: ["messages", projectId],
    queryFn: async () => unwrapActionResult(await getMessages(projectId)),
    staleTime: 10_000,
    refetchInterval: (query) => {
      return query.state.data?.length ? 5000 : false;
    },
    enabled: Boolean(projectId),
  });
};


export const useGetProjectById = (projectId: string) => {
  return useQuery({
    queryKey: ["projects", projectId],
    queryFn: async () => unwrapActionResult(await GetProjectById(projectId)),
    staleTime: 10_000,
    enabled: Boolean(projectId),
  });
};



export const useCreateMessage = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (value: string) =>
      unwrapActionResult(await createMessages(value, projectId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", projectId] });
    },
  });
};
