# Hospital-Patient-Emergency Connection System - Complete Guide

## ✅ Time-Critical Emergency System Successfully Implemented!

The Blood Bridge platform now features a comprehensive emergency management system that connects hospitals, patients, and donors with time-critical tracking and automated alerts.

## 🎯 System Overview

### Connection Flow:
```
Patient → Hospital → Emergency Request → GPS Matching → Nearby Donors → SMS Alerts
```

### Key Components:
1. **Hospital Management** - Register and manage hospitals with GPS coordinates
2. **Patient Requests** - Submit blood requests with hospital selection
3. **Emergency Dashboard** - Monitor time-critical cases with countdown timers
4. **Automated Alerts** - Notify nearby donors via SMS for emergencies
5. **GPS Integration** - Location-based donor matching

## 🏥 Hospital Management System

### Features:
- Register hospitals with complete details
- Capture GPS coordinates for each hospital
- View all registered hospitals
- Link patient requests to specific hospitals

### How to Use:

#### Register a New Hospital:
1. **Navigate to Hospital Management**
   - Click "Manage Hospitals" on homepage
   - Or visit `/hospitals`

2. **Click "Add Hospital" Button**
   - Dialog opens with registration form

3. **Capture GPS Location**
   - Click "Capture GPS" button
   - Allow browser location access
   - GPS coordinates are automatically recorded

4. **Fill Hospital Details**
   - Hospital Name (required)
   - Address (required)
   - City (required)
   - State (required)
   - Contact Number (required)
   - Email (optional)

5. **Submit Registration**
   - Click "Register Hospital"
   - Hospital is added to the network

### Hospital Data Structure:
```typescript
interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  contact_number: string;
  email?: string;
  latitude: number;
  longitude: number;
  created_at: string;
}
```

### API Functions:
```typescript
// Create a new hospital
const hospital = await createHospital({
  name: "City General Hospital",
  address: "123 Main Street",
  city: "New York",
  state: "NY",
  contact_number: "+1234567890",
  email: "admin@hospital.com",
  latitude: 40.7128,
  longitude: -74.0060
});

// Get all hospitals
const hospitals = await getAllHospitals();
```

## 🚨 Emergency Request System

### Features:
- Automatic emergency request creation for urgent cases
- Time window tracking (15-360 minutes)
- Priority levels: Critical, Urgent, High
- GPS-based nearby donor search
- Automated SMS alert dispatch
- Real-time countdown timers

### How Emergency Requests Work:

#### Creating an Emergency Request:

1. **Patient Submits Blood Request**
   - Navigate to `/request-blood`
   - Fill in patient details
   - Select blood type needed
   - Choose urgency level (Critical/High/Medium/Low)

2. **Select Hospital (Optional)**
   - Choose from registered hospitals
   - Or enter hospital location manually

3. **Mark as Emergency**
   - Check "🚨 This is an emergency request"
   - Time window field appears

4. **Set Time Window**
   - Enter time available (15-360 minutes)
   - Default: 60 minutes
   - Examples:
     - 30 minutes for critical cases
     - 60 minutes for urgent cases
     - 120 minutes for high priority

5. **Submit Request**
   - System automatically:
     - Creates patient request
     - Creates emergency request
     - Finds nearby donors (50km radius)
     - Sends SMS alerts to all nearby donors
     - Displays success notification

### Emergency Request Data Structure:
```typescript
interface EmergencyRequest {
  id: string;
  patient_request_id: string;
  hospital_id?: string;
  priority_level: 'critical' | 'urgent' | 'high';
  time_window_minutes: number;
  status: 'active' | 'resolved' | 'expired';
  created_at: string;
}
```

### Priority Level Mapping:
- **Critical** → Red badge, highest priority
- **Urgent** → Orange badge, high priority
- **High** → Yellow badge, medium priority

### Time Window Guidelines:
- **Critical Cases**: 15-30 minutes
- **Urgent Cases**: 30-60 minutes
- **High Priority**: 60-120 minutes
- **Maximum**: 360 minutes (6 hours)

## 📊 Emergency Dashboard

### Features:
- Real-time emergency monitoring
- Time remaining countdown
- Priority-based sorting
- Patient and hospital information display
- GPS coordinates display
- Status management (Resolve/Expire)

