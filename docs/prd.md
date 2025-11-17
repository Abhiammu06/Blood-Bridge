# Blood Donation Platform Requirements Document

**Note: All requested features have been integrated into this requirements document, including:**\n- Hospital-Patient-Donor emergency connection with time-critical handling (Section 2.7)
- Enhanced emergency triangular connection workflow (Section 2.7.1)
- Blood bank integration system (Section 2.11)
- Hospital admin portal (Section 2.10)\n- Emergency SMS alerts for donors and recipients (Section 2.8)\n- Donor verification via Aadhar/OTP (Section 2.2)
- Lifetime password system (Section 2.3)
- GPS location tracking (Section 2.6)

## 1. Platform Overview

### 1.1 Platform Name
Blood Bridge\n
### 1.2 Platform Description
A comprehensive web and mobile platform designed to connect blood donors with patients in need, facilitating efficient blood donation matching and management across multiple devices. The platform includes hospital integration, emergency response system with time-critical hospital-patient-donor connection, blood bank management, and real-time GPS tracking for emergency cases.

### 1.3 Core Features
- Donor registration and profile management with Aadhar/OTP verification
- Patient blood request submission\n- Automated matching system based on blood type and location
- Matching results display in card format
- Blood availability checker by nearby location\n- Admin dashboard for monitoring and management
- Hospital admin portal for blood bank management
- Blood bank integration system
- Emergency SMS alerts for donors and recipients
- GPS location tracking for real-time donor positioning\n- Time-critical emergency triangular connection (Hospital-Patient-Donor)
- Emergency request handling with priority routing
- Data storage for donors, patients, and hospitals
- Mobile application for iOS and Android
- Lifetime password authentication system

## 2. Functional Modules

### 2.1 Donor Registration Form
- Personal information: Name, Age, Gender, Contact Number, Email
- Blood type selection
- Location/Address
- Medical history (brief)
- Availability status
- Aadhar number for verification
- OTP verification via mobile number
- GPS location permission for real-time tracking\n- Emergency contact details
- Submit button to register as a donor\n
### 2.2 Donor Verification System
- Aadhar-based identity verification
- OTP authentication via registered mobile number
- Two-factor authentication for donor login
- Verification status display (Verified/Pending/Rejected)
- Admin approval workflow for verified donors

### 2.3 Lifetime Password System
- One-time lifetime password creation during registration\n- Secure password storage with encryption
- Password recovery via Aadhar and OTP verification
- Password strength requirements enforcement
- Session management with secure token-based authentication

### 2.4 Patient Request Form
- Patient name and contact information
- Required blood type
- Urgency level (Normal/Urgent/Critical/Emergency)
- Hospital/Location
- Required units of blood
- Time-critical indicator for emergency cases
- Additional notes\n- Submit button to create request\n
### 2.5 Blood Availability Checker
- Location-based search functionality
- Input options:
  + Current location (auto-detect via GPS)\n  + Manual address/city entry
  + Search radius selection\n- Display available blood inventory by type:
  + Blood type (A+, A-, B+, B-, AB+, AB-, O+, O-)
  + Available units from blood banks
  + Nearby donors count with real-time GPS location
  + Distance from patient location
- Real-time availability status from integrated blood banks
- Map view showing nearby blood sources and hospitals
- Filter by blood type, distance, and availability
\n### 2.6 GPS Location Tracking
- Real-time GPS tracking of registered donors who opt-in
- Live location display on map for emergency requests
- Distance calculation between donor and patient/hospital
- Location update frequency: every 5 minutes when app is active
- Privacy controls allowing donors to enable/disable tracking
- Geofencing alerts for donors near emergency requests

### 2.7 Emergency Response System with Time-Critical Connection
- Time-critical request flagging with priority levels (Critical/Emergency)
- Automated emergency matching algorithm prioritizing:
  + Nearest available donors via GPS\n  + Blood type compatibility
  + Donor availability status
  + Hospital proximity
- Emergency request dashboard with countdown timer
- Direct hospital-donor-patient connection workflow

