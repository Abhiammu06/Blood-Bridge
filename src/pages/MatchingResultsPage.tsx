import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { findMatchingDonors, getAllPatientRequests } from "@/db/api";
import type { MatchedDonor, PatientRequest } from "@/types/types";
import { ArrowLeft, Phone, Mail, MapPin, Droplet, CheckCircle2, AlertCircle } from "lucide-react";

export default function MatchingResultsPage() {
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get("requestId");
  const { toast } = useToast();

  const [request, setRequest] = useState<PatientRequest | null>(null);
  const [matchedDonors, setMatchedDonors] = useState<MatchedDonor[]>([]);
  const [filteredDonors, setFilteredDonors] = useState<MatchedDonor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState("match_score");

  useEffect(() => {
    loadMatchingResults();
  }, [requestId]);

  useEffect(() => {
    sortDonors();
  }, [sortBy, matchedDonors]);

  const loadMatchingResults = async () => {
    if (!requestId) {
      toast({
        title: "Invalid Request",
        description: "No request ID provided.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    try {
      const requests = await getAllPatientRequests();
      const currentRequest = requests.find((r) => r.id === requestId);

      if (!currentRequest) {
        toast({
          title: "Request Not Found",
          description: "The specified request could not be found.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      setRequest(currentRequest);

      const donors = await findMatchingDonors(
        currentRequest.blood_type_needed,
        currentRequest.hospital_location
      );

      setMatchedDonors(donors);
      setFilteredDonors(donors);
    } catch (error) {
      toast({
        title: "Error Loading Results",
        description: error instanceof Error ? error.message : "Failed to load matching results.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sortDonors = () => {
    const sorted = [...matchedDonors].sort((a, b) => {
      if (sortBy === "match_score") {
        return b.match_score - a.match_score;
      }
      if (sortBy === "blood_type") {
        return a.blood_type.localeCompare(b.blood_type);
      }
      if (sortBy === "location") {
        return a.location.localeCompare(b.location);
      }
      return 0;
    });
    setFilteredDonors(sorted);
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "Critical":
        return "bg-destructive text-destructive-foreground";
      case "High":
        return "bg-primary text-primary-foreground";
      case "Medium":
        return "bg-accent text-accent-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading matching results...</p>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Request Not Found</CardTitle>
            <CardDescription>The blood request could not be found.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/">Return to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 xl:py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <Button asChild variant="ghost" className="mb-6">
          <Link to="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        <Card className="border-2 mb-8">
          <CardHeader>
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
              <div>
                <CardTitle className="text-2xl xl:text-3xl">Request Details</CardTitle>
                <CardDescription>Patient: {request.patient_name}</CardDescription>
              </div>
              <Badge className={getUrgencyColor(request.urgency_level)}>
                {request.urgency_level} Priority
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <Droplet className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Blood Type Needed</p>
                  <p className="font-semibold">{request.blood_type_needed}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-semibold">{request.hospital_location}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Units Needed</p>
                  <p className="font-semibold">{request.units_needed}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold">Matched Donors</h2>
            <p className="text-muted-foreground">
              Found {filteredDonors.length} compatible donor{filteredDonors.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="match_score">Match Score</SelectItem>
                <SelectItem value="blood_type">Blood Type</SelectItem>
                <SelectItem value="location">Location</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredDonors.length === 0 ? (
          <Card className="border-2">
            <CardContent className="py-12 text-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Donors Found</h3>
              <p className="text-muted-foreground mb-6">
                No compatible donors are currently available for this blood type and location.
              </p>
              <Button asChild>
                <Link to="/">Return to Home</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {filteredDonors.map((donor) => (
              <Card key={donor.id} className="border-2 hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{donor.name}</CardTitle>
                      <CardDescription>
                        {donor.age} years • {donor.gender}
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="text-primary border-primary">
                      Match: {donor.match_score}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Droplet className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-lg">{donor.blood_type}</span>
                    {donor.blood_type === request.blood_type_needed && (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    )}
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-medium">{donor.location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Phone className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Contact</p>
                      <p className="font-medium">{donor.contact_number}</p>
                    </div>
                  </div>

                  {donor.email && (
                    <div className="flex items-start gap-2">
                      <Mail className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium break-all">{donor.email}</p>
                      </div>
                    </div>
                  )}

                  {donor.medical_history && (
                    <div className="pt-2 border-t">
                      <p className="text-sm text-muted-foreground mb-1">Medical History</p>
                      <p className="text-sm">{donor.medical_history}</p>
                    </div>
                  )}

                  <Button className="w-full" asChild>
                    <a href={`tel:${donor.contact_number}`}>
                      <Phone className="mr-2 h-4 w-4" />
                      Contact Donor
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
