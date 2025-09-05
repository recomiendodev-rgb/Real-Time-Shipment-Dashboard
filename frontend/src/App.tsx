import { useEffect } from 'react';
import { Truck, RefreshCw, User, Users } from 'lucide-react';

import { ShipmentCard } from './components/ShipmentCard';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorMessage } from './components/ErrorMessage';
import { useShipmentsQuery, useMarkDeliveredMutation, useUser } from './hooks';
import { TEST_USERS, TestUser } from './lib/supabase';

function App() {
  const { currentUser, switchUser } = useUser();
  const {
    data: shipments = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useShipmentsQuery(currentUser);

  const markDeliveredMutation = useMarkDeliveredMutation(currentUser);

  useEffect(() => {
    // Auto-refresh every 30 seconds to detect manual DB changes
    const interval = setInterval(() => {
      refetch();
    }, 30000);

    return () => clearInterval(interval);
  }, [refetch]);

  const handleRefresh = () => {
    refetch();
  };

  const handleUserSwitch = (user: TestUser) => {
    switchUser(user);
  };

  const handleMarkDelivered = async (id: string) => {
    try {
      await markDeliveredMutation.mutateAsync({ id });
    } catch (error) {
      // Error handling is done by TanStack Query
      console.error('Failed to mark shipment as delivered:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <Truck className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Shipment Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={handleRefresh}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* User switcher and current user info */}
          <div className="mt-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-500 flex-shrink-0" />
              <span className="text-gray-700 text-sm sm:text-base">
                Logged in as: <strong>{TEST_USERS[currentUser].name}</strong>
                <span className="block sm:inline">
                  {' '}
                  ({TEST_USERS[currentUser].email})
                </span>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-500">Switch user:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(TEST_USERS) as TestUser[]).map(user => (
                  <button
                    key={user}
                    onClick={() => handleUserSwitch(user)}
                    className={`px-3 py-1 rounded-md text-sm transition-colors ${
                      currentUser === user
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {TEST_USERS[user].name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-gray-600 mt-2">
            Real-time tracking of your shipments with Row Level Security
          </p>
        </div>

        {isLoading && (
          <div className="flex justify-center py-12">
            <LoadingSpinner />
          </div>
        )}

        {isError && (
          <ErrorMessage
            message={
              error instanceof Error ? error.message : 'An error occurred'
            }
            onRetry={handleRefresh}
          />
        )}

        {!isLoading && !isError && (
          <>
            {shipments.length === 0 ? (
              <div className="text-center py-12">
                <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No shipments found
                </h3>
                <p className="text-gray-500">
                  There are currently no shipments to display.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:gap-6">
                {shipments.map(shipment => (
                  <ShipmentCard
                    key={shipment.id}
                    shipment={shipment}
                    onMarkDelivered={handleMarkDelivered}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
