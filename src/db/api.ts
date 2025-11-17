import { supabase } from "./supabase";
import type { 
  Donor, 
  PatientRequest, 
  DonorFormData, 
  PatientRequestFormData, 
  MatchedDonor, 
  BloodAvailability,
  Hospital,
  HospitalFormData,
  BloodBank,
  BloodBankFormData,
  BloodInventory,
  EmergencyRequest,
  EmergencyRequestFormData,
  DonorVerification,
  SmsAlert,
  NearbyDonor,
  GPSCoordinates,
  SMSNotification,
  NotificationPreferences
} from "@/types/types";

const BLOOD_COMPATIBILITY: Record<string, string[]> = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};

export async function createDonor(donorData: DonorFormData): Promise<Donor | null> {
  const { data, error } = await supabase
    .from("donors")
    .insert([donorData])
    .select()
    .maybeSingle();

  if (error) {
    console.error("Error creating donor:", error);
    throw new Error(error.message);
  }

  return data;
}

export async function getAllDonors(): Promise<Donor[]> {
  const { data, error } = await supabase
    .from("donors")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching donors:", error);
    return [];
  }

  return Array.isArray(data) ? data : [];
}

export async function updateDonorAvailability(donorId: string, availability: boolean): Promise<void> {
  const { error } = await supabase
    .from("donors")
    .update({ availability_status: availability })
    .eq("id", donorId);

  if (error) {
    console.error("Error updating donor availability:", error);
    throw new Error(error.message);
  }
}

export async function createPatientRequest(requestData: PatientRequestFormData): Promise<PatientRequest | null> {
  const { data, error } = await supabase
    .from("patient_requests")
    .insert([{ ...requestData, status: "Active" }])
    .select()
    .maybeSingle();

  if (error) {
    console.error("Error creating patient request:", error);
    throw new Error(error.message);
  }

  return data;
}

export async function getAllPatientRequests(): Promise<PatientRequest[]> {
  const { data, error } = await supabase
    .from("patient_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching patient requests:", error);
    return [];
  }

  return Array.isArray(data) ? data : [];
}

export async function updateRequestStatus(requestId: string, status: string): Promise<void> {
  const { error } = await supabase
    .from("patient_requests")
    .update({ status })
    .eq("id", requestId);

  if (error) {
    console.error("Error updating request status:", error);
    throw new Error(error.message);
  }
}

export async function findMatchingDonors(bloodTypeNeeded: string, location: string): Promise<MatchedDonor[]> {
  const { data: allDonors, error } = await supabase
    .from("donors")
    .select("*")
    .eq("availability_status", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching donors for matching:", error);
    return [];
  }

  if (!Array.isArray(allDonors)) {
    return [];
  }

  const compatibleBloodTypes = Object.entries(BLOOD_COMPATIBILITY)
    .filter(([_, canDonateTo]) => canDonateTo.includes(bloodTypeNeeded))
    .map(([bloodType]) => bloodType);

  const matchedDonors: MatchedDonor[] = allDonors
    .filter((donor) => compatibleBloodTypes.includes(donor.blood_type))
    .map((donor) => {
      let score = 0;

      if (donor.blood_type === bloodTypeNeeded) {
        score += 100;
      } else {
        score += 50;
      }

      const donorLocationLower = donor.location.toLowerCase();
      const requestLocationLower = location.toLowerCase();
      
      if (donorLocationLower === requestLocationLower) {
        score += 50;
      } else if (donorLocationLower.includes(requestLocationLower) || requestLocationLower.includes(donorLocationLower)) {
        score += 25;
      }

      return {
        ...donor,
        match_score: score,
      };
    })
    .sort((a, b) => b.match_score - a.match_score);

  return matchedDonors;
}

export async function getStatistics(): Promise<{ totalDonors: number; totalRequests: number; activeRequests: number }> {
  const [donorsResult, requestsResult, activeRequestsResult] = await Promise.all([
    supabase.from("donors").select("id", { count: "exact", head: true }),
    supabase.from("patient_requests").select("id", { count: "exact", head: true }),
    supabase.from("patient_requests").select("id", { count: "exact", head: true }).eq("status", "Active"),
  ]);

  return {
    totalDonors: donorsResult.count || 0,
    totalRequests: requestsResult.count || 0,
    activeRequests: activeRequestsResult.count || 0,
  };
}