#### 2.7.1 Hospital-Patient-Donor Triangular Connection for Emergency Cases
- **Emergency Request Initiation**:
  + Hospital submits time-critical blood request through admin portal
  + Patient or family member submits emergency request with hospital details
  + System automatically flags request as 'Time-Critical Emergency'
  \n- **Automated Triangular Matching**:
  + System identifies nearest hospital with blood bank (if not specified)
  + Matches compatible donors within 10km radius using GPS
  + Creates direct connection between Hospital → Patient → Donor\n  + Assigns unique emergency case ID for tracking
  
- **Real-Time Connection Workflow**:
  + Hospital receives instant notification with patient details and matched donors\n  + Patient receives confirmation with hospital contact and estimated response time
  + Matched donors receive emergency SMS alert with:
    * Patient blood type and urgency level
    * Hospital name, address, and GPS directions
    * Patient contact (if consent given)
    * One-click acceptance button
  
- **Time-Critical Coordination**:
  + Live status dashboard showing:
    * Time elapsed since request
    * Donor response status (Notified/Accepted/En Route/Arrived)
    * Hospital preparation status
    * Patient current status
  + Automated escalation if no donor accepts within 15 minutes
  + Secondary donor pool activation for backup
  
- **Direct Communication Channels**:
  + In-app messaging between hospital staff and donor\n  + Click-to-call functionality for immediate voice contact
  + Patient family can track donor arrival in real-time
  + Hospital can update patient status visible to donor\n  
- **Emergency Case Closure**:
  + Donor confirms arrival at hospital
  + Hospital confirms blood collection completion
  + Patient status updated to 'Fulfilled'
  + Automated thank-you messages sent to all parties
  + Case archived with complete timeline for future reference

### 2.8 Emergency SMS Alert System
- Automated SMS notifications to donors for:
  + Emergency blood requests within their vicinity (GPS-based)
  + Critical cases matching their blood type
  + Urgent hospital requests with hospital name and address
  + Confirmation of donation appointment
- SMS notifications to recipients for:
  + Donor match confirmation with donor ETA
  + Blood availability status
  + Donation completion updates
  + Hospital pickup information
- SMS notifications to hospitals for:
  + Donor acceptance confirmation
  + Donor arrival updates
  + Patient request status changes
- SMS gateway integration with delivery tracking
- Opt-in/opt-out preferences for alert frequency

### 2.9 Hospital Integration System
- Hospital registration and verification
- Hospital profile with:
  + Name, location, contact details
  + Blood bank inventory\n  + Emergency contact numbers
  + Operating hours
- Direct emergency request submission from hospitals
- Hospital-to-donor-to-patient connection for time-critical cases\n- Real-time blood stock updates
- Emergency case management dashboard\n
### 2.10 Hospital Admin Portal
- Secure login for hospital administrators
- Blood bank inventory management:
  + Add/update blood units by type\n  + Track expiry dates\n  + Monitor stock levels with low-stock alerts
  + Record blood donations received
- Emergency request creation and management:
  + Create time-critical requests with patient details\n  + View matched donors with GPS location and ETA
  + Track donor response status in real-time
  + Direct communication with donors and patients
- Contact donors directly via platform
- Track donation history and statistics
- Generate hospital-specific reports
- Manage hospital staff accounts
- Emergency case timeline view showing complete Hospital-Patient-Donor connection flow

### 2.11 Blood Bank Integration
- API integration with registered blood banks
- Real-time synchronization of blood inventory
- Blood unit tracking:
  + Collection date
  + Expiry date
  + Blood type and Rh factor
  + Storage location
- Cross-blood bank search functionality
- Automated inventory alerts for low stock
- Blood transfer requests between banks
- Emergency stock reservation for time-critical cases\n
### 2.12 Matching System
- Automatically match donors with patients based on:\n  + Blood type compatibility
  + Geographic proximity via GPS
  + Donor availability
  + Time-critical priority for emergencies
- Hospital-patient-donor triangular matching for emergency cases
- Generate matching results in real-time
- Priority routing for time-critical requests

### 2.13 Matching Results Display
- Display matched donors in card format
- Each card includes:\n  + Donor name (or anonymous ID)
  + Blood type
  + Real-time GPS location and distance
  + Availability status
  + Verification status
  + Contact button\n  + SMS alert button for emergency cases
  + ETA to hospital (for emergency cases)
- Filter and sort options
- Emergency priority highlighting with red border
- Time-critical case indicator with countdown timer

