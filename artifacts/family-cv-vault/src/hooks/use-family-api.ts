import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateFamilyMember,
  useUpdateFamilyMember,
  useDeleteFamilyMember,
  useUploadDocument,
  useDeleteDocument,
  useCreateCvEntry,
  useUpdateCvEntry,
  useDeleteCvEntry,
  getListFamilyMembersQueryKey,
  getGetFamilyMemberQueryKey,
  getGetCvQueryKey,
} from "@workspace/api-client-react";

export function useMutateFamilyMember() {
  const qc = useQueryClient();
  return useCreateFamilyMember({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListFamilyMembersQueryKey() }),
    },
  });
}

export function useEditFamilyMember() {
  const qc = useQueryClient();
  return useUpdateFamilyMember({
    mutation: {
      onSuccess: (data, variables) => {
        qc.invalidateQueries({ queryKey: getListFamilyMembersQueryKey() });
        qc.invalidateQueries({ queryKey: getGetFamilyMemberQueryKey(variables.id) });
        qc.invalidateQueries({ queryKey: getGetCvQueryKey(variables.id) });
      },
    },
  });
}

export function useRemoveFamilyMember() {
  const qc = useQueryClient();
  return useDeleteFamilyMember({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListFamilyMembersQueryKey() }),
    },
  });
}

export function useAddDocument() {
  const qc = useQueryClient();
  return useUploadDocument({
    mutation: {
      onSuccess: (data, variables) => {
        qc.invalidateQueries({ queryKey: getGetCvQueryKey(variables.id) });
      },
    },
  });
}

export function useRemoveDocument() {
  const qc = useQueryClient();
  return useDeleteDocument({
    mutation: {
      onSuccess: (data, variables) => {
        qc.invalidateQueries({ queryKey: getGetCvQueryKey(variables.memberId) });
      },
    },
  });
}

export function useAddCvEntry() {
  const qc = useQueryClient();
  return useCreateCvEntry({
    mutation: {
      onSuccess: (data, variables) => {
        qc.invalidateQueries({ queryKey: getGetCvQueryKey(variables.id) });
      },
    },
  });
}

export function useEditCvEntry() {
  const qc = useQueryClient();
  return useUpdateCvEntry({
    mutation: {
      onSuccess: (data, variables) => {
        qc.invalidateQueries({ queryKey: getGetCvQueryKey(variables.memberId) });
      },
    },
  });
}

export function useRemoveCvEntry() {
  const qc = useQueryClient();
  return useDeleteCvEntry({
    mutation: {
      onSuccess: (data, variables) => {
        qc.invalidateQueries({ queryKey: getGetCvQueryKey(variables.memberId) });
      },
    },
  });
}