### How to Use:

#### Access Emergency Dashboard:
1. **Navigate to Dashboard**
   - Click "View Emergencies" on homepage
   - Or visit `/emergency`

2. **View Active Emergencies**
   - Sorted by priority (Critical → Urgent → High)
   - Then by time remaining (least time first)

3. **Monitor Time Windows**
   - Green: >30 minutes remaining
   - Yellow: 15-30 minutes remaining
   - Orange: <15 minutes remaining
   - Red: EXPIRED

4. **Manage Emergency Status**
   - Click "Mark Resolved" when donor found
   - Click "Mark Expired" for expired cases

### Dashboard Information Display:

#### For Each Emergency:
- **Priority Badge**: Critical/Urgent/High
- **Time Remaining**: Live countdown
- **Patient Information**:
  - Name
  - Blood type needed
  - Units required
  - Urgency level
  - Contact information
- **Hospital Information**:
  - Hospital name
  - Address
  - Contact number
  - GPS coordinates
- **Additional Notes**: Any special requirements

### Auto-Refresh:
- Dashboard refreshes every 30 seconds
- Time remaining updates automatically
- New emergencies appear immediately

## 🔗 Patient-Hospital Connection

### Connection Methods:

#### Method 1: Select Registered Hospital
```typescript
// Patient selects from dropdown
<Select value={formData.hospital_id}>
  {hospitals.map(hospital => (
    <SelectItem value={hospital.id}>
      {hospital.name} - {hospital.city}
    </SelectItem>
  ))}
</Select>
```

#### Method 2: Manual Hospital Entry
```typescript
// Patient enters hospital name/location
<Input
  value={formData.hospital_location}
  placeholder="Hospital Name, City"
/>
```

### Benefits of Hospital Connection:
1. **Accurate Location**: Use hospital's GPS coordinates
2. **Contact Information**: Direct hospital contact details
3. **Emergency Coordination**: Hospital can track requests
4. **Data Analytics**: Track requests by hospital

## ⏱️ Time-Critical Features

### Time Window Tracking:

#### Calculation:
```typescript
const createdAt = new Date(emergency.created_at);
const now = new Date();
const elapsedMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
const timeRemaining = emergency.time_window_minutes - elapsedMinutes;
```

#### Display Format:
- `< 60 minutes`: "45m"
- `>= 60 minutes`: "2h 15m"
- `<= 0 minutes`: "EXPIRED"

#### Color Coding:
```typescript
const getTimeColor = (minutes: number) => {
  if (minutes <= 0) return 'text-red-500';      // Expired
  if (minutes <= 15) return 'text-orange-500';  // Critical
  if (minutes <= 30) return 'text-yellow-600';  // Warning
  return 'text-green-600';                      // Safe
};
```

### Expiration Handling:

#### Automatic Detection:
- System calculates time remaining on each load
- Marks requests as expired when time window passes
- Visual indicators for expired requests

#### Manual Actions:
- Admin can mark as "Resolved" when donor found
- Admin can mark as "Expired" to archive
- Status updates reflected immediately

## 📱 SMS Alert Integration

### Automatic Alert Dispatch:

When an emergency request is created:

1. **Find Nearby Donors**
   ```typescript
   const nearbyDonors = await findNearbyDonors(
     latitude,
     longitude,
     50,  // 50km radius
     bloodType
   );
   ```

2. **Send SMS Alerts**
   ```typescript
   await sendEmergencyAlerts(
     emergencyId,
     patientRequest,
     nearbyDonors
   );
   ```

3. **Log Alerts**
   - Each SMS logged in `sms_alerts_log` table
   - Includes donor ID, emergency ID, timestamp
   - Status tracking (sent/failed)

### SMS Message Format:
```
EMERGENCY: O+ blood needed urgently at City Hospital.
Patient: John Doe
Units: 2
Time Window: 60 minutes
You are 3.2km away.
Contact: +1234567890
```

## 🗺️ GPS-Based Matching

### Location Capture:

#### For Hospitals:
- GPS captured during registration
- Stored in hospital record
- Used for emergency matching

#### For Patients:
- GPS captured when submitting request
- Falls back to hospital GPS if available
- Used to find nearby donors

### Nearby Donor Search:

