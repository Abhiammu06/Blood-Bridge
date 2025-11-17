export interface Donor {
  id: string;
  name: string;
  age: number;
  gender: string;
  contact_number: string;
  email: string | null;
  blood_type: string;
  location: string;
  medical_history: string | null;
  availability_status: boolean;
  latitude: number | null;
  longitude: number | null;
  is_verified: boolean;
  last_location_update: string | null;
  created_at: string;
}

export interface PatientRequest {
  id: string;
  patient_name: string;
  contact_info: string;
  blood_type_needed: string;
  urgency_level: string;
  hospital_location: string;
  units_needed: number;
  additional_notes: string | null;
  status: string;
  hospital_id: string | null;
  is_emergency: boolean;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface Match {
  id: string;
  donor_id: string;
  request_id: string;
  match_score: number | null;
  created_at: string;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  contact_number: string;
  email: string | null;
  admin_user_id: string | null;
  latitude: number | null;
  longitude: number | null;
  is_verified: boolean;
  created_at: string;
}

export interface BloodBank {
  id: string;
  name: string;
  hospital_id: string | null;
  address: string;
  contact_number: string;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface BloodInventory {
  id: string;
  blood_bank_id: string;
  blood_type: string;
  units_available: number;
  last_updated: string;
}

export interface EmergencyRequest {
  id: string;
  patient_request_id: string;
  hospital_id: string | null;
  priority_level: 'critical' | 'urgent' | 'high';
  time_window_minutes: number;
  status: 'active' | 'resolved' | 'expired';
  resolved_at: string | null;
  created_at: string;
}

export interface DonorVerification {
  id: string;
  donor_id: string;
  verification_type: 'otp' | 'aadhar';
  verification_data: string | null;
  is_verified: boolean;
  verified_at: string | null;
  created_at: string;
}

export interface SmsAlert {
  id: string;
  recipient_type: 'donor' | 'patient' | 'hospital';
  recipient_id: string;
  phone_number: string;
  message: string;
  alert_type: 'emergency' | 'match' | 'verification' | 'reminder';
  status: 'pending' | 'sent' | 'failed';
  sent_at: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  phone: string | null;
  email: string | null;
  full_name: string | null;
  role: 'donor' | 'patient' | 'hospital_admin' | 'blood_bank_admin' | 'super_admin';
  donor_id: string | null;
  hospital_id: string | null;
  created_at: string;
}

export interface DonorFormData {
  name: string;
  age: number;
  gender: string;
  contact_number: string;
  email: string;
  blood_type: string;
  location: string;
  medical_history: string;
  availability_status: boolean;
  latitude?: number;
  longitude?: number;
}

export interface PatientRequestFormData {
  patient_name: string;
  contact_info: string;
  blood_type_needed: string;
  urgency_level: string;
  hospital_location: string;
  units_needed: number;
  additional_notes: string;
  hospital_id?: string;
  is_emergency?: boolean;
  latitude?: number;
  longitude?: number;
}

export interface HospitalFormData {
  name: string;
  address: string;
  city: string;
  state: string;
  contact_number: string;
  email: string;
  latitude?: number;
  longitude?: number;
}

export interface BloodBankFormData {
  name: string;
  hospital_id: string;
  address: string;
  contact_number: string;
  latitude?: number;
  longitude?: number;
}

export interface EmergencyRequestFormData {
  patient_request_id: string;
  hospital_id: string;
  priority_level: 'critical' | 'urgent' | 'high';
  time_window_minutes: number;
}

export interface MatchedDonor extends Donor {
  match_score: number;
  distance_km?: number;
}

export interface BloodAvailability {
  blood_type: string;
  available_donors: number;
  locations: string[];
  donors: Donor[];
}

export interface NearbyDonor {
  donor_id: string;
  donor_name: string;
  blood_type: string;
  distance_km: number;
  latitude: number;
  longitude: number;
  contact_number: string;
}

export interface GPSCoordinates {
  latitude: number;
  longitude: number;
}
