import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { getAllHospitals, createHospital, getCurrentUserLocation } from "@/db/api";
import { Building2, Plus, MapPin, Phone, Mail, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Hospital } from "@/types/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function HospitalManagement() {
  const { toast } = useToast();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [gpsCoordinates, setGpsCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    state: "",
    contact_number: "",
    email: "",
  });

  useEffect(() => {
    loadHospitals();
  }, []);

  const loadHospitals = async () => {
    try {
      const data = await getAllHospitals();
      setHospitals(data);
    } catch (error) {
      console.error("Error loading hospitals:", error);
      toast({
        title: "Error",
        description: "Failed to load hospitals.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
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
          description: "Hospital GPS location has been recorded.",
        });
      } else {
        setGpsStatus('error');
        toast({
          title: "Location Access Denied",
          description: "Please enable location access or enter coordinates manually.",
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

    if (!formData.name || !formData.address || !formData.city || !formData.state || !formData.contact_number) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (!gpsCoordinates) {
      toast({
        title: "GPS Location Required",
        description: "Please capture the hospital's GPS location.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await createHospital({
        ...formData,
        latitude: gpsCoordinates.latitude,
        longitude: gpsCoordinates.longitude,
      });

      toast({
        title: "Hospital Added",
        description: "The hospital has been successfully registered.",
      });

      setFormData({
        name: "",
        address: "",
        city: "",
        state: "",
        contact_number: "",
        email: "",
      });
      setGpsCoordinates(null);
      setGpsStatus('idle');
      setIsDialogOpen(false);
      loadHospitals();
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "An error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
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

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Building2 className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl xl:text-4xl font-bold">Hospital Management</h1>
              <p className="text-muted-foreground">Register and manage hospitals in the blood donation network</p>
            </div>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" onClick={() => {
                setGpsStatus('idle');
                setGpsCoordinates(null);
              }}>
                <Plus className="mr-2 h-5 w-5" />
                Add Hospital
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Register New Hospital</DialogTitle>
                <DialogDescription>
                  Add a new hospital to the blood donation network with GPS location.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                {gpsStatus === 'idle' && (
                  <Alert className="border-primary/50 bg-primary/5">
                    <MapPin className="h-4 w-4 text-primary" />
                    <AlertDescription className="ml-2 flex items-center justify-between">
                      <span>Capture the hospital's GPS location for emergency matching.</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={captureGPSLocation}
                        className="ml-4"
                      >
                        <MapPin className="mr-2 h-3 w-3" />
                        Capture GPS
                      </Button>
                    </AlertDescription>
                  </Alert>
                )}

                {gpsStatus === 'loading' && (
                  <Alert className="border-primary/50 bg-primary/5">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <AlertDescription className="ml-2">
                      Capturing GPS location...
                    </AlertDescription>
                  </Alert>
                )}

                {gpsStatus === 'success' && gpsCoordinates && (
                  <Alert className="border-green-500/50 bg-green-500/5">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <AlertDescription className="ml-2">
                      GPS location captured: {gpsCoordinates.latitude.toFixed(4)}, {gpsCoordinates.longitude.toFixed(4)}
                    </AlertDescription>
                  </Alert>
                )}

                {gpsStatus === 'error' && (
                  <Alert className="border-orange-500/50 bg-orange-500/5">
                    <AlertCircle className="h-4 w-4 text-orange-500" />
                    <AlertDescription className="ml-2 flex items-center justify-between">
                      <span>Location access denied. Please try again.</span>
                      <Button
                        type="button"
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

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <div className="space-y-2 xl:col-span-2">
                    <Label htmlFor="name">Hospital Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="City General Hospital"
                      required
                    />
                  </div>

                  <div className="space-y-2 xl:col-span-2">
                    <Label htmlFor="address">Address *</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="123 Main Street"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="New York"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state">State *</Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="NY"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact_number">Contact Number *</Label>
                    <Input
                      id="contact_number"
                      value={formData.contact_number}
                      onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                      placeholder="+1234567890"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="admin@hospital.com"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="flex-1" disabled={isSubmitting || !gpsCoordinates}>
                    {isSubmitting ? "Registering..." : "Register Hospital"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Loading hospitals...</p>
          </div>
        ) : hospitals.length === 0 ? (
          <Card className="border-2">
            <CardContent className="py-12 text-center">
              <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Hospitals Registered</h3>
              <p className="text-muted-foreground mb-4">Start by adding your first hospital to the network.</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Hospital
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {hospitals.map((hospital) => (
              <Card key={hospital.id} className="border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-primary" />
                    {hospital.name}
                  </CardTitle>
                  <CardDescription>
                    {hospital.city}, {hospital.state}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <span>{hospital.address}, {hospital.city}, {hospital.state}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{hospital.contact_number}</span>
                    </p>
                    {hospital.email && (
                      <p className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span>{hospital.email}</span>
                      </p>
                    )}
                    {hospital.latitude && hospital.longitude && (
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          GPS: {hospital.latitude.toFixed(4)}, {hospital.longitude.toFixed(4)}
                        </span>
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
