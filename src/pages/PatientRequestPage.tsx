import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { createPatientRequest, getCurrentUserLocation, getAllHospitals, createEmergencyRequest, findNearbyDonors, sendEmergencyAlerts } from "@/db/api";
import { ArrowLeft, Heart, MapPin, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Hospital } from "@/types/types";

export default function PatientRequestPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [gpsCoordinates, setGpsCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);

  const [formData, setFormData] = useState({
    patient_name: "",
    contact_info: "",
    blood_type_needed: "",
    urgency_level: "",
    hospital_id: "",
    hospital_location: "",
    units_needed: "",
    additional_notes: "",
    is_emergency: false,
    time_window_minutes: "60",
  });

  useEffect(() => {
    captureGPSLocation();
    loadHospitals();
  }, []);

  const loadHospitals = async () => {
    try {
      const data = await getAllHospitals();
      setHospitals(data);
    } catch (error) {
      console.error("Error loading hospitals:", error);
    }
  };

  const captureGPSLocation = async () => {
    setGpsStatus('loading');
    try {
      const location = await getCurrentUserLocation();
      if (location) {
        setGpsCoordinates(location);
        setGpsStatus('success');
        toast({
          title: "Location Captured",
          description: "Your GPS location has been recorded for better donor matching.",
        });
      } else {
        setGpsStatus('error');
        toast({
          title: "Location Access Denied",
          description: "Please enable location access for nearby donor matching.",
          variant: "destructive",
        });
      }
    } catch (error) {
      setGpsStatus('error');
      console.error("GPS capture error:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patient_name || !formData.contact_info || !formData.blood_type_needed || !formData.urgency_level || !formData.hospital_location || !formData.units_needed) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const units = Number.parseInt(formData.units_needed);
    if (Number.isNaN(units) || units < 1 || units > 10) {
      toast({
        title: "Invalid Units",
        description: "Units needed must be between 1 and 10.",
        variant: "destructive",
      });
      return;
    }

    if (formData.is_emergency) {
      const timeWindow = Number.parseInt(formData.time_window_minutes);
      if (Number.isNaN(timeWindow) || timeWindow < 15 || timeWindow > 360) {
        toast({
          title: "Invalid Time Window",
          description: "Time window must be between 15 and 360 minutes.",
          variant: "destructive",
        });
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const request = await createPatientRequest({
        ...formData,
        units_needed: units,
        latitude: gpsCoordinates?.latitude,
        longitude: gpsCoordinates?.longitude,
        hospital_id: formData.hospital_id || undefined,
      });

      if (formData.is_emergency && request?.id) {
        try {
          const priorityLevel = formData.urgency_level === 'critical' ? 'critical' : 
                               formData.urgency_level === 'urgent' ? 'urgent' : 'high';
          
          const emergency = await createEmergencyRequest({
            patient_request_id: request.id,
            hospital_id: formData.hospital_id || undefined,
            priority_level: priorityLevel,
            time_window_minutes: Number.parseInt(formData.time_window_minutes),
          });

          if (gpsCoordinates && emergency?.id) {
            const nearbyDonors = await findNearbyDonors(
              gpsCoordinates.latitude,
              gpsCoordinates.longitude,
              50,
              formData.blood_type_needed
            );

            if (nearbyDonors.length > 0) {
              await sendEmergencyAlerts(emergency.id, request, nearbyDonors);
              toast({
                title: "Emergency Alert Sent",
                description: `${nearbyDonors.length} nearby donors have been notified!`,
              });
            }
          }
        } catch (emergencyError) {
          console.error("Error creating emergency request:", emergencyError);
        }
      }

      toast({
        title: "Request Submitted",
        description: formData.is_emergency 
          ? "Emergency request submitted! Nearby donors will be notified."
          : "Your blood request has been submitted successfully.",
      });

      if (request?.id) {
        navigate(`/matching-results?requestId=${request.id}`);
      } else {
        navigate("/");
      }
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: error instanceof Error ? error.message : "An error occurred while submitting your request.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 xl:py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <Button asChild variant="ghost" className="mb-6">
          <Link to="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl xl:text-3xl">Blood Request</CardTitle>
                <CardDescription>Submit a request to find blood donors</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {gpsStatus === 'loading' && (
              <Alert className="mb-6 border-primary/50 bg-primary/5">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <AlertDescription className="ml-2">
                  Capturing your GPS location to find nearby donors...
                </AlertDescription>
              </Alert>
            )}

            {gpsStatus === 'success' && (
              <Alert className="mb-6 border-green-500/50 bg-green-500/5">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <AlertDescription className="ml-2">
                  GPS location captured! We'll prioritize nearby donors for faster response.
                </AlertDescription>
              </Alert>
            )}

            {gpsStatus === 'error' && (
              <Alert className="mb-6 border-orange-500/50 bg-orange-500/5">
                <AlertCircle className="h-4 w-4 text-orange-500" />
                <AlertDescription className="ml-2 flex items-center justify-between">
                  <span>Location access denied. We'll search all available donors.</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={captureGPSLocation}
                    className="ml-4"
                  >
                    <MapPin className="mr-2 h-3 w-3" />
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="patient_name">Patient Name *</Label>
                  <Input
                    id="patient_name"
                    value={formData.patient_name}
                    onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                    placeholder="Jane Smith"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact_info">Contact Information *</Label>
                  <Input
                    id="contact_info"
                    value={formData.contact_info}
                    onChange={(e) => setFormData({ ...formData, contact_info: e.target.value })}
                    placeholder="Phone or Email"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="blood_type_needed">Blood Type Needed *</Label>
                  <Select value={formData.blood_type_needed} onValueChange={(value) => setFormData({ ...formData, blood_type_needed: value })}>
                    <SelectTrigger id="blood_type_needed">
                      <SelectValue placeholder="Select blood type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="urgency_level">Urgency Level *</Label>
                  <Select value={formData.urgency_level} onValueChange={(value) => setFormData({ ...formData, urgency_level: value })}>
                    <SelectTrigger id="urgency_level">
                      <SelectValue placeholder="Select urgency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Critical">Critical</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hospital_id">Select Hospital (Optional)</Label>
                  <Select value={formData.hospital_id} onValueChange={(value) => setFormData({ ...formData, hospital_id: value })}>
                    <SelectTrigger id="hospital_id">
                      <SelectValue placeholder="Choose a hospital" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No specific hospital</SelectItem>
                      {hospitals.map((hospital) => (
                        <SelectItem key={hospital.id} value={hospital.id}>
                          {hospital.name} - {hospital.city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hospital_location">Hospital/Location *</Label>
                  <Input
                    id="hospital_location"
                    value={formData.hospital_location}
                    onChange={(e) => setFormData({ ...formData, hospital_location: e.target.value })}
                    placeholder="Hospital Name, City"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="units_needed">Units Needed *</Label>
                  <Input
                    id="units_needed"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.units_needed}
                    onChange={(e) => setFormData({ ...formData, units_needed: e.target.value })}
                    placeholder="2"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="additional_notes">Additional Notes</Label>
                <Textarea
                  id="additional_notes"
                  value={formData.additional_notes}
                  onChange={(e) => setFormData({ ...formData, additional_notes: e.target.value })}
                  placeholder="Any additional information that might be helpful..."
                  rows={4}
                />
              </div>

              <div className="space-y-4 p-4 border-2 border-orange-500/50 bg-orange-500/5 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_emergency"
                    checked={formData.is_emergency}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_emergency: checked as boolean })}
                  />
                  <div className="flex-1">
                    <Label htmlFor="is_emergency" className="text-base font-semibold cursor-pointer">
                      🚨 This is an emergency request
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Emergency requests will notify nearby donors immediately via SMS alerts
                    </p>
                  </div>
                </div>

                {formData.is_emergency && (
                  <div className="space-y-2 pl-6">
                    <Label htmlFor="time_window_minutes">Time Window (minutes) *</Label>
                    <Input
                      id="time_window_minutes"
                      type="number"
                      min="15"
                      max="360"
                      value={formData.time_window_minutes}
                      onChange={(e) => setFormData({ ...formData, time_window_minutes: e.target.value })}
                      placeholder="60"
                      required={formData.is_emergency}
                    />
                    <p className="text-xs text-muted-foreground">
                      How much time is available to find a donor? (15-360 minutes)
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <Button type="submit" className="flex-1" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : formData.is_emergency ? "Submit Emergency Request" : "Submit Request & Find Donors"}
                </Button>
                <Button type="button" variant="outline" size="lg" onClick={() => navigate("/")}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
