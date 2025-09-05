import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { shipmentsApi } from '../api/shipments';
import { TEST_USERS, TestUser } from '../lib/supabase';
import { Shipment } from '../types';

// Query keys
export const shipmentKeys = {
  all: ['shipments'] as const,
  byUser: (user: TestUser) => [...shipmentKeys.all, user] as const,
};

// Hook for fetching shipments
export function useShipmentsQuery(currentUser: TestUser) {
  return useQuery({
    queryKey: shipmentKeys.byUser(currentUser),
    queryFn: async () => {
      const jwt = TEST_USERS[currentUser].jwt;
      return shipmentsApi.getAll(jwt);
    },
    enabled: !!currentUser,
  });
}

// Hook for marking shipment as delivered
export function useMarkDeliveredMutation(currentUser: TestUser) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      actualDelivery,
    }: {
      id: string;
      actualDelivery?: string;
    }) => {
      const jwt = TEST_USERS[currentUser].jwt;
      return shipmentsApi.markDelivered(id, actualDelivery, jwt);
    },
    onMutate: async ({ id }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: shipmentKeys.byUser(currentUser),
      });

      // Snapshot the previous value
      const previousShipments = queryClient.getQueryData<Shipment[]>(
        shipmentKeys.byUser(currentUser)
      );

      // Optimistically update to the new value
      if (previousShipments) {
        queryClient.setQueryData<Shipment[]>(
          shipmentKeys.byUser(currentUser),
          previousShipments.map(shipment =>
            shipment.id === id
              ? {
                  ...shipment,
                  actual_delivery: new Date().toISOString(),
                  status: 'On Time' as const,
                }
              : shipment
          )
        );
      }

      // Return a context object with the snapshotted value
      return { previousShipments };
    },
    onError: (_, __, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousShipments) {
        queryClient.setQueryData(
          shipmentKeys.byUser(currentUser),
          context.previousShipments
        );
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure server state
      queryClient.invalidateQueries({
        queryKey: shipmentKeys.byUser(currentUser),
      });
    },
  });
}
