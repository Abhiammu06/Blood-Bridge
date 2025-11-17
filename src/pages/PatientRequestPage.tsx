import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { createPatientRequest } from "@/db/api";
import { ArrowLeft, Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function PatientRequestPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    patient_name: "",
    contact_info: "",
    blood_type_needed: "",
    urgency_level: "",
    hospital_location: "",
    units_needed: "",
    additional_notes: "",
  });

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

    setIsSubmitting(true);

    try {
      const request = await createPatientRequest({
        ...formData,
        units_needed: units,
      });

      toast({
        title: "Request Submitted",
        description: "Your blood request has been submitted successfully.",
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
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-3xl">Blood Request</CardTitle>
            </div>
            <CardDescription>
              Submit a blood request and get matched with compatible donors instantly.
            </CardDescription>
          </CardHeader>
          <CardContent>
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
                  <Label htmlFor="hospital_location">Hospital/Location *</Label>
                  <Input
                    id="hospital_location"
                    value={formData.hospital_location}
                    onChange={(e) => setFormData({ ...formData, hospital_location: e.target.value })}
                    placeholder="Hospital Name, City"
                    required
                  />
                </div>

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

              <div className="flex gap-4">
                <Button type="submit" className="flex-1" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Request & Find Donors"}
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
