# Emergency Features Implementation Plan

## New Features to Implement
1. ✅ Hospital Integration with time-critical emergency cases
2. ✅ Blood Bank Integration and Management
3. ✅ Hospital Admin Portal
4. ✅ Emergency SMS Alerts (donors and recipients)
5. ✅ Donor Verification (Aadhar/OTP)
6. ✅ Lifetime Password Authentication
7. ✅ GPS Location Tracking

## Implementation Steps

### Phase 1: Database Schema Updates
- [ ] Create hospitals table
- [ ] Create blood_banks table
- [ ] Create emergency_requests table (time-critical)
- [ ] Create donor_verifications table
- [ ] Create sms_alerts_log table
- [ ] Add GPS coordinates (latitude, longitude) to donors table
- [ ] Add GPS coordinates to patient_requests table
- [ ] Update patient_requests with hospital_id and is_emergency flag

### Phase 2: Authentication System
- [ ] Integrate miaoda-auth-react for lifetime password
- [ ] Create user roles (donor, patient, hospital_admin, blood_bank_admin, super_admin)
- [ ] Add login/signup pages
- [ ] Protect routes with authentication

### Phase 3: Hospital Features
- [ ] Hospital registration page
- [ ] Hospital admin portal
- [ ] Emergency request management
- [ ] Hospital dashboard with real-time data

### Phase 4: Blood Bank Features
- [ ] Blood bank registration
- [ ] Blood inventory management
- [ ] Stock alerts and notifications
- [ ] Blood bank admin portal

### Phase 5: Emergency System
- [ ] Emergency request submission with priority
- [ ] Time-critical matching algorithm
- [ ] Emergency alert system
- [ ] Real-time emergency dashboard

### Phase 6: SMS Alerts
- [ ] Create Supabase Edge Function for SMS
- [ ] Integrate SMS API (Twilio/similar)
- [ ] Emergency SMS to nearby donors
- [ ] SMS confirmation to recipients
- [ ] SMS alert logs

### Phase 7: Donor Verification
- [ ] OTP verification system
- [ ] Aadhar verification integration
- [ ] Verification status tracking
- [ ] Verified donor badge

### Phase 8: GPS Tracking
- [ ] Add GPS location capture on registration
- [ ] Real-time location tracking
- [ ] Distance calculation for matching
- [ ] Map view for nearby donors
- [ ] Location-based emergency alerts

## Notes
- Use Supabase Auth for authentication
- SMS alerts require Edge Function with external API
- GPS tracking uses browser Geolocation API
- Emergency requests have highest priority
- All features must be mobile-responsive
