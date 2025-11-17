import HomePage from './pages/HomePage';
import DonorRegistrationPage from './pages/DonorRegistrationPage';
import PatientRequestPage from './pages/PatientRequestPage';
import MatchingResultsPage from './pages/MatchingResultsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import BloodAvailabilityPage from './pages/BloodAvailabilityPage';
import EmergencyDashboard from './pages/EmergencyDashboard';
import HospitalManagement from './pages/HospitalManagement';
import BloodBankManagement from './pages/BloodBankManagement';
import HospitalAdminPortal from './pages/HospitalAdminPortal';
import DonorVerification from './pages/DonorVerification';
import SMSNotifications from './pages/SMSNotifications';
import Login from './pages/Login';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
    element: <HomePage />,
    visible: true
  },
  {
    name: 'Login',
    path: '/login',
    element: <Login />,
    visible: false
  },
  {
    name: 'Register as Donor',
    path: '/register-donor',
    element: <DonorRegistrationPage />,
    visible: false
  },
  {
    name: 'Request Blood',
    path: '/request-blood',
    element: <PatientRequestPage />,
    visible: false
  },
  {
    name: 'Blood Availability',
    path: '/blood-availability',
    element: <BloodAvailabilityPage />,
    visible: false
  },
  {
    name: 'Matching Results',
    path: '/matching-results',
    element: <MatchingResultsPage />,
    visible: false
  },
  {
    name: 'Admin Dashboard',
    path: '/admin',
    element: <AdminDashboardPage />,
    visible: false
  },
  {
    name: 'Emergency Dashboard',
    path: '/emergency',
    element: <EmergencyDashboard />,
    visible: false
  },
  {
    name: 'Hospital Management',
    path: '/hospitals',
    element: <HospitalManagement />,
    visible: false
  },
  {
    name: 'Blood Bank Management',
    path: '/blood-banks',
    element: <BloodBankManagement />,
    visible: false
  },
  {
    name: 'Hospital Admin Portal',
    path: '/hospital-admin',
    element: <HospitalAdminPortal />,
    visible: false
  },
  {
    name: 'Donor Verification',
    path: '/donor-verification',
    element: <DonorVerification />,
    visible: false
  },
  {
    name: 'SMS Notifications',
    path: '/sms-notifications',
    element: <SMSNotifications />,
    visible: false
  }
];

export default routes;