import { create } from "zustand";

type CandidateFilters = {
  search: string;
  country: string;
  aryanStatus: string;
  pccStatus: string;
  attestationStatus: string;
};

type CandidateStore = {
  selectedIds: string[];
  filters: CandidateFilters;
  setSelectedIds: (ids: string[]) => void;
  toggleSelected: (id: string) => void;
  clearSelected: () => void;
  setFilters: (filters: Partial<CandidateFilters>) => void;
};

export const useCandidateStore = create<CandidateStore>((set) => ({
  selectedIds: [],
  filters: {
    search: "",
    country: "",
    aryanStatus: "",
    pccStatus: "",
    attestationStatus: "",
  },
  setSelectedIds: (ids) => set({ selectedIds: ids }),
  toggleSelected: (id) =>
    set((s) => ({
      selectedIds: s.selectedIds.includes(id)
        ? s.selectedIds.filter((x) => x !== id)
        : [...s.selectedIds, id],
    })),
  clearSelected: () => set({ selectedIds: [] }),
  setFilters: (filters) =>
    set((s) => ({ filters: { ...s.filters, ...filters } })),
}));
