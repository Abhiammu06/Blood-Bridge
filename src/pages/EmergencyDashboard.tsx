import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { getActiveEmergencyRequests, getAllPatientRequests, getAllHospitals, findNearbyDonors, updateEmergencyRequestStatus } from "@/db/api";
import { AlertCircle, Clock, MapPin, Phone, Droplet, Building2, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import type { EmergencyRequest, PatientRequest, Hospital } from "@/types/types";

interface EmergencyWithDetails extends EmergencyRequest {
  patient_request?: PatientRequest;
  hospital?: Hospital;
  time_remaining_minutes?: number;
  is_expired?: boolean;
}

export default function EmergencyDashboard() {
  const { toast } = useToast();
  const [emergencies, setEmergencies] = useState<EmergencyWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEmergencies();
    const interval = setInterval(loadEmergencies, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadEmergencies = async () => {
    try {
      const [activeEmergencies, allRequests, hospitals] = await Promise.all([
        getActiveEmergencyRequests(),
        getAllPatientRequests(),
        getAllHospitals(),
      ]);

      const enrichedEmergencies = activeEmergencies.map(emergency => {
        const patientRequest = allRequests.find(r => r.id === emergency.patient_request_id);
        const hospital = hospitals.find(h => h.id === emergency.hospital_id);
        
        const createdAt = new Date(emergency.created_at);
        const now = new Date();
        const elapsedMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
        const timeRemaining = emergency.time_window_minutes - elapsedMinutes;
        
        return {
          ...emergency,
          patient_request: patientRequest,
          hospital,
          time_remaining_minutes: Math.max(0, timeRemaining),
          is_expired: timeRemaining <= 0,
        };
      });

      enrichedEmergencies.sort((a, b) => {
        const priorityOrder = { critical: 0, urgent: 1, high: 2 };
        if (a.priority_level !== b.priority_level) {
          return priorityOrder[a.priority_level] - priorityOrder[b.priority_level];
        }
        return (a.time_remaining_minutes || 0) - (b.time_remaining_minutes || 0);
      });

      setEmergencies(enrichedEmergencies);
    } catch (error) {
      console.error("Error loading emergencies:", error);
      toast({
        title: "Error",
        description: "Failed to load emergency requests.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResolve = async (emergencyId: string) => {
    try {
      await updateEmergencyRequestStatus(emergencyId, 'resolved');
      toast({
        title: "Emergency Resolved",
        description: "The emergency request has been marked as resolved.",
      });
      loadEmergencies();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resolve emergency request.",
        variant: "destructive",
      });
    }
  };

  const handleExpire = async (emergencyId: string) => {
    try {
      await updateEmergencyRequestStatus(emergencyId, 'expired');
      toast({
        title: "Emergency Expired",
        description: "The emergency request has been marked as expired.",
      });
      loadEmergencies();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to expire emergency request.",
        variant: "destructive",
      });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500 text-white';
      case 'urgent': return 'bg-orange-500 text-white';
      case 'high': return 'bg-yellow-500 text-black';
      default: return 'bg-muted';
    }
  };

  const getTimeColor = (minutes: number) => {
    if (minutes <= 0) return 'text-red-500';
    if (minutes <= 15) return 'text-orange-500';
    if (minutes <= 30) return 'text-yellow-600';
    return 'text-green-600';
  };

  const formatTimeRemaining = (minutes: number) => {
    if (minutes <= 0) return 'EXPIRED';
    if (minutes < 60) return `${Math.floor(minutes)}m`;
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="min-h-screen bg-background py-8 xl:py-12">
      <div className="container mx-auto px-4">
        <Button asChild variant="ghost" className="mb-6">
          <Link to="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-red-500/10 rounded-lg">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <div>
              <h1 className="text-3xl xl:text-4xl font-bold">Emergency Dashboard</h1>
              <p className="text-muted-foreground">Time-critical blood requests requiring immediate attention</p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Loading emergency requests...</p>
          </div>
        ) : emergencies.length === 0 ? (
          <Card className="border-2">
            <CardContent className="py-12 text-center">
              <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Active Emergencies</h3>
              <p className="text-muted-foreground">All emergency requests have been resolved or there are no active emergencies at this time.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {emergencies.map((emergency) => (
              <Card 
                key={emergency.id} 
                className={`border-2 ${emergency.is_expired ? 'border-red-500/50 bg-red-500/5' : 'border-orange-500/50'}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getPriorityColor(emergency.priority_level)}>
                          {emergency.priority_level.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className={`${getTimeColor(emergency.time_remaining_minutes || 0)} border-current`}>
                          <Clock className="w-3 h-3 mr-1" />
                          {formatTimeRemaining(emergency.time_remaining_minutes || 0)}
                        </Badge>
                        {emergency.is_expired && (
                          <Badge variant="destructive">EXPIRED</Badge>
                        )}
                      </div>
                      <CardTitle className="text-2xl">
                        {emergency.patient_request?.blood_type_needed} Blood Needed
                      </CardTitle>
                      <CardDescription>
                        Emergency ID: {emergency.id.slice(0, 8)}... • Created: {new Date(emergency.created_at).toLocaleString()}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleResolve(emergency.id)}
                      >
                        Mark Resolved
                      </Button>
                      {emergency.is_expired && (
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleExpire(emergency.id)}
                        >
                          Mark Expired
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Droplet className="w-4 h-4 text-primary" />
                          Patient Information
                        </h4>
                        <div className="space-y-1 text-sm">
                          <p><strong>Name:</strong> {emergency.patient_request?.patient_name}</p>
                          <p><strong>Blood Type:</strong> {emergency.patient_request?.blood_type_needed}</p>
                          <p><strong>Units Needed:</strong> {emergency.patient_request?.units_needed}</p>
                          <p><strong>Urgency:</strong> {emergency.patient_request?.urgency_level}</p>
                          <p className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            <strong>Contact:</strong> {emergency.patient_request?.contact_info}
                          </p>
                        </div>
                      </div>

                      {emergency.patient_request?.additional_notes && (
                        <div>
                          <h4 className="font-semibold mb-2">Additional Notes</h4>
                          <p className="text-sm text-muted-foreground">
                            {emergency.patient_request.additional_notes}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-primary" />
                          Hospital Information
                        </h4>
                        <div className="space-y-1 text-sm">
                          <p><strong>Hospital:</strong> {emergency.hospital?.name || emergency.patient_request?.hospital_location}</p>
                          {emergency.hospital && (
                            <>
                              <p><strong>Address:</strong> {emergency.hospital.address}, {emergency.hospital.city}, {emergency.hospital.state}</p>
                              <p className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                <strong>Contact:</strong> {emergency.hospital.contact_number}
                              </p>
                            </>
                          )}
                          {emergency.patient_request?.latitude && emergency.patient_request?.longitude && (
                            <p className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <strong>GPS:</strong> {emergency.patient_request.latitude.toFixed(4)}, {emergency.patient_request.longitude.toFixed(4)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-primary" />
                          Time Window
                        </h4>
                        <div className="space-y-1 text-sm">
                          <p><strong>Total Time:</strong> {emergency.time_window_minutes} minutes</p>
                          <p><strong>Time Remaining:</strong> <span className={getTimeColor(emergency.time_remaining_minutes || 0)}>{formatTimeRemaining(emergency.time_remaining_minutes || 0)}</span></p>
                          <p><strong>Status:</strong> {emergency.status}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {emergency.is_expired && (
                    <div className="mt-4 p-4 bg-red-500/10 border-2 border-red-500/50 rounded-lg">
                      <p className="text-sm text-red-600 font-semibold">
                        ⚠️ This emergency request has exceeded its time window and requires immediate attention or should be marked as expired.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