export async function getBloodAvailabilityByLocation(searchLocation?: string): Promise<BloodAvailability[]> {
  const { data: allDonors, error } = await supabase
    .from("donors")
    .select("*")
    .eq("availability_status", true)
    .order("blood_type", { ascending: true });

  if (error) {
    console.error("Error fetching blood availability:", error);
    return [];
  }

  if (!Array.isArray(allDonors)) {
    return [];
  }

  let filteredDonors = allDonors;

  if (searchLocation) {
    const searchLower = searchLocation.toLowerCase();
    filteredDonors = allDonors.filter((donor) =>
      donor.location.toLowerCase().includes(searchLower)
    );
  }

  const bloodTypeMap = new Map<string, { donors: Donor[]; locations: Set<string> }>();

  for (const donor of filteredDonors) {
    if (!bloodTypeMap.has(donor.blood_type)) {
      bloodTypeMap.set(donor.blood_type, { donors: [], locations: new Set() });
    }
    const entry = bloodTypeMap.get(donor.blood_type);
    if (entry) {
      entry.donors.push(donor);
      entry.locations.add(donor.location);
    }
  }

  const availability: BloodAvailability[] = [];
  const bloodTypes = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

  for (const bloodType of bloodTypes) {
    const entry = bloodTypeMap.get(bloodType);
    availability.push({
      blood_type: bloodType,
      available_donors: entry?.donors.length || 0,
      locations: entry ? Array.from(entry.locations) : [],
      donors: entry?.donors || [],
    });
  }

  return availability;
}

export async function getCurrentUserLocation(): Promise<GPSCoordinates | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      console.error("Geolocation is not supported by this browser");
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.error("Error getting location:", error);
        resolve(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
}

export async function createHospital(hospitalData: HospitalFormData): Promise<Hospital | null> {
  const { data, error } = await supabase
    .from("hospitals")
    .insert([hospitalData])
    .select()
    .maybeSingle();

  if (error) {
    console.error("Error creating hospital:", error);
    throw new Error(error.message);
  }

  return data;
}

export async function getAllHospitals(): Promise<Hospital[]> {
  const { data, error } = await supabase
    .from("hospitals")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching hospitals:", error);
    return [];
  }

  return Array.isArray(data) ? data : [];
}

export async function getHospitalById(hospitalId: string): Promise<Hospital | null> {
  const { data, error } = await supabase
    .from("hospitals")
    .select("*")
    .eq("id", hospitalId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching hospital:", error);
    return null;
  }

  return data;
}

export async function createBloodBank(bloodBankData: BloodBankFormData): Promise<BloodBank | null> {
  const { data, error } = await supabase
    .from("blood_banks")
    .insert([bloodBankData])
    .select()
    .maybeSingle();

  if (error) {
    console.error("Error creating blood bank:", error);
    throw new Error(error.message);
  }

  return data;
}

export async function getAllBloodBanks(): Promise<BloodBank[]> {
  const { data, error } = await supabase
    .from("blood_banks")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching blood banks:", error);
    return [];
  }

  return Array.isArray(data) ? data : [];
}

export async function getBloodInventory(bloodBankId: string): Promise<BloodInventory[]> {
  const { data, error } = await supabase
    .from("blood_inventory")
    .select("*")
    .eq("blood_bank_id", bloodBankId)
    .order("blood_type", { ascending: true });

  if (error) {
    console.error("Error fetching blood inventory:", error);
    return [];
  }

  return Array.isArray(data) ? data : [];
}

export async function updateBloodInventory(
  bloodBankId: string,
  bloodType: string,
  unitsAvailable: number
): Promise<void> {
  const { error } = await supabase
    .from("blood_inventory")
    .upsert({
      blood_bank_id: bloodBankId,
      blood_type: bloodType,
      units_available: unitsAvailable,
      last_updated: new Date().toISOString(),
    }, {
      onConflict: "blood_bank_id,blood_type"
    });

  if (error) {
    console.error("Error updating blood inventory:", error);
    throw new Error(error.message);
  }
}

export async function createEmergencyRequest(emergencyData: EmergencyRequestFormData): Promise<EmergencyRequest | null> {
  const { data, error } = await supabase
    .from("emergency_requests")
    .insert([emergencyData])
    .select()
    .maybeSingle();

  if (error) {
    console.error("Error creating emergency request:", error);
    throw new Error(error.message);
  }

  return data;
}

export async function getAllEmergencyRequests(): Promise<EmergencyRequest[]> {
  const { data, error } = await supabase
    .from("emergency_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching emergency requests:", error);
    return [];
  }

  return Array.isArray(data) ? data : [];
}

