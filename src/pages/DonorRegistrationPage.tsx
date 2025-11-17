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
import { createDonor, getCurrentUserLocation } from "@/db/api";
import { ArrowLeft, Droplet, MapPin, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function DonorRegistrationPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [gpsCoordinates, setGpsCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    contact_number: "",
    email: "",
    blood_type: "",
    location: "",
    medical_history: "",
    availability_status: true,
  });

  useEffect(() => {
    captureGPSLocation();
  }, []);

  const captureGPSLocation = async () => {
    setGpsStatus('loading');
    try {
      const location = await getCurrentUserLocation();
      if (location) {
        setGpsCoordinates(location);
        setGpsStatus('success');
        toast({
          title: "Location Captured",
          description: "Your GPS location has been recorded successfully.",
        });
      } else {
        setGpsStatus('error');
        toast({
          title: "Location Access Denied",
          description: "Please enable location access for better donor matching.",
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
    
    if (!formData.name || !formData.age || !formData.gender || !formData.contact_number || !formData.blood_type || !formData.location) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const age = Number.parseInt(formData.age);
    if (Number.isNaN(age) || age < 18 || age > 65) {
      toast({
        title: "Invalid Age",
        description: "Donor age must be between 18 and 65 years.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await createDonor({
        ...formData,
        age,
        latitude: gpsCoordinates?.latitude,
        longitude: gpsCoordinates?.longitude,
      });

      toast({
        title: "Registration Successful",
        description: "Thank you for registering as a blood donor!",
      });

      navigate("/");
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "An error occurred during registration.",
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
                <Droplet className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl xl:text-3xl">Become a Blood Donor</CardTitle>
                <CardDescription>Register to save lives by donating blood</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {gpsStatus === 'loading' && (
              <Alert className="mb-6 border-primary/50 bg-primary/5">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <AlertDescription className="ml-2">
                  Capturing your GPS location for better donor matching...
                </AlertDescription>
              </Alert>
            )}

            {gpsStatus === 'success' && (
              <Alert className="mb-6 border-green-500/50 bg-green-500/5">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <AlertDescription className="ml-2">
                  GPS location captured successfully! This helps us match you with nearby patients.
                </AlertDescription>
              </Alert>
            )}

            {gpsStatus === 'error' && (
              <Alert className="mb-6 border-orange-500/50 bg-orange-500/5">
                <AlertCircle className="h-4 w-4 text-orange-500" />
                <AlertDescription className="ml-2 flex items-center justify-between">
                  <span>Location access denied. You can still register, but GPS matching won't be available.</span>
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
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    min="18"
                    max="65"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="25"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender *</Label>
                  <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                    <SelectTrigger id="gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="blood_type">Blood Type *</Label>
                  <Select value={formData.blood_type} onValueChange={(value) => setFormData({ ...formData, blood_type: value })}>
                    <SelectTrigger id="blood_type">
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
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contact_number">Contact Number *</Label>
                  <Input
                    id="contact_number"
                    type="tel"
                    value={formData.contact_number}
                    onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                    placeholder="+1 234 567 8900"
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
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location/Address *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="City, State"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="medical_history">Medical History (Brief)</Label>
                <Textarea
                  id="medical_history"
                  value={formData.medical_history}
                  onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
                  placeholder="Any relevant medical conditions or medications..."
                  rows={4}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="availability"
                  checked={formData.availability_status}
                  onCheckedChange={(checked) => setFormData({ ...formData, availability_status: checked as boolean })}
                />
                <Label htmlFor="availability" className="cursor-pointer">
                  I am currently available to donate blood
                </Label>
              </div>

              <div className="flex gap-4">
                <Button type="submit" className="flex-1" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Registering..." : "Register as Donor"}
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
