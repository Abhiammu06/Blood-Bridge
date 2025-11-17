import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getAllDonors, getAllPatientRequests, updateDonorAvailability, updateRequestStatus, getStatistics } from "@/db/api";
import type { Donor, PatientRequest } from "@/types/types";
import { ArrowLeft, Search, Users, Activity, Heart, CheckCircle2, XCircle } from "lucide-react";

export default function AdminDashboardPage() {
  const { toast } = useToast();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<PatientRequest[]>([]);
  const [filteredDonors, setFilteredDonors] = useState<Donor[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<PatientRequest[]>([]);
  const [donorSearch, setDonorSearch] = useState("");
  const [requestSearch, setRequestSearch] = useState("");
  const [bloodTypeFilter, setBloodTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState({
    totalDonors: 0,
    totalRequests: 0,
    activeRequests: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterDonors();
  }, [donors, donorSearch, bloodTypeFilter]);

  useEffect(() => {
    filterRequests();
  }, [requests, requestSearch, statusFilter]);

  const loadData = async () => {
    try {
      const [donorsData, requestsData, statsData] = await Promise.all([
        getAllDonors(),
        getAllPatientRequests(),
        getStatistics(),
      ]);

      setDonors(donorsData);
      setRequests(requestsData);
      setStats(statsData);
      setFilteredDonors(donorsData);
      setFilteredRequests(requestsData);
    } catch (error) {
      toast({
        title: "Error Loading Data",
        description: error instanceof Error ? error.message : "Failed to load dashboard data.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterDonors = () => {
    let filtered = donors;

    if (donorSearch) {
      filtered = filtered.filter(
        (donor) =>
          donor.name.toLowerCase().includes(donorSearch.toLowerCase()) ||
          donor.location.toLowerCase().includes(donorSearch.toLowerCase()) ||
          donor.contact_number.includes(donorSearch)
      );
    }

    if (bloodTypeFilter !== "all") {
      filtered = filtered.filter((donor) => donor.blood_type === bloodTypeFilter);
    }

    setFilteredDonors(filtered);
  };

  const filterRequests = () => {
    let filtered = requests;

    if (requestSearch) {
      filtered = filtered.filter(
        (request) =>
          request.patient_name.toLowerCase().includes(requestSearch.toLowerCase()) ||
          request.hospital_location.toLowerCase().includes(requestSearch.toLowerCase()) ||
          request.contact_info.includes(requestSearch)
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((request) => request.status === statusFilter);
    }

    setFilteredRequests(filtered);
  };

  const handleToggleAvailability = async (donorId: string, currentStatus: boolean) => {
    try {
      await updateDonorAvailability(donorId, !currentStatus);
      setDonors(donors.map((d) => (d.id === donorId ? { ...d, availability_status: !currentStatus } : d)));
      toast({
        title: "Availability Updated",
        description: "Donor availability status has been updated.",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update donor availability.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateRequestStatus = async (requestId: string, newStatus: string) => {
    try {
      await updateRequestStatus(requestId, newStatus);
      setRequests(requests.map((r) => (r.id === requestId ? { ...r, status: newStatus } : r)));
      toast({
        title: "Status Updated",
        description: "Request status has been updated.",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update request status.",
        variant: "destructive",
      });
    }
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-primary text-primary-foreground";
      case "Fulfilled":
        return "bg-chart-3 text-primary-foreground";
      case "Cancelled":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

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
          <h1 className="text-3xl xl:text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage donors, patient requests, and monitor platform activity.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
          <Card className="border-2">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">{stats.totalDonors}</p>
                  <p className="text-muted-foreground">Total Donors</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Activity className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">{stats.activeRequests}</p>
                  <p className="text-muted-foreground">Active Requests</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">{stats.totalRequests}</p>
                  <p className="text-muted-foreground">Total Requests</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="donors" className="space-y-6">
          <TabsList className="grid w-full xl:w-auto xl:inline-grid grid-cols-2">
            <TabsTrigger value="donors">Donors</TabsTrigger>
            <TabsTrigger value="requests">Patient Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="donors" className="space-y-4">
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Registered Donors</CardTitle>
                <CardDescription>View and manage all registered blood donors.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col xl:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, location, or contact..."
                      value={donorSearch}
                      onChange={(e) => setDonorSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={bloodTypeFilter} onValueChange={setBloodTypeFilter}>
                    <SelectTrigger className="w-full xl:w-40">
                      <SelectValue placeholder="Blood Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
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

                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Blood Type</TableHead>
                        <TableHead>Age</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDonors.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            No donors found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredDonors.map((donor) => (
                          <TableRow key={donor.id}>
                            <TableCell className="font-medium">{donor.name}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-primary border-primary">
                                {donor.blood_type}
                              </Badge>
                            </TableCell>
                            <TableCell>{donor.age}</TableCell>
                            <TableCell>{donor.location}</TableCell>
                            <TableCell>{donor.contact_number}</TableCell>
                            <TableCell>
                              {donor.availability_status ? (
                                <Badge className="bg-chart-3 text-primary-foreground">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Available
                                </Badge>
                              ) : (
                                <Badge variant="secondary">
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Unavailable
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleToggleAvailability(donor.id, donor.availability_status)}
                              >
                                Toggle Status
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests" className="space-y-4">
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Patient Requests</CardTitle>
                <CardDescription>View and manage all blood requests.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col xl:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by patient name, location, or contact..."
                      value={requestSearch}
                      onChange={(e) => setRequestSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full xl:w-40">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Fulfilled">Fulfilled</SelectItem>
                      <SelectItem value="Cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Patient</TableHead>
                        <TableHead>Blood Type</TableHead>
                        <TableHead>Urgency</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Units</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRequests.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            No requests found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredRequests.map((request) => (
                          <TableRow key={request.id}>
                            <TableCell className="font-medium">{request.patient_name}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-primary border-primary">
                                {request.blood_type_needed}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className={getUrgencyColor(request.urgency_level)}>
                                {request.urgency_level}
                              </Badge>
                            </TableCell>
                            <TableCell>{request.hospital_location}</TableCell>
                            <TableCell>{request.units_needed}</TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                            </TableCell>
                            <TableCell>
                              <Select
                                value={request.status}
                                onValueChange={(value) => handleUpdateRequestStatus(request.id, value)}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Active">Active</SelectItem>
                                  <SelectItem value="Fulfilled">Fulfilled</SelectItem>
                                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
