import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { adminService } from "../services";

function shape<T>(q: UseQueryResult<T>) {
  return { data: q.data, isLoading: q.isPending, error: q.error, refetch: q.refetch };
}

export function useAgenda() {
  return shape(useQuery({ queryKey: ["admin", "agenda"], queryFn: () => adminService.getAgenda(), retry: false }));
}

export function useWeek() {
  return shape(useQuery({ queryKey: ["admin", "week"], queryFn: () => adminService.getWeek(), retry: false }));
}

export function useTherapists() {
  return shape(useQuery({ queryKey: ["admin", "therapists"], queryFn: () => adminService.getTherapists(), retry: false }));
}

export function useSlot(id: string) {
  return shape(useQuery({ queryKey: ["admin", "slot", id], queryFn: () => adminService.getSlot(id), retry: false }));
}
