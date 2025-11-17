import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  CheckCircle2, 
  XCircle, 
  Phone, 
  CreditCard, 
  Clock,
  AlertTriangle,
  Loader2
} from "lucide-react";
import { 
  sendOTPToPhone, 
  verifyPhoneOTP, 
  updateDonorVerification,
  getAllDonors
} from "@/db/api";
import type { Donor } from "@/types/types";

export default function DonorVerification() {
  const { toast } = useToast();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Phone verification state
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [verifyingOTP, setVerifyingOTP] = useState(false);
  const [countdown, setCountdown] = useState(0);
  
  // Aadhaar verification state
  const [aadharNumber, setAadharNumber] = useState("");
  const [verifyingAadhar, setVerifyingAadhar] = useState(false);

  useEffect(() => {
    loadDonors();
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const loadDonors = async () => {
    try {
      setLoading(true);
      const data = await getAllDonors();
      setDonors(data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load donors",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDonor = (donor: Donor) => {
    setSelectedDonor(donor);
    setPhoneNumber(donor.contact_number);
    setAadharNumber(donor.aadhar_number || "");
    setOtpSent(false);
    setOtp("");
  };

  const handleSendOTP = async () => {
    if (!phoneNumber || phoneNumber.length < 10) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number",
        variant: "destructive",
      });
      return;
    }

    try {
      setSendingOTP(true);
      
      // Format phone number with country code if not present
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      
      await sendOTPToPhone(formattedPhone);
      
      setOtpSent(true);
      setCountdown(60);
      toast({
        title: "OTP Sent",
        description: `Verification code sent to ${phoneNumber}`,
      });
    } catch (error) {
      toast({
        title: "Failed to Send OTP",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setSendingOTP(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter the 6-digit verification code",
        variant: "destructive",
      });
      return;
    }

    if (!selectedDonor) return;

    try {
      setVerifyingOTP(true);
      
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      const isVerified = await verifyPhoneOTP(formattedPhone, otp);
      
      if (isVerified) {
        await updateDonorVerification(selectedDonor.id, {
          is_phone_verified: true,
        });
        
        toast({
          title: "Phone Verified",
          description: "Your phone number has been successfully verified!",
        });
        
        await loadDonors();
        setOtpSent(false);
        setOtp("");
      } else {
        toast({
          title: "Verification Failed",
          description: "Invalid OTP. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Verification Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setVerifyingOTP(false);
    }
  };

  const handleVerifyAadhar = async () => {
    if (!aadharNumber || aadharNumber.length !== 12) {
      toast({
        title: "Invalid Aadhaar Number",
        description: "Please enter a valid 12-digit Aadhaar number",
        variant: "destructive",
      });
      return;
    }

    if (!selectedDonor) return;

    try {
      setVerifyingAadhar(true);
      
      // In production, integrate with Aadhaar verification API
      // For now, we'll simulate verification
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await updateDonorVerification(selectedDonor.id, {
        is_aadhar_verified: true,
        aadhar_number: aadharNumber,
      });
      
      toast({
        title: "Aadhaar Verified",
        description: "Your Aadhaar has been successfully verified!",
      });
      
      await loadDonors();
    } catch (error) {
      toast({
        title: "Verification Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setVerifyingAadhar(false);
    }
  };

  const getVerificationStatus = (donor: Donor) => {
    if (donor.is_phone_verified && donor.is_aadhar_verified) {
      return { label: "Fully Verified", color: "bg-green-500", icon: CheckCircle2 };
    } else if (donor.is_phone_verified || donor.is_aadhar_verified) {
      return { label: "Partially Verified", color: "bg-yellow-500", icon: AlertTriangle };
    } else {
      return { label: "Not Verified", color: "bg-red-500", icon: XCircle };
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            Donor Verification
          </h1>
          <p className="text-muted-foreground mt-2">
            Verify donor identity through phone OTP and Aadhaar verification
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Donor List */}
        <Card className="xl:col-span-1">
          <CardHeader>
            <CardTitle>Registered Donors</CardTitle>
            <CardDescription>Select a donor to verify</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[600px] overflow-y-auto">
            {donors.map((donor) => {
              const status = getVerificationStatus(donor);
              const StatusIcon = status.icon;
              
              return (
                <div
                  key={donor.id}
                  onClick={() => handleSelectDonor(donor)}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors hover:bg-accent ${
                    selectedDonor?.id === donor.id ? 'bg-accent border-primary' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{donor.name}</h3>
                      <p className="text-sm text-muted-foreground">{donor.contact_number}</p>
                      <Badge className="mt-2" variant="outline">{donor.blood_type}</Badge>
                    </div>
                    <StatusIcon className={`w-5 h-5 ${status.color === 'bg-green-500' ? 'text-green-500' : status.color === 'bg-yellow-500' ? 'text-yellow-500' : 'text-red-500'}`} />
                  </div>
                  <div className="mt-2 flex gap-2">
                    {donor.is_phone_verified && (
                      <Badge variant="secondary" className="text-xs">
                        <Phone className="w-3 h-3 mr-1" />
                        Phone ✓
                      </Badge>
                    )}
                    {donor.is_aadhar_verified && (
                      <Badge variant="secondary" className="text-xs">
                        <CreditCard className="w-3 h-3 mr-1" />
                        Aadhaar ✓
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Verification Panel */}
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Verification Details</CardTitle>
            <CardDescription>
              {selectedDonor ? `Verifying ${selectedDonor.name}` : 'Select a donor to begin verification'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!selectedDonor ? (
              <Alert>
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription>
                  Please select a donor from the list to start the verification process.
                </AlertDescription>
              </Alert>
            ) : (
              <>
                {/* Donor Info */}
                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold mb-2">Donor Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Name:</span>
                      <p className="font-medium">{selectedDonor.name}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Blood Type:</span>
                      <p className="font-medium">{selectedDonor.blood_type}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Age:</span>
                      <p className="font-medium">{selectedDonor.age} years</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Gender:</span>
                      <p className="font-medium">{selectedDonor.gender}</p>
                    </div>
                  </div>
                  {selectedDonor.verification_date && (
                    <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      Verified on: {new Date(selectedDonor.verification_date).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {/* Phone Verification */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Phone className="w-5 h-5" />
                      Phone Verification
                    </h3>
                    {selectedDonor.is_phone_verified && (
                      <Badge className="bg-green-500">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>

                  {!selectedDonor.is_phone_verified && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="+91 1234567890"
                          disabled={otpSent}
                        />
                      </div>

                      {!otpSent ? (
                        <Button 
                          onClick={handleSendOTP} 
                          disabled={sendingOTP}
                          className="w-full"
                        >
                          {sendingOTP ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Sending OTP...
                            </>
                          ) : (
                            'Send OTP'
                          )}
                        </Button>
                      ) : (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="otp">Enter 6-Digit OTP</Label>
                            <Input
                              id="otp"
                              type="text"
                              value={otp}
                              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                              placeholder="123456"
                              maxLength={6}
                            />
                          </div>

                          <div className="flex gap-2">
                            <Button 
                              onClick={handleVerifyOTP} 
                              disabled={verifyingOTP || otp.length !== 6}
                              className="flex-1"
                            >
                              {verifyingOTP ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Verifying...
                                </>
                              ) : (
                                'Verify OTP'
                              )}
                            </Button>
                            <Button 
                              variant="outline"
                              onClick={handleSendOTP}
                              disabled={countdown > 0 || sendingOTP}
                            >
                              {countdown > 0 ? `Resend (${countdown}s)` : 'Resend OTP'}
                            </Button>
                          </div>
                        </>
                      )}
                    </>
                  )}

                  {selectedDonor.is_phone_verified && (
                    <Alert className="border-green-500/50 bg-green-500/5">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <AlertDescription>
                        Phone number verified successfully on {new Date(selectedDonor.verification_date || '').toLocaleDateString()}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* Aadhaar Verification */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      Aadhaar Verification
                    </h3>
                    {selectedDonor.is_aadhar_verified && (
                      <Badge className="bg-green-500">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>

                  {!selectedDonor.is_aadhar_verified && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="aadhar">Aadhaar Number</Label>
                        <Input
                          id="aadhar"
                          type="text"
                          value={aadharNumber}
                          onChange={(e) => setAadharNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
                          placeholder="1234 5678 9012"
                          maxLength={12}
                        />
                        <p className="text-xs text-muted-foreground">
                          Enter 12-digit Aadhaar number without spaces
                        </p>
                      </div>

                      <Button 
                        onClick={handleVerifyAadhar} 
                        disabled={verifyingAadhar || aadharNumber.length !== 12}
                        className="w-full"
                      >
                        {verifyingAadhar ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Verifying Aadhaar...
                          </>
                        ) : (
                          'Verify Aadhaar'
                        )}
                      </Button>

                      <Alert>
                        <AlertTriangle className="w-4 h-4" />
                        <AlertDescription>
                          Note: In production, this will integrate with official Aadhaar verification API.
                        </AlertDescription>
                      </Alert>
                    </>
                  )}

                  {selectedDonor.is_aadhar_verified && (
                    <Alert className="border-green-500/50 bg-green-500/5">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <AlertDescription>
                        Aadhaar verified successfully. Number: {selectedDonor.aadhar_number?.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3')}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Donors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{donors.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Fully Verified</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {donors.filter(d => d.is_phone_verified && d.is_aadhar_verified).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Phone Verified</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">
              {donors.filter(d => d.is_phone_verified).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Aadhaar Verified</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-500">
              {donors.filter(d => d.is_aadhar_verified).length}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