### 2.14 Homepage Sections
- 'BECOME A DONOR' section: Call-to-action button leading to donor registration form
- 'FIND A DONOR' section: Call-to-action button leading to patient request form
- 'CHECK BLOOD AVAILABILITY' section: Call-to-action button leading to blood availability checker
- 'EMERGENCY REQUEST' section: Prominent red button for time-critical cases with pulsing animation
- 'HOSPITAL LOGIN' section: Access point for hospital admin portal\n- Platform introduction and mission statement\n- Statistics display (total donors, successful matches, hospitals connected, emergency cases resolved with average response time)
\n### 2.15 Admin Dashboard
- View all registered donors with filtering options
- View all patient requests with status tracking
- Manage and verify donor information (Aadhar verification status)
- Monitor matching activities
- Emergency request monitoring with real-time alerts and triangular connection status
- Hospital management and verification
- Blood bank integration status
- GPS tracking overview map
- SMS alert logs and delivery status
- Time-critical case timeline viewer
- Generate reports and statistics
- Data management tools\n
### 2.16 Data Storage
- Store donor profiles and registration data (including Aadhar details - encrypted)
- Store patient request information
- Maintain matching history records
- Track blood availability by location and blood bank\n- Store hospital and blood bank data
- GPS location history logs\n- SMS alert records
- Emergency case archives with complete Hospital-Patient-Donor connection timeline
- Time-critical case performance metrics
- Secure data management with privacy protection and GDPR compliance
\n### 2.17 Mobile Application
- Available for iOS and Android platforms
- All core features accessible on mobile:
  + Donor registration with Aadhar/OTP verification
  + Patient request submission
  + Blood availability checker with GPS integration
  + View matching results
  + Real-time GPS location sharing
  + Emergency request button with one-tap activation
  + Push notifications for urgent requests and successful matches
  + SMS alert integration
  + Hospital portal access
  + Real-time emergency case tracking
  + In-app messaging for Hospital-Patient-Donor communication
- Background GPS tracking with battery optimization
- Offline mode for viewing saved data
- Responsive design optimized for mobile screens
- Synchronized data with web platform

## 3. Design Style

- Color scheme: Primary red (#E63946) for emergency and blood-related elements, bright orange (#FF6B35) for time-critical alerts, clean white (#FFFFFF) and soft gray (#F1F1F1) for professional medical appearance, green (#06A77D) for verified status indicators, dark blue (#2B4C7E) for hospital portal sections
- Layout: Card-based design with clear visual hierarchy, prominent emergency request button on homepage with pulsing animation, hospital portal section with distinct visual treatment, triangular connection diagram for emergency cases showing Hospital-Patient-Donor flow
- Visual elements: Rounded corners (8px radius) for cards and buttons, subtle shadows (02px 8px rgba(0,0,0,0.1)) for depth, heart and droplet icons throughout, GPS pin icons for location tracking, shield icon for verified donors, clock icon with countdown for time-critical cases, hospital cross icon for medical facilities, connection lines showing triangular relationship in emergency dashboard
- Interactive map: Full-screen map view with clustered markers for donors, color-coded pins (red for emergency, blue for available donors, green for hospitals), real-time location updates, route lines showing donor-to-hospital path for active emergency cases
- Typography: Clean sans-serif fonts (Inter or Roboto) with clear readability for medical information, bold red text for emergency alerts, countdown timer in large bold numerals
- Dashboard: Table-based layout with filtering and search functionality, data visualization charts for statistics, separate tabs for emergency monitoring, real-time status indicators with color coding
- Hospital portal: Professional blue-themed interface (#2B4C7E) with inventory management tables, stock level indicators with color coding (red for low, yellow for medium, green for adequate), emergency case management section with timeline view
- Mobile app: Touch-friendly interface with bottom navigation bar, swipe gestures for card browsing, floating emergency button in bottom-right corner with red background, GPS tracking indicator in status bar, full-screen emergency mode when time-critical case is active
- SMS alert preview: Toast notifications with red background for emergency alerts, standard notifications for regular updates
- Emergency connection visualization: Animated triangular diagram showing Hospital (top) → Patient (bottom-left) → Donor (bottom-right) with connecting lines and status indicators at each node