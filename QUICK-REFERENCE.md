# Blood Bridge - Quick Reference Guide

## 🚀 Quick Start

### First Time Setup
1. Visit the homepage
2. Click "Login" (top-right)
3. Create an account (first user becomes Super Admin)
4. You're ready to use all features!

## 📍 Main Pages

| Page | URL | Purpose |
|------|-----|---------|
| Homepage | `/` | Platform overview and navigation |
| Login | `/login` | User authentication |
| Donor Registration | `/register-donor` | Register as blood donor |
| Blood Request | `/request-blood` | Submit blood request |
| Blood Availability | `/blood-availability` | Search available donors |
| Emergency Dashboard | `/emergency` | Monitor time-critical cases |
| Hospital Management | `/hospitals` | Register and manage hospitals |
| Admin Dashboard | `/admin` | View all data and statistics |
| Matching Results | `/matching-results` | View matched donors |

## 🎯 Common Tasks

### Register as a Donor
1. Click "Become a Donor" on homepage
2. Allow GPS location access
3. Fill in your details
4. Submit

### Submit Blood Request
1. Click "Find a Donor" on homepage
2. Allow GPS location access
3. Fill patient details
4. Select hospital (optional)
5. For emergencies: Check emergency box and set time window
6. Submit

### Create Emergency Request
1. Go to "Find a Donor"
2. Fill all required fields
3. ✅ Check "🚨 This is an emergency request"
4. Set time window (15-360 minutes)
5. Submit
6. System automatically:
   - Finds nearby donors
   - Sends SMS alerts
   - Creates emergency dashboard entry

### Register a Hospital
1. Click "Manage Hospitals" on homepage
2. Click "Add Hospital"
3. Click "Capture GPS"
4. Fill hospital details
5. Submit

### Monitor Emergencies
1. Click "View Emergencies" on homepage
2. View active emergencies with countdown timers
3. Click "Mark Resolved" when donor found
4. Click "Mark Expired" for expired cases

## 🔑 Key Features

### GPS Tracking
- **Automatic**: Captures location on page load
- **Visual Feedback**: Shows loading/success/error
- **Retry**: Click retry button if failed
- **Optional**: Can still register without GPS

### Emergency System
- **Time Windows**: 15-360 minutes
- **Priority Levels**: Critical, Urgent, High
- **Auto Alerts**: SMS to nearby donors
- **Live Countdown**: Real-time timer display
- **Status Tracking**: Active/Resolved/Expired

### Hospital Connection
- **Select Hospital**: Choose from registered hospitals
- **Manual Entry**: Or enter hospital name manually
- **GPS Integration**: Uses hospital GPS for matching
- **Contact Info**: Direct hospital contact details

## 📊 Dashboard Features

### Admin Dashboard (`/admin`)
- View all donors
- View all patient requests
- Filter and search
- Export data
- Statistics overview

### Emergency Dashboard (`/emergency`)
- Active emergencies only
- Sorted by priority and time
- Live countdown timers
- Patient and hospital info
- Status management

## 🚨 Emergency Priority Levels

| Level | Color | Use Case | Time Window |
|-------|-------|----------|-------------|
| Critical | Red | Life-threatening | 15-30 min |
| Urgent | Orange | Very urgent | 30-60 min |
| High | Yellow | High priority | 60-120 min |

## 🩸 Blood Type Compatibility

### Universal Donor
- **O-**: Can donate to all blood types

### Universal Recipient
- **AB+**: Can receive from all blood types

### Compatibility Chart
| Recipient | Can Receive From |
|-----------|------------------|
| O+ | O+, O- |
| O- | O- |
| A+ | A+, A-, O+, O- |
| A- | A-, O- |
| B+ | B+, B-, O+, O- |
| B- | B-, O- |
| AB+ | All types |
| AB- | AB-, A-, B-, O- |

## 📱 Mobile Usage

### GPS on Mobile
- Works on iOS Safari
- Works on Android Chrome
- Requires location permission
- Battery-efficient

### Touch Interface
- Large touch targets
- Swipe-friendly cards
- Responsive layout
- Bottom navigation ready

## 🔐 User Roles

| Role | Permissions |
|------|-------------|
| Super Admin | Full access to everything |
| Admin | Manage donors and requests |
| Hospital Admin | Manage hospital data |
| Blood Bank Admin | Manage inventory |
| Donor | Register and update profile |
| Patient | Submit blood requests |

## 💡 Tips & Tricks

