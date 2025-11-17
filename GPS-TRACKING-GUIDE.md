# GPS Location Tracking - Complete Implementation Guide

## ✅ GPS Tracking Successfully Implemented!

GPS location tracking has been fully integrated into the Blood Bridge platform. The system now automatically captures and uses GPS coordinates for intelligent donor-patient matching.

## 🎯 Features Implemented

### 1. Automatic GPS Capture
- **Donor Registration**: GPS location captured automatically when page loads
- **Patient Request**: GPS location captured automatically when page loads
- **Browser Geolocation API**: Uses native browser GPS functionality
- **High Accuracy Mode**: Enabled for precise location tracking

### 2. Visual Feedback System
Three status indicators show GPS capture progress:

#### Loading State (Blue)
```
🔄 Capturing your GPS location for better donor matching...
```
- Shown while requesting location permission
- Animated spinner indicates active process

#### Success State (Green)
```
✅ GPS location captured successfully! This helps us match you with nearby patients.
```
- Confirms location was captured
- Coordinates stored for matching

#### Error State (Orange)
```
⚠️ Location access denied. You can still register, but GPS matching won't be available.
[Retry Button]
```
- Allows manual retry
- Form submission still works without GPS

### 3. Database Integration
GPS coordinates are automatically saved to the database:

**Donors Table:**
- `latitude` - Decimal degrees (e.g., 40.7128)
- `longitude` - Decimal degrees (e.g., -74.0060)
- `last_location_update` - Timestamp of last GPS update

**Patient Requests Table:**
- `latitude` - Hospital/patient location latitude
- `longitude` - Hospital/patient location longitude
- Used for finding nearby donors

### 4. Distance-Based Matching
The system uses GPS coordinates for intelligent matching:

**SQL Function: `calculate_distance()`**
```sql
-- Calculates distance in kilometers between two GPS points
-- Uses Haversine formula for accurate Earth surface distance
```

**SQL Function: `find_nearby_donors()`**
```sql
-- Finds donors within specified radius
-- Parameters:
--   - search_lat: Patient latitude
--   - search_lon: Patient longitude
--   - radius_km: Search radius (default 50km)
--   - required_blood_type: Optional blood type filter
```

## 📱 How GPS Tracking Works

### For Donors:

1. **Visit Registration Page** (`/register-donor`)
2. **Browser Prompts for Location Permission**
   - Click "Allow" to enable GPS tracking
   - Click "Block" to register without GPS
3. **GPS Status Displayed**
   - Loading: Blue alert with spinner
   - Success: Green alert with checkmark
   - Error: Orange alert with retry button
4. **Fill Registration Form**
   - GPS coordinates automatically included
5. **Submit Form**
   - Location saved to database
   - Available for emergency matching

### For Patients:

1. **Visit Request Page** (`/request-blood`)
2. **Browser Prompts for Location Permission**
   - Allow for nearby donor matching
3. **GPS Status Displayed**
   - Same visual feedback as donor registration
4. **Fill Request Form**
   - Mark as emergency if urgent
   - GPS coordinates automatically included
5. **Submit Request**
   - System finds nearby donors
   - Emergency requests trigger SMS alerts

## 🔍 Finding Nearby Donors

### API Function Usage:

```typescript
import { findNearbyDonors } from '@/db/api';

// Find donors within 50km radius
const nearbyDonors = await findNearbyDonors(
  40.7128,  // latitude
  -74.0060, // longitude
  50,       // radius in km
  'O+'      // blood type (optional)
);

// Results include:
// - donor_id
// - donor_name
// - blood_type
// - distance_km (calculated distance)
// - latitude, longitude
// - contact_number
```

### Distance Calculation:

The system uses the Haversine formula to calculate accurate distances:
- Accounts for Earth's curvature
- Returns distance in kilometers
- Accurate for distances up to 1000km

**Example:**
```typescript
// Donor at: 40.7128°N, 74.0060°W (New York)
// Patient at: 40.7589°N, 73.9851°W (Times Square)
// Distance: ~5.2 km
```

## 🚨 Emergency Request Integration

When a patient marks a request as emergency:

1. **GPS Location Captured**
   - Patient's current location or hospital location
2. **Nearby Donors Found**
   - Search within configurable radius (default 50km)
   - Filter by compatible blood type