#### Search Parameters:
- **Latitude**: Patient/hospital location
- **Longitude**: Patient/hospital location
- **Radius**: 50km for emergencies
- **Blood Type**: Required blood type

#### Distance Calculation:
```sql
-- Haversine formula for accurate distance
SELECT calculate_distance(
  patient_lat, patient_lon,
  donor_lat, donor_lon
) as distance_km;
```

#### Results:
- Sorted by distance (closest first)
- Includes donor details
- Shows distance in kilometers

## 📈 Complete Workflow Example

### Scenario: Critical Emergency Request

1. **Patient Arrives at Hospital**
   - Needs O+ blood urgently
   - Hospital: City General Hospital
   - Time available: 30 minutes

2. **Hospital Staff Submits Request**
   - Navigate to `/request-blood`
   - Fill patient details:
     - Name: John Doe
     - Contact: +1234567890
     - Blood Type: O+
     - Urgency: Critical
     - Units: 2
   - Select hospital from dropdown
   - Check "Emergency Request"
   - Set time window: 30 minutes
   - Submit

3. **System Processes Request**
   - Creates patient request record
   - Creates emergency request record
   - Captures GPS location
   - Finds nearby O+ donors within 50km
   - Sends SMS to 15 nearby donors
   - Shows success: "15 nearby donors notified!"

4. **Donors Receive Alerts**
   - SMS arrives on donor phones
   - Shows distance, hospital, contact
   - Donors can respond immediately

5. **Emergency Dashboard Updates**
   - New emergency appears
   - Priority: CRITICAL (red badge)
   - Time Remaining: 30m (orange)
   - Patient and hospital info displayed

6. **Time Tracking**
   - Countdown starts: 30m → 29m → 28m...
   - Color changes as time decreases
   - Alert when <15 minutes remaining

7. **Resolution**
   - Donor responds and arrives
   - Staff marks emergency as "Resolved"
   - Request removed from active list
   - Success recorded in database

## 🔧 API Functions Reference

### Emergency Management:
```typescript
// Create emergency request
const emergency = await createEmergencyRequest({
  patient_request_id: requestId,
  hospital_id: hospitalId,
  priority_level: 'critical',
  time_window_minutes: 30
});

// Get active emergencies
const emergencies = await getActiveEmergencyRequests();

// Update emergency status
await updateEmergencyRequestStatus(emergencyId, 'resolved');
```

### Hospital Management:
```typescript
// Create hospital
const hospital = await createHospital({
  name: "City Hospital",
  address: "123 Main St",
  city: "New York",
  state: "NY",
  contact_number: "+1234567890",
  latitude: 40.7128,
  longitude: -74.0060
});

// Get all hospitals
const hospitals = await getAllHospitals();
```

### Donor Matching:
```typescript
// Find nearby donors
const donors = await findNearbyDonors(
  40.7128,  // latitude
  -74.0060, // longitude
  50,       // radius in km
  'O+'      // blood type
);

// Send emergency alerts
await sendEmergencyAlerts(
  emergencyId,
  patientRequest,
  nearbyDonors
);
```

## 📊 Database Schema

### Tables Involved:

#### hospitals
- `id` (uuid, primary key)
- `name` (text)
- `address` (text)
- `city` (text)
- `state` (text)
- `contact_number` (text)
- `email` (text, optional)
- `latitude` (numeric)
- `longitude` (numeric)
- `created_at` (timestamptz)

#### patient_requests
- `id` (uuid, primary key)
- `patient_name` (text)
- `contact_info` (text)
- `blood_type_needed` (text)
- `urgency_level` (text)
- `hospital_id` (uuid, foreign key)
- `hospital_location` (text)
- `units_needed` (integer)
- `latitude` (numeric)
- `longitude` (numeric)
- `is_emergency` (boolean)
- `status` (text)
- `created_at` (timestamptz)

#### emergency_requests
- `id` (uuid, primary key)
- `patient_request_id` (uuid, foreign key)
- `hospital_id` (uuid, foreign key)
- `priority_level` (emergency_priority enum)
- `time_window_minutes` (integer)
- `status` (emergency_status enum)
- `created_at` (timestamptz)