### For Donors
- Keep your availability status updated
- Update your location if you move
- Respond quickly to emergency alerts
- Keep contact information current

### For Patients/Hospitals
- Use emergency checkbox for urgent cases
- Select registered hospital for faster matching
- Provide accurate GPS location
- Include all relevant medical information

### For Admins
- Monitor emergency dashboard regularly
- Resolve completed emergencies promptly
- Keep hospital list updated
- Review statistics for insights

## 🆘 Troubleshooting

### GPS Not Working
- **Problem**: Location access denied
- **Solution**: Click retry button, check browser settings

### No Nearby Donors
- **Problem**: No donors found in area
- **Solution**: Increase search radius, check blood type compatibility

### Emergency Not Showing
- **Problem**: Emergency not visible on dashboard
- **Solution**: Refresh page, check if marked as resolved

### Hospital Not in List
- **Problem**: Hospital not available for selection
- **Solution**: Register hospital first at `/hospitals`

## 📞 Quick Actions

### Homepage Quick Links
- **Become a Donor** → `/register-donor`
- **Find a Donor** → `/request-blood`
- **Check Availability** → `/blood-availability`
- **View Emergencies** → `/emergency`
- **Manage Hospitals** → `/hospitals`
- **Admin Dashboard** → `/admin`

### Emergency Actions
- **Create Emergency**: Check emergency box in blood request
- **Monitor Emergencies**: Visit `/emergency`
- **Resolve Emergency**: Click "Mark Resolved" button
- **Expire Emergency**: Click "Mark Expired" button

## 📈 Statistics Available

### Platform Stats (Homepage)
- Total registered donors
- Total patient requests
- Active requests count

### Admin Dashboard Stats
- Donors by blood type
- Requests by urgency
- Success rate
- Response times

### Emergency Dashboard Stats
- Active emergencies count
- Time remaining for each
- Priority distribution
- Resolution rate

## 🎨 Visual Indicators

### Colors
- 🔴 **Red**: Critical/Emergency
- 🟠 **Orange**: Urgent/Warning
- 🟡 **Yellow**: High Priority
- 🟢 **Green**: Success/Safe
- ⚪ **Gray**: Inactive/Muted

### Icons
- ❤️ Heart: Patient requests
- 💧 Droplet: Blood/Donors
- 🏥 Building: Hospitals
- 🚨 Alert: Emergencies
- 📍 Pin: Location/GPS
- ⏱️ Clock: Time tracking

## 🔄 Workflow Examples

### Standard Blood Request
1. Patient needs blood
2. Submit request at `/request-blood`
3. View matched donors at `/matching-results`
4. Contact donor
5. Arrange donation

### Emergency Blood Request
1. Patient needs blood urgently
2. Submit emergency request
3. System finds nearby donors
4. SMS alerts sent automatically
5. Monitor on emergency dashboard
6. Donor responds
7. Mark as resolved

### Hospital Registration
1. Admin opens `/hospitals`
2. Clicks "Add Hospital"
3. Captures GPS location
4. Fills details
5. Submits
6. Hospital available for requests

## ✅ Checklist for Emergency Requests

Before submitting emergency request:
- [ ] Patient details complete
- [ ] Blood type selected
- [ ] Hospital selected or entered
- [ ] GPS location captured
- [ ] Emergency checkbox checked
- [ ] Time window set (15-360 min)
- [ ] Urgency level selected
- [ ] Contact information provided

## 📚 Documentation Links

- **Quick Start**: `QUICK-START-GUIDE.md`
- **GPS Tracking**: `GPS-TRACKING-GUIDE.md`
- **Emergency System**: `EMERGENCY-SYSTEM-GUIDE.md`
- **Complete Features**: `COMPLETE-FEATURE-SUMMARY.md`
- **This Guide**: `QUICK-REFERENCE.md`

## 🎯 Remember

- **GPS is automatic** - Just allow permission
- **Emergency checkbox** - Creates time-critical request
- **Hospital selection** - Optional but recommended
- **Time window** - Only for emergency requests
- **SMS alerts** - Automatic for emergencies
- **Dashboard refresh** - Every 30 seconds

---

**Need Help?** Check the detailed guides in the documentation folder!

**Quick Support**:
- GPS Issues → See `GPS-TRACKING-GUIDE.md`
- Emergency Features → See `EMERGENCY-SYSTEM-GUIDE.md`
- All Features → See `COMPLETE-FEATURE-SUMMARY.md`
