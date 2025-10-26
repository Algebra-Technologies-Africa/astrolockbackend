export interface Device {
  id: string;
  android_id: string;
  imei1?: string | null;
  imei2?: string | null;
  serial_number?: string | null;
  device_model?: string | null;
  manufacturer?: string | null;
  android_version?: string | null;
  sim_serial_1?: string | null;
  sim_serial_2?: string | null;
  phone_number_1?: string | null;
  phone_number_2?: string | null;
  sim_slots?: number | null;
  original_sim_serial?: string | null;
  original_imei?: string | null;
  company?: string | null;
  is_locked?: boolean | null;
  is_permanent_unlock?: boolean | null;
  is_blocked?: boolean | null;
  is_online?: boolean | null;
  balance?: number | null;
  total_debt?: number | null;
  days_remaining?: number | null;
  registered?: boolean | null;
  registered_at?: Date | null;
  registration_method?: string | null;
  device_token_hash?: string | null;
  token_salt?: string | null;
  token_expires?: Date | null;
  last_token_used_at?: Date | null;
  last_latitude?: number | null;
  last_longitude?: number | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  last_seen?: Date | null;
}

export interface CreateDeviceInput extends Omit<Device, 'id' | 'created_at' | 'updated_at'> {}
export interface UpdateDeviceInput extends Partial<CreateDeviceInput> {}