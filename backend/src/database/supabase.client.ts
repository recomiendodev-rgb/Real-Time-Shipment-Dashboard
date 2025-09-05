import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error(
    'Missing Supabase configuration. Please check your environment variables.'
  );
}

// Admin client for server-side operations
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Function to create client with specific user JWT
export const createSupabaseClientWithAuth = (jwt: string) => {
  return createClient(supabaseUrl, process.env.SUPABASE_ANON_KEY || '', {
    global: {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    },
  });
};

// Function to simulate RLS by filtering data based on user ID
export const getShipmentsForUser = async (userId: string) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('shipments')
      .select('*')
      .eq('user_id', userId)
      .order('estimated_delivery', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch shipments: ${error.message}`);
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching shipments for user:', error);
    throw error;
  }
};

// Function to update shipment for a specific user (with ownership check)
export const updateShipmentForUser = async (
  shipmentId: string,
  userId: string,
  updateData: any
) => {
  try {
    // First check if the shipment belongs to the user
    const { data: existingShipment, error: fetchError } = await supabaseAdmin
      .from('shipments')
      .select('*')
      .eq('id', shipmentId)
      .eq('user_id', userId)
      .single();

    if (fetchError || !existingShipment) {
      throw new Error('Shipment not found or access denied');
    }

    // Check if already delivered
    if (existingShipment.actual_delivery) {
      throw new Error('Shipment is already marked as delivered');
    }

    // Update the shipment
    const { data, error } = await supabaseAdmin
      .from('shipments')
      .update(updateData)
      .eq('id', shipmentId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update shipment: ${error.message}`);
    }

    return data;
  } catch (error) {
    console.error('Error updating shipment for user:', error);
    throw error;
  }
};