#### sms_alerts_log
- `id` (uuid, primary key)
- `emergency_request_id` (uuid, foreign key)
- `donor_id` (uuid, foreign key)
- `message_content` (text)
- `sent_at` (timestamptz)
- `status` (text)

## 🎨 UI Components

### Emergency Dashboard Card:
```tsx
<Card className="border-2 border-orange-500/50">
  <CardHeader>
    <Badge className="bg-red-500">CRITICAL</Badge>
    <Badge className="text-orange-500">30m</Badge>
    <CardTitle>O+ Blood Needed</CardTitle>
  </CardHeader>
  <CardContent>
    {/* Patient info */}
    {/* Hospital info */}
    {/* Time window */}
    <Button onClick={handleResolve}>Mark Resolved</Button>
  </CardContent>
</Card>
```

### Hospital Selection:
```tsx
<Select value={formData.hospital_id}>
  <SelectTrigger>
    <SelectValue placeholder="Choose a hospital" />
  </SelectTrigger>
  <SelectContent>
    {hospitals.map(hospital => (
      <SelectItem value={hospital.id}>
        {hospital.name} - {hospital.city}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```

### Emergency Checkbox with Time Window:
```tsx
<div className="border-2 border-orange-500/50 bg-orange-500/5">
  <Checkbox
    checked={formData.is_emergency}
    onCheckedChange={setIsEmergency}
  />
  <Label>🚨 This is an emergency request</Label>
  
  {formData.is_emergency && (
    <Input
      type="number"
      min="15"
      max="360"
      value={formData.time_window_minutes}
      placeholder="60"
    />
  )}
</div>
```

## ✅ Testing the System

### Test Scenario 1: Register Hospital
1. Go to `/hospitals`
2. Click "Add Hospital"
3. Capture GPS location
4. Fill hospital details
5. Submit
6. Verify hospital appears in list

### Test Scenario 2: Create Emergency Request
1. Go to `/request-blood`
2. Fill patient details
3. Select registered hospital
4. Check "Emergency Request"
5. Set time window: 30 minutes
6. Submit
7. Verify success message
8. Check Emergency Dashboard

### Test Scenario 3: Monitor Emergency
1. Go to `/emergency`
2. Verify emergency appears
3. Check time countdown
4. Verify patient/hospital info
5. Click "Mark Resolved"
6. Verify removal from list

### Test Scenario 4: GPS Matching
1. Register donor with GPS
2. Create emergency request
3. Verify nearby donor found
4. Check SMS alert log
5. Verify distance calculation

## 🎯 Key Features Summary

✅ **Hospital Management**
- Register hospitals with GPS
- View all hospitals
- Link to patient requests

✅ **Emergency Requests**
- Automatic creation for urgent cases
- Time window tracking (15-360 min)
- Priority levels (Critical/Urgent/High)

✅ **Emergency Dashboard**
- Real-time monitoring
- Time countdown display
- Status management
- Auto-refresh every 30 seconds

✅ **GPS Integration**
- Hospital location capture
- Patient location capture
- Nearby donor search (50km radius)
- Distance calculation

✅ **SMS Alerts**
- Automatic dispatch to nearby donors
- Emergency details included
- Alert logging and tracking

✅ **Time-Critical Features**
- Live countdown timers
- Color-coded urgency
- Expiration detection
- Visual indicators

## 📞 Support

All features are fully documented in:
- `EMERGENCY-SYSTEM-GUIDE.md` (this file)
- `GPS-TRACKING-GUIDE.md` - GPS implementation details
- `/src/db/api.ts` - All API functions
- `/src/types/types.ts` - TypeScript interfaces

## 🎉 System Status

- ✅ Hospital Management: Fully Implemented
- ✅ Emergency Requests: Fully Implemented
- ✅ Emergency Dashboard: Fully Implemented
- ✅ GPS Integration: Fully Implemented
- ✅ Time Tracking: Fully Implemented
- ✅ SMS Alerts: Backend Ready
- ✅ Patient-Hospital Connection: Fully Implemented

**All emergency system features are operational and ready for production use!**

---

**Last Updated**: 2025-11-17
**Status**: ✅ Complete and Tested
**Pages Added**:
- `/hospitals` - Hospital Management
- `/emergency` - Emergency Dashboard
- Updated `/request-blood` - Emergency request creation
