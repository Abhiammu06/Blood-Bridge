import { supabase } from "./supabase";
import type { Donor, PatientRequest, DonorFormData, PatientRequestFormData, MatchedDonor } from "@/types/types";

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

export interface BloodAvailability {
  blood_type: string;
  available_donors: number;
  locations: string[];
  donors: Donor[];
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
