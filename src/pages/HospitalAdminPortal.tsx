import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  getAllHospitals, 
  getAllPatientRequests, 
  getActiveEmergencyRequests,
  getBloodInventory,
  getAllBloodBanks,
  updateRequestStatus
} from "@/db/api";
import { 
  Building2, 
  Activity, 
  Users, 
  Droplet, 
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Phone,
  MapPin,
  Heart,
  Plus,
  Mail
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Hospital, PatientRequest, EmergencyRequest, BloodBank, BloodInventory } from "@/types/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export default function HospitalAdminPortal() {
  const { toast } = useToast();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedHospital, setSelectedHospital] = useState<string>("");
  const [patientRequests, setPatientRequests] = useState<PatientRequest[]>([]);
  const [emergencyRequests, setEmergencyRequests] = useState<EmergencyRequest[]>([]);
  const [bloodBanks, setBloodBanks] = useState<BloodBank[]>([]);
  const [inventory, setInventory] = useState<BloodInventory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedHospital) {
      loadHospitalData(selectedHospital);
    }
  }, [selectedHospital]);

  const loadData = async () => {
    try {
      const hospitalsData = await getAllHospitals();
      setHospitals(hospitalsData);
      if (hospitalsData.length > 0) {
        setSelectedHospital(hospitalsData[0].id);
      }
    } catch (error) {
      console.error("Error loading hospitals:", error);
      toast({
        title: "Error",
        description: "Failed to load hospital data.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadHospitalData = async (hospitalId: string) => {
    try {
      const [requestsData, emergenciesData, banksData] = await Promise.all([
        getAllPatientRequests(),
        getActiveEmergencyRequests(),
        getAllBloodBanks(),
      ]);

      // Filter requests for this hospital
      const hospitalRequests = requestsData.filter(req => req.hospital_id === hospitalId);
      setPatientRequests(hospitalRequests);

      // Filter emergencies for this hospital
      const hospitalEmergencies = emergenciesData.filter(em => em.hospital_id === hospitalId);
      setEmergencyRequests(hospitalEmergencies);

      // Get blood banks associated with this hospital
      const hospitalBanks = banksData.filter(bank => bank.hospital_id === hospitalId);
      setBloodBanks(hospitalBanks);

      // Load inventory for hospital blood banks
      if (hospitalBanks.length > 0) {
        const inventoryData = await getBloodInventory(hospitalBanks[0].id);
        setInventory(inventoryData);
      } else {
        setInventory([]);
      }
    } catch (error) {
      console.error("Error loading hospital data:", error);
    }
  };

  const handleStatusUpdate = async (requestId: string, newStatus: string) => {
    try {
      await updateRequestStatus(requestId, newStatus);
      toast({
        title: "Status Updated",
        description: `Request status changed to ${newStatus}.`,
      });
      loadHospitalData(selectedHospital);
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "An error occurred.",
        variant: "destructive",
      });
    }
  };

  const getTimeRemaining = (emergency: EmergencyRequest) => {
    const createdAt = new Date(emergency.created_at);
    const now = new Date();
    const elapsedMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
    const timeRemaining = emergency.time_window_minutes - elapsedMinutes;
    
    if (timeRemaining <= 0) return "EXPIRED";
    
    const hours = Math.floor(timeRemaining / 60);
    const minutes = Math.floor(timeRemaining % 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getTimeColor = (emergency: EmergencyRequest) => {
    const createdAt = new Date(emergency.created_at);
    const now = new Date();
    const elapsedMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
    const timeRemaining = emergency.time_window_minutes - elapsedMinutes;
    
    if (timeRemaining <= 0) return "text-red-500";
    if (timeRemaining <= 15) return "text-orange-500";
    if (timeRemaining <= 30) return "text-yellow-600";
    return "text-green-600";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'urgent': return 'bg-orange-500';
      case 'high': return 'bg-yellow-500';
      default: return 'bg-blue-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'matched': return 'bg-blue-500';
      case 'fulfilled': return 'bg-green-500';
      case 'cancelled': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const selectedHospitalData = hospitals.find(h => h.id === selectedHospital);
  const activeRequests = patientRequests.filter(req => req.status === 'pending' || req.status === 'matched');
  const fulfilledRequests = patientRequests.filter(req => req.status === 'fulfilled');
  const totalUnits = inventory.reduce((sum, item) => sum + item.units_available, 0);
  const lowStockCount = inventory.filter(item => item.units_available <= 10).length;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading hospital portal...</p>
        </div>
      </div>
    );
  }

  if (hospitals.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Hospitals Found</h3>
            <p className="text-muted-foreground mb-4">Please register a hospital first.</p>
            <Button asChild>
              <Link to="/hospitals">Register Hospital</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 xl:py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Building2 className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl xl:text-4xl font-bold">Hospital Admin Portal</h1>
              <p className="text-muted-foreground">Manage blood requests and inventory for your hospital</p>
            </div>
          </div>

          <div className="flex gap-4">
            <Button asChild variant="outline">
              <Link to="/request-blood">
                <Plus className="mr-2 h-4 w-4" />
                New Request
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/">Back to Home</Link>
            </Button>
          </div>
        </div>

        <div className="mb-6">
          <label className="text-sm font-medium mb-2 block">Select Hospital</label>
          <Select value={selectedHospital} onValueChange={setSelectedHospital}>
            <SelectTrigger className="max-w-md">
              <SelectValue placeholder="Choose a hospital" />
            </SelectTrigger>
            <SelectContent>
              {hospitals.map((hospital) => (
                <SelectItem key={hospital.id} value={hospital.id}>
                  {hospital.name} - {hospital.city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedHospitalData && (
          <>
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Active Requests
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{activeRequests.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">Pending & Matched</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Emergencies
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-500">{emergencyRequests.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">Time-critical cases</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Droplet className="w-4 h-4" />
                    Blood Inventory
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalUnits}</div>
                  <p className="text-xs text-muted-foreground mt-1">Total units available</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Fulfilled
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{fulfilledRequests.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">Completed requests</p>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="requests" className="space-y-6">
              <TabsList className="grid w-full grid-cols-1 xl:grid-cols-4">
                <TabsTrigger value="requests">Blood Requests</TabsTrigger>
                <TabsTrigger value="emergencies">Emergencies</TabsTrigger>
                <TabsTrigger value="inventory">Inventory</TabsTrigger>
                <TabsTrigger value="info">Hospital Info</TabsTrigger>
              </TabsList>

              <TabsContent value="requests" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Patient Blood Requests</CardTitle>
                    <CardDescription>Manage all blood requests for {selectedHospitalData.name}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {patientRequests.length === 0 ? (
                      <div className="text-center py-8">
                        <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-muted-foreground">No blood requests for this hospital</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {patientRequests.map((request) => (
                          <Card key={request.id} className="border-2">
                            <CardHeader>
                              <div className="flex items-center justify-between">
                                <div>
                                  <CardTitle className="text-lg">{request.patient_name}</CardTitle>
                                  <CardDescription>
                                    Blood Type: {request.blood_type_needed} • Units: {request.units_needed}
                                  </CardDescription>
                                </div>
                                <div className="flex gap-2">
                                  <Badge className={getStatusColor(request.status)}>
                                    {request.status}
                                  </Badge>
                                  {request.is_emergency && (
                                    <Badge className="bg-red-500">EMERGENCY</Badge>
                                  )}
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
                                <div className="space-y-2 text-sm">
                                  <p><strong>Urgency:</strong> {request.urgency_level}</p>
                                  <p><strong>Contact:</strong> {request.contact_info}</p>
                                  <p><strong>Location:</strong> {request.hospital_location}</p>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <p><strong>Requested:</strong> {new Date(request.created_at).toLocaleString()}</p>
                                  {request.additional_notes && (
                                    <p><strong>Notes:</strong> {request.additional_notes}</p>
                                  )}
                                </div>
                              </div>
                              
                              {request.status === 'pending' && (
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleStatusUpdate(request.id, 'matched')}
                                  >
                                    Mark as Matched
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => handleStatusUpdate(request.id, 'fulfilled')}
                                  >
                                    Mark as Fulfilled
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={() => handleStatusUpdate(request.id, 'cancelled')}
                                  >
                                    Cancel Request
                                  </Button>
                                </div>
                              )}
                              
                              {request.status === 'matched' && (
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm"
                                    onClick={() => handleStatusUpdate(request.id, 'fulfilled')}
                                  >
                                    Mark as Fulfilled
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => handleStatusUpdate(request.id, 'pending')}
                                  >
                                    Back to Pending
                                  </Button>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="emergencies" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Emergency Blood Requests</CardTitle>
                    <CardDescription>Time-critical cases requiring immediate attention</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {emergencyRequests.length === 0 ? (
                      <div className="text-center py-8">
                        <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-2" />
                        <p className="text-muted-foreground">No active emergencies</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {emergencyRequests.map((emergency) => {
                          const request = patientRequests.find(r => r.id === emergency.patient_request_id);
                          if (!request) return null;

                          return (
                            <Card key={emergency.id} className="border-2 border-red-500/50">
                              <CardHeader>
                                <div className="flex items-center justify-between">
                                  <div>
                                    <CardTitle className="text-lg">{request.patient_name}</CardTitle>
                                    <CardDescription>
                                      {request.blood_type_needed} • {request.units_needed} units needed
                                    </CardDescription>
                                  </div>
                                  <div className="flex gap-2">
                                    <Badge className={getPriorityColor(emergency.priority_level)}>
                                      {emergency.priority_level.toUpperCase()}
                                    </Badge>
                                    <Badge className={getTimeColor(emergency)}>
                                      <Clock className="w-3 h-3 mr-1" />
                                      {getTimeRemaining(emergency)}
                                    </Badge>
                                  </div>
                                </div>
                              </CardHeader>
                              <CardContent>
                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                  <div className="space-y-2 text-sm">
                                    <p><strong>Patient:</strong> {request.patient_name}</p>
                                    <p><strong>Contact:</strong> {request.contact_info}</p>
                                    <p><strong>Urgency:</strong> {request.urgency_level}</p>
                                  </div>
                                  <div className="space-y-2 text-sm">
                                    <p><strong>Time Window:</strong> {emergency.time_window_minutes} minutes</p>
                                    <p><strong>Created:</strong> {new Date(emergency.created_at).toLocaleString()}</p>
                                    <p><strong>Status:</strong> {emergency.status}</p>
                                  </div>
                                </div>
                                
                                {request.additional_notes && (
                                  <div className="mt-4 p-3 bg-muted rounded-lg">
                                    <p className="text-sm"><strong>Notes:</strong> {request.additional_notes}</p>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="inventory" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Blood Inventory</CardTitle>
                        <CardDescription>Current blood stock levels</CardDescription>
                      </div>
                      {bloodBanks.length > 0 && (
                        <Button asChild>
                          <Link to="/blood-banks">Manage Inventory</Link>
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {bloodBanks.length === 0 ? (
                      <div className="text-center py-8">
                        <Droplet className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-muted-foreground mb-4">No blood bank associated with this hospital</p>
                        <Button asChild>
                          <Link to="/blood-banks">Register Blood Bank</Link>
                        </Button>
                      </div>
                    ) : inventory.length === 0 ? (
                      <div className="text-center py-8">
                        <Droplet className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-muted-foreground mb-4">No inventory data available</p>
                        <Button asChild>
                          <Link to="/blood-banks">Add Inventory</Link>
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                          {inventory.map((item) => (
                            <Card key={item.id} className="border-2">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-lg">{item.blood_type}</CardTitle>
                              </CardHeader>
                              <CardContent>
                                <div className="flex items-center gap-2">
                                  <Droplet className="w-5 h-5 text-primary" />
                                  <span className="text-2xl font-bold">{item.units_available}</span>
                                  <span className="text-sm text-muted-foreground">units</span>
                                </div>
                                {item.units_available <= 10 && (
                                  <Badge className="mt-2 bg-orange-500">Low Stock</Badge>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>

                        {lowStockCount > 0 && (
                          <div className="p-4 border-2 border-orange-500/50 bg-orange-500/5 rounded-lg">
                            <div className="flex items-start gap-3">
                              <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5" />
                              <div>
                                <p className="font-semibold">Low Stock Alert</p>
                                <p className="text-sm text-muted-foreground">
                                  {lowStockCount} blood type(s) have low inventory. Consider restocking soon.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="info" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Hospital Information</CardTitle>
                    <CardDescription>Details and contact information</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <h3 className="font-semibold mb-2">Basic Information</h3>
                          <div className="space-y-2 text-sm">
                            <p><strong>Name:</strong> {selectedHospitalData.name}</p>
                            <p><strong>City:</strong> {selectedHospitalData.city}</p>
                            <p><strong>State:</strong> {selectedHospitalData.state}</p>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold mb-2">Contact Details</h3>
                          <div className="space-y-2 text-sm">
                            <p className="flex items-center gap-2">
                              <Phone className="w-4 h-4" />
                              {selectedHospitalData.contact_number}
                            </p>
                            {selectedHospitalData.email && (
                              <p className="flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                {selectedHospitalData.email}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h3 className="font-semibold mb-2">Location</h3>
                          <div className="space-y-2 text-sm">
                            <p className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 mt-0.5" />
                              <span>{selectedHospitalData.address}, {selectedHospitalData.city}, {selectedHospitalData.state}</span>
                            </p>
                            {selectedHospitalData.latitude && selectedHospitalData.longitude && (
                              <p className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                GPS: {selectedHospitalData.latitude.toFixed(4)}, {selectedHospitalData.longitude.toFixed(4)}
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold mb-2">Associated Blood Banks</h3>
                          {bloodBanks.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No blood banks associated</p>
                          ) : (
                            <div className="space-y-2">
                              {bloodBanks.map((bank) => (
                                <div key={bank.id} className="p-3 border rounded-lg">
                                  <p className="font-medium">{bank.name}</p>
                                  <p className="text-sm text-muted-foreground">{bank.address}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}