export async function getActiveEmergencyRequests(): Promise<EmergencyRequest[]> {
  const { data, error } = await supabase
    .from("emergency_requests")
    .select("*")
    .eq("status", "active")
    .order("priority_level", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching active emergency requests:", error);
    return [];
  }

  return Array.isArray(data) ? data : [];
}

export async function updateEmergencyRequestStatus(
  requestId: string,
  status: 'active' | 'resolved' | 'expired'
): Promise<void> {
  const updateData: { status: string; resolved_at?: string } = { status };
  if (status === 'resolved') {
    updateData.resolved_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("emergency_requests")
    .update(updateData)
    .eq("id", requestId);

  if (error) {
    console.error("Error updating emergency request status:", error);
    throw new Error(error.message);
  }
}

export async function sendOTPVerification(donorId: string, phoneNumber: string): Promise<string> {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  const { error } = await supabase
    .from("donor_verifications")
    .insert([{
      donor_id: donorId,
      verification_type: 'otp',
      verification_data: otp,
      is_verified: false,
    }]);

  if (error) {
    console.error("Error creating OTP verification:", error);
    throw new Error(error.message);
  }

  await logSmsAlert({
    recipient_type: 'donor',
    recipient_id: donorId,
    phone_number: phoneNumber,
    message: `Your Blood Bridge verification code is: ${otp}`,
    alert_type: 'verification',
  });

  return otp;
}

export async function verifyOTP(donorId: string, otp: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("donor_verifications")
    .select("*")
    .eq("donor_id", donorId)
    .eq("verification_type", "otp")
    .eq("verification_data", otp)
    .eq("is_verified", false)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return false;
  }

  const createdAt = new Date(data.created_at);
  const now = new Date();
  const diffMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);

  if (diffMinutes > 10) {
    return false;
  }

  const { error: updateError } = await supabase
    .from("donor_verifications")
    .update({
      is_verified: true,
      verified_at: new Date().toISOString(),
    })
    .eq("id", data.id);

  if (updateError) {
    console.error("Error updating verification status:", error);
    return false;
  }

  await supabase
    .from("donors")
    .update({ is_verified: true })
    .eq("id", donorId);

  return true;
}

export async function logSmsAlert(alertData: Omit<SmsAlert, 'id' | 'status' | 'sent_at' | 'created_at'>): Promise<void> {
  const { error } = await supabase
    .from("sms_alerts_log")
    .insert([alertData]);

  if (error) {
    console.error("Error logging SMS alert:", error);
  }
}

export async function findNearbyDonors(
  latitude: number,
  longitude: number,
  radiusKm: number = 50,
  bloodType?: string
): Promise<NearbyDonor[]> {
  const { data, error } = await supabase
    .rpc("find_nearby_donors", {
      search_lat: latitude,
      search_lon: longitude,
      radius_km: radiusKm,
      required_blood_type: bloodType || null,
    });

  if (error) {
    console.error("Error finding nearby donors:", error);
    return [];
  }

  return Array.isArray(data) ? data : [];
}

export async function updateDonorLocation(donorId: string, latitude: number, longitude: number): Promise<void> {
  const { error } = await supabase
    .from("donors")
    .update({
      latitude,
      longitude,
      last_location_update: new Date().toISOString(),
    })
    .eq("id", donorId);

  if (error) {
    console.error("Error updating donor location:", error);
    throw new Error(error.message);
  }
}

export async function sendEmergencyAlerts(
  emergencyRequestId: string,
  patientRequest: PatientRequest,
  nearbyDonors: NearbyDonor[]
): Promise<void> {
  const alertPromises = nearbyDonors.map((donor) =>
    logSmsAlert({
      recipient_type: 'donor',
      recipient_id: donor.donor_id,
      phone_number: donor.contact_number,
      message: `EMERGENCY: ${patientRequest.blood_type_needed} blood needed urgently at ${patientRequest.hospital_location}. You are ${donor.distance_km.toFixed(1)}km away. Contact: ${patientRequest.contact_info}`,
      alert_type: 'emergency',
    })
  );

  await Promise.all(alertPromises);
}

// SMS Notification Functions

export async function sendOTPToPhone(phone: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    phone: phone,
  });

  if (error) throw error;
}