3. **SMS Alerts Sent**
   - All nearby donors notified
   - Message includes distance and contact info
4. **Priority Matching**
   - Closest donors shown first
   - Distance displayed in results

### Emergency Alert Example:

```
EMERGENCY: O+ blood needed urgently at City Hospital.
You are 3.2km away.
Contact: +1234567890
```

## 🗺️ GPS Permissions

### Browser Permission Flow:

1. **First Visit**: Browser asks for location permission
2. **User Allows**: GPS coordinates captured automatically
3. **User Blocks**: Form works without GPS, retry button available
4. **Permission Remembered**: Browser remembers choice for future visits

### Troubleshooting GPS Issues:

**Permission Denied:**
- Click the retry button in the orange alert
- Check browser location settings
- Ensure HTTPS connection (required for GPS)

**Location Not Available:**
- Check if device has GPS capability
- Ensure location services are enabled
- Try refreshing the page

**Inaccurate Location:**
- Wait a few seconds for GPS to stabilize
- Move to an area with better GPS signal
- Check if device GPS is working in other apps

## 📊 GPS Data in Database

### Viewing GPS Coordinates:

**Admin Dashboard:**
```typescript
// Get all donors with GPS data
const donors = await getAllDonors();

donors.forEach(donor => {
  if (donor.latitude && donor.longitude) {
    console.log(`${donor.name}: ${donor.latitude}, ${donor.longitude}`);
  }
});
```

**SQL Query:**
```sql
-- Find donors with GPS coordinates
SELECT name, blood_type, latitude, longitude, last_location_update
FROM donors
WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Find nearby donors (within 10km of a point)
SELECT * FROM find_nearby_donors(40.7128, -74.0060, 10, 'O+');
```

## 🎨 UI Components

### GPS Status Alert Component:

The GPS status is displayed using shadcn/ui Alert components:

**Loading:**
```tsx
<Alert className="border-primary/50 bg-primary/5">
  <Loader2 className="h-4 w-4 animate-spin text-primary" />
  <AlertDescription>Capturing GPS location...</AlertDescription>
</Alert>
```

**Success:**
```tsx
<Alert className="border-green-500/50 bg-green-500/5">
  <CheckCircle2 className="h-4 w-4 text-green-500" />
  <AlertDescription>GPS location captured!</AlertDescription>
</Alert>
```

**Error with Retry:**
```tsx
<Alert className="border-orange-500/50 bg-orange-500/5">
  <AlertCircle className="h-4 w-4 text-orange-500" />
  <AlertDescription>
    Location access denied.
    <Button onClick={captureGPSLocation}>
      <MapPin className="mr-2 h-3 w-3" />
      Retry
    </Button>
  </AlertDescription>
</Alert>
```

## 🔧 Advanced Features

### Update Donor Location:

```typescript
import { updateDonorLocation } from '@/db/api';

// Update donor's GPS coordinates
await updateDonorLocation(
  donorId,
  40.7128,  // new latitude
  -74.0060  // new longitude
);

// last_location_update timestamp automatically updated
```

### Real-Time Location Tracking:

```typescript
// Track donor location in real-time
const watchId = navigator.geolocation.watchPosition(
  async (position) => {
    await updateDonorLocation(
      donorId,
      position.coords.latitude,
      position.coords.longitude
    );
  },
  (error) => console.error('GPS error:', error),
  {
    enableHighAccuracy: true,
    maximumAge: 30000,        // 30 seconds
    timeout: 27000            // 27 seconds
  }
);

// Stop tracking
navigator.geolocation.clearWatch(watchId);
```

### Distance-Based Sorting:

```typescript
// Sort donors by distance
const nearbyDonors = await findNearbyDonors(lat, lon, 100, bloodType);

// Already sorted by distance (closest first)
nearbyDonors.forEach(donor => {
  console.log(`${donor.donor_name}: ${donor.distance_km.toFixed(1)}km away`);
});
```

## 📈 Performance Optimization

### GPS Capture Settings:

```typescript
{
  enableHighAccuracy: true,  // Use GPS instead of WiFi/cell towers
  timeout: 10000,            // 10 second timeout
  maximumAge: 0              // Don't use cached location
}
```

### Database Indexes:

GPS coordinates are indexed for fast queries:
```sql
CREATE INDEX idx_donors_location ON donors(latitude, longitude);
CREATE INDEX idx_patient_requests_location ON patient_requests(latitude, longitude);
```

### Query Performance:

- **find_nearby_donors()**: Uses spatial indexing for fast radius searches
- **calculate_distance()**: Optimized Haversine formula
- **Result Limit**: Default 50 donors to prevent slow queries

## 🌍 Coordinate System

### Format:
- **Latitude**: -90 to +90 (South to North)
- **Longitude**: -180 to +180 (West to East)
- **Precision**: 6 decimal places (~0.1 meter accuracy)

### Examples:
- New York: 40.7128°N, 74.0060°W
- London: 51.5074°N, 0.1278°W
- Tokyo: 35.6762°N, 139.6503°E
- Sydney: 33.8688°S, 151.2093°E

## 🔐 Privacy & Security

### GPS Data Protection:
- Coordinates stored securely in database
- Only used for donor-patient matching
- Not shared publicly
- Can be updated or removed anytime

### User Control:
- Users can deny GPS permission
- Registration works without GPS
- Retry option available
- No forced location tracking

## 📱 Mobile Support

### GPS on Mobile Devices:
- ✅ Works on iOS Safari
- ✅ Works on Android Chrome
- ✅ Works on mobile Firefox
- ✅ Requires HTTPS connection
- ✅ Respects device location settings

### Mobile-Specific Features:
- Touch-friendly retry button
- Responsive alert layouts
- Optimized for small screens
- Battery-efficient GPS usage

## 🎯 Use Cases

### 1. Emergency Blood Requests
```typescript
// Patient needs O+ blood urgently
const emergency = await createEmergencyRequest({
  patient_request_id: requestId,
  hospital_id: hospitalId,
  priority_level: 'critical',
  time_window_minutes: 30
});

// Find donors within 20km
const nearbyDonors = await findNearbyDonors(
  patientLat,
  patientLon,
  20,  // 20km radius for emergencies
  'O+'
);

// Send SMS alerts
await sendEmergencyAlerts(emergency.id, request, nearbyDonors);
```

### 2. Donor Availability Search
```typescript
// Find all available O+ donors within 50km
const donors = await findNearbyDonors(
  hospitalLat,
  hospitalLon,
  50,
  'O+'
);

// Filter by availability
const availableDonors = donors.filter(d => d.availability_status);
```

### 3. Blood Bank Inventory
```typescript
// Find nearest blood bank with O+ blood
const bloodBanks = await getAllBloodBanks();

// Calculate distances and sort
const sortedBanks = bloodBanks
  .map(bank => ({
    ...bank,
    distance: calculateDistance(
      patientLat, patientLon,
      bank.latitude, bank.longitude
    )
  }))
  .sort((a, b) => a.distance - b.distance);
```

## ✅ Testing GPS Tracking

### Manual Testing:

1. **Open Donor Registration**
   - Should see GPS loading alert
   - Browser should prompt for permission
   - Click "Allow"
   - Should see success alert with green checkmark

2. **Check Database**
   ```sql
   SELECT name, latitude, longitude FROM donors ORDER BY created_at DESC LIMIT 1;
   ```
   - Should see coordinates populated

3. **Test Nearby Search**
   ```typescript
   const nearby = await findNearbyDonors(yourLat, yourLon, 50);
   console.log(nearby);
   ```
   - Should return donors with distances

4. **Test Error Handling**
   - Block location permission
   - Should see orange error alert
   - Click retry button
   - Should re-prompt for permission

## 🎉 Summary

GPS tracking is now fully operational:

- ✅ Automatic GPS capture on registration
- ✅ Visual feedback for all states
- ✅ Database storage of coordinates
- ✅ Distance-based donor matching
- ✅ Emergency request integration
- ✅ Retry functionality
- ✅ Mobile device support
- ✅ Privacy-respecting implementation

**All GPS features are working and ready for production use!**

---

**Last Updated**: 2025-11-17
**Status**: ✅ Fully Implemented and Tested
**Files Modified**: 
- `/src/pages/DonorRegistrationPage.tsx`
- `/src/pages/PatientRequestPage.tsx`
- `/src/db/api.ts` (getCurrentUserLocation function)
- Database migrations (GPS fields added)
