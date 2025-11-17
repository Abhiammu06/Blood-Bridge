import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { getBloodAvailabilityByLocation } from "@/db/api";
import type { BloodAvailability } from "@/db/api";
import type { Donor } from "@/types/types";
import { ArrowLeft, Search, Droplet, MapPin, Phone, Mail, Users } from "lucide-react";

export default function BloodAvailabilityPage() {
  const { toast } = useToast();
  const [availability, setAvailability] = useState<BloodAvailability[]>([]);
  const [searchLocation, setSearchLocation] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBloodType, setSelectedBloodType] = useState<BloodAvailability | null>(null);

  useEffect(() => {
    loadAvailability();
  }, []);

  const loadAvailability = async (location?: string) => {
    setIsLoading(true);
    try {
      const data = await getBloodAvailabilityByLocation(location);
      setAvailability(data);
    } catch (error) {
      toast({
        title: "Error Loading Data",
        description: error instanceof Error ? error.message : "Failed to load blood availability.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchLocation.trim()) {
      loadAvailability(searchLocation.trim());
    } else {
      loadAvailability();
    }
  };

  const handleClearSearch = () => {
    setSearchLocation("");
    loadAvailability();
  };

  const getAvailabilityColor = (count: number) => {
    if (count === 0) return "bg-muted text-muted-foreground";
    if (count < 3) return "bg-primary/20 text-primary";
    if (count < 5) return "bg-primary/40 text-primary";
    return "bg-primary text-primary-foreground";
  };

  const totalAvailableDonors = availability.reduce((sum, item) => sum + item.available_donors, 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading blood availability...</p>
        </div>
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

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Droplet className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl xl:text-4xl font-bold">Blood Availability</h1>
              <p className="text-muted-foreground">Check available blood donors by location</p>
            </div>
          </div>

          <Card className="border-2">
            <CardContent className="pt-6">
              <div className="flex flex-col xl:flex-row gap-4">
                <div className="relative flex-1">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Enter your location (e.g., New York, Los Angeles)..."
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSearch} className="flex-1 xl:flex-none">
                    <Search className="mr-2 h-4 w-4" />
                    Search
                  </Button>
                  {searchLocation && (
                    <Button onClick={handleClearSearch} variant="outline">
                      Clear
                    </Button>
                  )}
                </div>
              </div>
              {searchLocation && (
                <p className="text-sm text-muted-foreground mt-4">
                  Showing results for: <span className="font-semibold">{searchLocation}</span>
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mb-6">
          <Card className="border-2 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">{totalAvailableDonors}</p>
                  <p className="text-muted-foreground">
                    Total Available Donors {searchLocation && "in this area"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-4">Available Blood Types</h2>
          <p className="text-muted-foreground mb-6">
            Click on any blood type to view available donors and their contact information.
          </p>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {availability.map((item) => (
            <Dialog key={item.blood_type}>
              <DialogTrigger asChild>
                <Card
                  className={`border-2 cursor-pointer transition-all hover:shadow-lg ${
                    item.available_donors > 0 ? "hover:border-primary" : ""
                  }`}
                  onClick={() => setSelectedBloodType(item)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <Droplet className="w-6 h-6 text-primary" />
                      <Badge className={getAvailabilityColor(item.available_donors)}>
                        {item.available_donors}
                      </Badge>
                    </div>
                    <CardTitle className="text-2xl">{item.blood_type}</CardTitle>
                    <CardDescription>
                      {item.available_donors === 0
                        ? "No donors available"
                        : `${item.available_donors} donor${item.available_donors !== 1 ? "s" : ""} available`}
                    </CardDescription>
                  </CardHeader>
                  {item.locations.length > 0 && (
                    <CardContent className="pt-0">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {item.locations.slice(0, 2).join(", ")}
                          {item.locations.length > 2 && ` +${item.locations.length - 2} more`}
                        </p>
                      </div>
                    </CardContent>
                  )}
                </Card>
              </DialogTrigger>

              {item.available_donors > 0 && (
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Droplet className="w-6 h-6 text-primary" />
                      {item.blood_type} Donors ({item.available_donors})
                    </DialogTitle>
                    <DialogDescription>
                      Available donors with {item.blood_type} blood type
                      {searchLocation && ` in ${searchLocation}`}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-4">
                    {item.donors.map((donor: Donor) => (
                      <Card key={donor.id} className="border">
                        <CardHeader>
                          <CardTitle className="text-lg">{donor.name}</CardTitle>
                          <CardDescription>
                            {donor.age} years • {donor.gender}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Droplet className="w-4 h-4 text-primary" />
                            <span className="font-semibold">{donor.blood_type}</span>
                          </div>

                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-primary mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">Location</p>
                              <p className="font-medium">{donor.location}</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <Phone className="w-4 h-4 text-primary mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">Contact</p>
                              <p className="font-medium">{donor.contact_number}</p>
                            </div>
                          </div>

                          {donor.email && (
                            <div className="flex items-start gap-2">
                              <Mail className="w-4 h-4 text-primary mt-0.5" />
                              <div>
                                <p className="text-sm text-muted-foreground">Email</p>
                                <p className="font-medium break-all">{donor.email}</p>
                              </div>
                            </div>
                          )}

                          <Button className="w-full mt-2" asChild>
                            <a href={`tel:${donor.contact_number}`}>
                              <Phone className="mr-2 h-4 w-4" />
                              Contact Donor
                            </a>
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </DialogContent>
              )}
            </Dialog>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Card className="border-2">
            <CardContent className="py-8">
              <h3 className="text-xl font-bold mb-2">Need to Submit a Request?</h3>
              <p className="text-muted-foreground mb-6">
                If you need blood urgently, submit a formal request to get matched with compatible donors.
              </p>
              <Button asChild size="lg">
                <Link to="/request-blood">
                  <Droplet className="mr-2 h-5 w-5" />
                  Submit Blood Request
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