export async function verifyPhoneOTP(phone: string, otp: string): Promise<boolean> {
  const { data, error } = await supabase.auth.verifyOtp({
    phone: phone,
    token: otp,
    type: 'sms',
  });

  if (error) {
    console.error('OTP verification error:', error);
    return false;
  }

  return !!data.session;
}

export async function updateDonorVerification(
  donorId: string,
  updates: {
    is_phone_verified?: boolean;
    is_aadhar_verified?: boolean;
    aadhar_number?: string;
  }
): Promise<void> {
  const updateData: Record<string, unknown> = { ...updates };
  
  if (updates.is_phone_verified || updates.is_aadhar_verified) {
    updateData.verification_date = new Date().toISOString();
  }

  const { error } = await supabase
    .from('donors')
    .update(updateData)
    .eq('id', donorId);

  if (error) throw error;
}

export async function getSMSNotifications(
  recipientId: string,
  recipientType: string
): Promise<SMSNotification[]> {
  const { data, error } = await supabase
    .from('sms_notifications')
    .select('*')
    .eq('recipient_id', recipientId)
    .eq('recipient_type', recipientType)
    .order('sent_at', { ascending: false })
    .limit(50);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getNotificationPreferences(
  userId: string,
  userType: string
): Promise<NotificationPreferences | null> {
  const { data, error } = await supabase
    .from('notification_preferences')
    .select('*')
    .eq('user_id', userId)
    .eq('user_type', userType)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateNotificationPreferences(
  userId: string,
  userType: string,
  preferences: Partial<NotificationPreferences>
): Promise<void> {
  const { error } = await supabase.rpc('update_notification_preferences', {
    p_user_id: userId,
    p_user_type: userType,
    p_sms_enabled: preferences.sms_enabled ?? null,
    p_email_enabled: preferences.email_enabled ?? null,
    p_emergency_alerts: preferences.emergency_alerts ?? null,
    p_match_notifications: preferences.match_notifications ?? null,
    p_status_updates: preferences.status_updates ?? null,
    p_reminders: preferences.reminders ?? null,
  });

  if (error) throw error;
}

export async function sendEmergencySMSAlerts(
  emergencyId: string,
  bloodType: string,
  hospitalName: string,
  unitsNeeded: number,
  timeWindow: number,
  latitude: number,
  longitude: number,
  radiusKm: number = 50
): Promise<{ donor_id: string; phone_number: string; distance_km: number }[]> {
  const { data, error } = await supabase.rpc('send_emergency_sms_alerts', {
    p_emergency_id: emergencyId,
    p_blood_type: bloodType,
    p_hospital_name: hospitalName,
    p_units_needed: unitsNeeded,
    p_time_window: timeWindow,
    p_latitude: latitude,
    p_longitude: longitude,
    p_radius_km: radiusKm,
  });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function sendDonorMatchNotification(
  patientRequestId: string,
  patientPhone: string,
  donorCount: number
): Promise<string> {
  const { data, error } = await supabase.rpc('send_donor_match_notification', {
    p_patient_request_id: patientRequestId,
    p_patient_phone: patientPhone,
    p_donor_count: donorCount,
  });

  if (error) throw error;
  return data;
}

export async function sendStatusUpdateNotification(
  requestId: string,
  phone: string,
  oldStatus: string,
  newStatus: string
): Promise<string> {
  const { data, error } = await supabase.rpc('send_status_update_notification', {
    p_request_id: requestId,
    p_phone: phone,
    p_old_status: oldStatus,
    p_new_status: newStatus,
  });

  if (error) throw error;
  return data;
}

export async function createSMSNotification(notification: {
  recipient_id?: string;
  recipient_type: string;
  phone_number: string;
  message_type: string;
  message_content: string;
  metadata?: Record<string, unknown>;
}): Promise<SMSNotification> {
  const { data, error } = await supabase
    .from('sms_notifications')
    .insert([notification])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getAllSMSNotifications(limit: number = 100): Promise<SMSNotification[]> {
  const { data, error } = await supabase
    .from('sms_notifications')
    .select('*')
    .order('sent_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function updateSMSNotificationStatus(
  notificationId: string,
  status: string,
  errorMessage?: string
): Promise<void> {
  const updateData: Record<string, unknown> = { status };
  
  if (status === 'delivered') {
    updateData.delivered_at = new Date().toISOString();
  }
  
  if (errorMessage) {
    updateData.error_message = errorMessage;
  }

  const { error } = await supabase
    .from('sms_notifications')
    .update(updateData)
    .eq('id', notificationId);

  if (error) throw error;
}

