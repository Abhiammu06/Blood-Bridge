import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getAllBloodBanks, createBloodBank, getAllHospitals, getBloodInventory, updateBloodInventory, getCurrentUserLocation } from "@/db/api";
import { Building2, Plus, Droplet, ArrowLeft, MapPin, Phone, AlertTriangle, TrendingUp, TrendingDown, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import type { BloodBank, Hospital, BloodInventory } from "@/types/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const LOW_STOCK_THRESHOLD = 10;
const CRITICAL_STOCK_THRESHOLD = 5;

export default function BloodBankManagement() {
  const { toast } = useToast();
  const [bloodBanks, setBloodBanks] = useState<BloodBank[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedBloodBank, setSelectedBloodBank] = useState<string>("");
  const [inventory, setInventory] = useState<BloodInventory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isInventoryDialogOpen, setIsInventoryDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [gpsCoordinates, setGpsCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    hospital_id: "",
    address: "",
    contact_number: "",
  });

  const [inventoryUpdate, setInventoryUpdate] = useState({
    blood_type: "",
    units_available: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedBloodBank) {
      loadInventory(selectedBloodBank);
    }
  }, [selectedBloodBank]);

  const loadData = async () => {
    try {
      const [banksData, hospitalsData] = await Promise.all([
        getAllBloodBanks(),
        getAllHospitals(),
      ]);
      setBloodBanks(banksData);
      setHospitals(hospitalsData);
      if (banksData.length > 0) {
        setSelectedBloodBank(banksData[0].id);
      }
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        title: "Error",
        description: "Failed to load blood bank data.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadInventory = async (bloodBankId: string) => {
    try {
      const data = await getBloodInventory(bloodBankId);
      setInventory(data);
    } catch (error) {
      console.error("Error loading inventory:", error);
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
          description: "Blood bank GPS location has been recorded.",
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

    if (!formData.name || !formData.address || !formData.contact_number) {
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
        description: "Please capture the blood bank's GPS location.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await createBloodBank({
        ...formData,
        hospital_id: formData.hospital_id || undefined,
        latitude: gpsCoordinates.latitude,
        longitude: gpsCoordinates.longitude,
      });

      toast({
        title: "Blood Bank Added",
        description: "The blood bank has been successfully registered.",
      });

      setFormData({
        name: "",
        hospital_id: "",
        address: "",
        contact_number: "",
      });
      setGpsCoordinates(null);
      setGpsStatus('idle');
      setIsDialogOpen(false);
      loadData();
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

  const handleInventoryUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!inventoryUpdate.blood_type || !inventoryUpdate.units_available) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    const units = Number.parseInt(inventoryUpdate.units_available);
    if (Number.isNaN(units) || units < 0) {
      toast({
        title: "Invalid Units",
        description: "Units must be a positive number.",
        variant: "destructive",
      });
      return;
    }

    try {
      await updateBloodInventory(selectedBloodBank, inventoryUpdate.blood_type, units);

      toast({
        title: "Inventory Updated",
        description: `${inventoryUpdate.blood_type} inventory updated to ${units} units.`,
      });

      setInventoryUpdate({
        blood_type: "",
        units_available: "",
      });
      setIsInventoryDialogOpen(false);
      loadInventory(selectedBloodBank);
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "An error occurred.",
        variant: "destructive",
      });
    }
  };

  const getStockStatus = (units: number) => {
    if (units <= CRITICAL_STOCK_THRESHOLD) {
      return { label: "Critical", color: "bg-red-500", icon: AlertTriangle };
    }
    if (units <= LOW_STOCK_THRESHOLD) {
      return { label: "Low", color: "bg-orange-500", icon: TrendingDown };
    }
    return { label: "Good", color: "bg-green-500", icon: TrendingUp };
  };

  const getTotalUnits = () => {
    return inventory.reduce((sum, item) => sum + item.units_available, 0);
  };

  const getLowStockCount = () => {
    return inventory.filter(item => item.units_available <= LOW_STOCK_THRESHOLD).length;
  };

  const getCriticalStockCount = () => {
    return inventory.filter(item => item.units_available <= CRITICAL_STOCK_THRESHOLD).length;
  };

  const selectedBank = bloodBanks.find(bank => bank.id === selectedBloodBank);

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
              <Droplet className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl xl:text-4xl font-bold">Blood Bank Management</h1>
              <p className="text-muted-foreground">Manage blood banks and inventory across the network</p>
            </div>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" onClick={() => {
                setGpsStatus('idle');
                setGpsCoordinates(null);
              }}>
                <Plus className="mr-2 h-5 w-5" />
                Add Blood Bank
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Register New Blood Bank</DialogTitle>
                <DialogDescription>
                  Add a new blood bank to the network with GPS location.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                {gpsStatus === 'idle' && (
                  <Alert className="border-primary/50 bg-primary/5">
                    <MapPin className="h-4 w-4 text-primary" />
                    <AlertDescription className="ml-2 flex items-center justify-between">
                      <span>Capture the blood bank's GPS location.</span>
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

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Blood Bank Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="City Blood Bank"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="hospital_id">Associated Hospital (Optional)</Label>
                    <Select value={formData.hospital_id} onValueChange={(value) => setFormData({ ...formData, hospital_id: value })}>
                      <SelectTrigger id="hospital_id">
                        <SelectValue placeholder="Select a hospital" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Independent Blood Bank</SelectItem>
                        {hospitals.map((hospital) => (
                          <SelectItem key={hospital.id} value={hospital.id}>
                            {hospital.name} - {hospital.city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address *</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="123 Main Street, City"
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
                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="flex-1" disabled={isSubmitting || !gpsCoordinates}>
                    {isSubmitting ? "Registering..." : "Register Blood Bank"}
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
            <p className="mt-4 text-muted-foreground">Loading blood banks...</p>
          </div>
        ) : bloodBanks.length === 0 ? (
          <Card className="border-2">
            <CardContent className="py-12 text-center">
              <Droplet className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Blood Banks Registered</h3>
              <p className="text-muted-foreground mb-4">Start by adding your first blood bank to the network.</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Blood Bank
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Tabs value={selectedBloodBank} onValueChange={setSelectedBloodBank} className="space-y-6">
            <TabsList className="grid w-full grid-cols-1 xl:grid-cols-4 gap-2">
              {bloodBanks.map((bank) => (
                <TabsTrigger key={bank.id} value={bank.id} className="text-left">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    <span className="truncate">{bank.name}</span>
                  </div>
                </TabsTrigger>
              ))}
            </TabsList>

            {bloodBanks.map((bank) => (
              <TabsContent key={bank.id} value={bank.id} className="space-y-6">
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium">Total Units</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{getTotalUnits()}</div>
                      <p className="text-xs text-muted-foreground mt-1">All blood types</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium">Blood Types</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{inventory.length}</div>
                      <p className="text-xs text-muted-foreground mt-1">Types in stock</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-orange-500">{getLowStockCount()}</div>
                      <p className="text-xs text-muted-foreground mt-1">≤{LOW_STOCK_THRESHOLD} units</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium">Critical Stock</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-red-500">{getCriticalStockCount()}</div>
                      <p className="text-xs text-muted-foreground mt-1">≤{CRITICAL_STOCK_THRESHOLD} units</p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-2">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Blood Bank Information</CardTitle>
                        <CardDescription>{bank.address}</CardDescription>
                      </div>
                      <Dialog open={isInventoryDialogOpen} onOpenChange={setIsInventoryDialogOpen}>
                        <DialogTrigger asChild>
                          <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Update Inventory
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Update Blood Inventory</DialogTitle>
                            <DialogDescription>
                              Add or update blood units for {bank.name}
                            </DialogDescription>
                          </DialogHeader>

                          <form onSubmit={handleInventoryUpdate} className="space-y-4 mt-4">
                            <div className="space-y-2">
                              <Label htmlFor="blood_type">Blood Type *</Label>
                              <Select 
                                value={inventoryUpdate.blood_type} 
                                onValueChange={(value) => setInventoryUpdate({ ...inventoryUpdate, blood_type: value })}
                              >
                                <SelectTrigger id="blood_type">
                                  <SelectValue placeholder="Select blood type" />
                                </SelectTrigger>
                                <SelectContent>
                                  {BLOOD_TYPES.map((type) => (
                                    <SelectItem key={type} value={type}>{type}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="units_available">Units Available *</Label>
                              <Input
                                id="units_available"
                                type="number"
                                min="0"
                                value={inventoryUpdate.units_available}
                                onChange={(e) => setInventoryUpdate({ ...inventoryUpdate, units_available: e.target.value })}
                                placeholder="50"
                                required
                              />
                              <p className="text-xs text-muted-foreground">
                                Enter the total units available (this will replace the current value)
                              </p>
                            </div>

                            <div className="flex gap-4">
                              <Button type="submit" className="flex-1">
                                Update Inventory
                              </Button>
                              <Button type="button" variant="outline" onClick={() => setIsInventoryDialogOpen(false)}>
                                Cancel
                              </Button>
                            </div>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-6">
                      <div className="space-y-2 text-sm">
                        <p className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <strong>Address:</strong> {bank.address}
                        </p>
                        <p className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <strong>Contact:</strong> {bank.contact_number}
                        </p>
                        {bank.latitude && bank.longitude && (
                          <p className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <strong>GPS:</strong> {bank.latitude.toFixed(4)}, {bank.longitude.toFixed(4)}
                          </p>
                        )}
                      </div>
                      {bank.hospital_id && (
                        <div className="space-y-2 text-sm">
                          <p className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-muted-foreground" />
                            <strong>Hospital:</strong> {hospitals.find(h => h.id === bank.hospital_id)?.name || 'Unknown'}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Current Inventory</h3>
                      {inventory.length === 0 ? (
                        <div className="text-center py-8 border-2 border-dashed rounded-lg">
                          <Droplet className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                          <p className="text-muted-foreground">No inventory data available</p>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-4"
                            onClick={() => setIsInventoryDialogOpen(true)}
                          >
                            Add Inventory
                          </Button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                          {BLOOD_TYPES.map((bloodType) => {
                            const item = inventory.find(inv => inv.blood_type === bloodType);
                            const units = item?.units_available || 0;
                            const status = getStockStatus(units);
                            const StatusIcon = status.icon;

                            return (
                              <Card key={bloodType} className="border-2">
                                <CardHeader className="pb-3">
                                  <div className="flex items-center justify-between">
                                    <CardTitle className="text-lg">{bloodType}</CardTitle>
                                    <Badge className={`${status.color} text-white`}>
                                      {status.label}
                                    </Badge>
                                  </div>
                                </CardHeader>
                                <CardContent>
                                  <div className="flex items-center gap-2">
                                    <StatusIcon className="w-5 h-5 text-muted-foreground" />
                                    <span className="text-2xl font-bold">{units}</span>
                                    <span className="text-sm text-muted-foreground">units</span>
                                  </div>
                                  {item?.last_updated && (
                                    <p className="text-xs text-muted-foreground mt-2">
                                      Updated: {new Date(item.last_updated).toLocaleDateString()}
                                    </p>
                                  )}
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {getCriticalStockCount() > 0 && (
                      <Alert className="mt-6 border-red-500/50 bg-red-500/5">
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                        <AlertDescription className="ml-2">
                          <strong>Critical Stock Alert:</strong> {getCriticalStockCount()} blood type(s) have critically low inventory (≤{CRITICAL_STOCK_THRESHOLD} units). Immediate restocking recommended.
                        </AlertDescription>
                      </Alert>
                    )}

                    {getLowStockCount() > 0 && getCriticalStockCount() === 0 && (
                      <Alert className="mt-6 border-orange-500/50 bg-orange-500/5">
                        <TrendingDown className="h-4 w-4 text-orange-500" />
                        <AlertDescription className="ml-2">
                          <strong>Low Stock Warning:</strong> {getLowStockCount()} blood type(s) have low inventory (≤{LOW_STOCK_THRESHOLD} units). Consider restocking soon.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </div>
  );
}
