/*
# Blood Donation Platform Database Schema

## 1. New Tables

### donors
Stores information about blood donors who register on the platform.
- `id` (uuid, primary key, default: gen_random_uuid())
- `name` (text, not null) - Donor's full name
- `age` (integer, not null) - Donor's age
- `gender` (text, not null) - Donor's gender
- `contact_number` (text, not null) - Phone number for contact
- `email` (text, unique) - Email address
- `blood_type` (text, not null) - Blood type (A+, A-, B+, B-, AB+, AB-, O+, O-)
- `location` (text, not null) - Address/location of donor
- `medical_history` (text) - Brief medical history
- `availability_status` (boolean, default: true) - Whether donor is currently available
- `created_at` (timestamptz, default: now())

### patient_requests
Stores blood requests submitted by patients or hospitals.
- `id` (uuid, primary key, default: gen_random_uuid())
- `patient_name` (text, not null) - Patient's name
- `contact_info` (text, not null) - Contact information
- `blood_type_needed` (text, not null) - Required blood type
- `urgency_level` (text, not null) - Urgency level (Critical, High, Medium, Low)
- `hospital_location` (text, not null) - Hospital/location
- `units_needed` (integer, not null) - Number of blood units needed
- `additional_notes` (text) - Additional information
- `status` (text, default: 'Active') - Request status (Active, Fulfilled, Cancelled)
- `created_at` (timestamptz, default: now())

### matches
Tracks matching history between donors and patient requests.
- `id` (uuid, primary key, default: gen_random_uuid())
- `donor_id` (uuid, references donors(id))
- `request_id` (uuid, references patient_requests(id))
- `match_score` (integer) - Matching score based on compatibility
- `created_at` (timestamptz, default: now())

## 2. Security

This is a public platform where:
- Anyone can register as a donor
- Anyone can submit patient requests
- Anyone can view matching results
- Admin dashboard is accessible to all for monitoring purposes

Therefore, RLS is NOT enabled on any tables to allow public access for maximum visibility and ease of use.

## 3. Indexes

Create indexes on frequently queried columns for performance:
- blood_type on donors table
- blood_type_needed on patient_requests table
- availability_status on donors table
- status on patient_requests table

## 4. Notes

- Blood type compatibility will be handled in application logic
- Location-based matching will use text comparison (can be enhanced with geocoding later)
- All data is publicly accessible to facilitate emergency blood donation matching
*/

-- Create donors table
CREATE TABLE IF NOT EXISTS donors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  age integer NOT NULL,
  gender text NOT NULL,
  contact_number text NOT NULL,
  email text UNIQUE,
  blood_type text NOT NULL,
  location text NOT NULL,
  medical_history text,
  availability_status boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create patient_requests table
CREATE TABLE IF NOT EXISTS patient_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name text NOT NULL,
  contact_info text NOT NULL,
  blood_type_needed text NOT NULL,
  urgency_level text NOT NULL,
  hospital_location text NOT NULL,
  units_needed integer NOT NULL,
  additional_notes text,
  status text DEFAULT 'Active',
  created_at timestamptz DEFAULT now()
);

-- Create matches table
CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id uuid REFERENCES donors(id) ON DELETE CASCADE,
  request_id uuid REFERENCES patient_requests(id) ON DELETE CASCADE,
  match_score integer,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_donors_blood_type ON donors(blood_type);
CREATE INDEX IF NOT EXISTS idx_donors_availability ON donors(availability_status);
CREATE INDEX IF NOT EXISTS idx_requests_blood_type ON patient_requests(blood_type_needed);
CREATE INDEX IF NOT EXISTS idx_requests_status ON patient_requests(status);
CREATE INDEX IF NOT EXISTS idx_matches_donor ON matches(donor_id);
CREATE INDEX IF NOT EXISTS idx_matches_request ON matches(request_id);
