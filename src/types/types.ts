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
  created_at: string;
}

export interface Match {
  id: string;
  donor_id: string;
  request_id: string;
  match_score: number | null;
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
}

export interface PatientRequestFormData {
  patient_name: string;
  contact_info: string;
  blood_type_needed: string;
  urgency_level: string;
  hospital_location: string;
  units_needed: number;
  additional_notes: string;
}

export interface MatchedDonor extends Donor {
  match_score: number;
}

export interface BloodAvailability {
  blood_type: string;
  available_donors: number;
  locations: string[];
  donors: Donor[];
}
