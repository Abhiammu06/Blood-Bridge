import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Droplet, Users, Activity, Search, LogIn, LogOut, User } from "lucide-react";
import { useEffect, useState } from "react";
import { getStatistics } from "@/db/api";
import { supabase } from "@/db/supabase";
import { useToast } from "@/hooks/use-toast";

export default function HomePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [stats, setStats] = useState({
    totalDonors: 0,
    totalRequests: 0,
    activeRequests: 0,
  });
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    loadStatistics();
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const loadStatistics = async () => {
    try {
      const data = await getStatistics();
      setStats(data);
    } catch (error) {
      console.error("Error loading statistics:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      toast({
        title: "Logged Out",
        description: "You have been logged out successfully.",
      });
      navigate("/");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        {user ? (
          <>
            <Button variant="outline" className="bg-primary-foreground text-primary" asChild>
              <Link to="/admin">
                <User className="mr-2 h-4 w-4" />
                Dashboard
              </Link>
            </Button>
            <Button variant="outline" className="bg-primary-foreground text-primary" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </>
        ) : (
          <Button variant="outline" className="bg-primary-foreground text-primary" asChild>
            <Link to="/login">
              <LogIn className="mr-2 h-4 w-4" />
              Login
            </Link>
          </Button>
        )}
      </div>

      <div className="relative bg-primary text-primary-foreground py-20 xl:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <Heart className="w-16 h-16 xl:w-20 xl:h-20" />
            </div>
            <h1 className="text-4xl xl:text-6xl font-bold mb-6">Blood Bridge</h1>
            <p className="text-lg xl:text-xl mb-8 opacity-90">
              Connecting blood donors with patients in need. Save lives by donating blood or finding a donor in your area.
            </p>
            <div className="flex flex-col xl:flex-row gap-4 justify-center">
              <Button asChild size="lg" variant="secondary" className="text-lg">
                <Link to="/register-donor">
                  <Droplet className="mr-2 h-5 w-5" />
                  Become a Donor
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="text-lg bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                <Link to="/request-blood">
                  <Heart className="mr-2 h-5 w-5" />
                  Find a Donor
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="text-lg bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                <Link to="/blood-availability">
                  <Search className="mr-2 h-5 w-5" />
                  Check Availability
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 xl:py-16">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-16">
          <Card className="border-2 hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">{stats.totalDonors}</p>
                  <p className="text-muted-foreground">Registered Donors</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-shadow">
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

          <Card className="border-2 hover:shadow-lg transition-shadow">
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

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 xl:gap-12 mb-16">
          <Card className="border-2 hover:shadow-lg transition-shadow">
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <Droplet className="w-8 h-8 text-primary" />
                <h2 className="text-2xl font-bold">Become a Donor</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                Register as a blood donor and help save lives in your community. Your donation can make a difference.
              </p>
              <ul className="space-y-2 mb-6">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Quick and easy registration process</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Update your availability anytime</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Get matched with patients in need</span>
                </li>
              </ul>
              <Button asChild className="w-full" size="lg">
                <Link to="/register-donor">Register Now</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-shadow">
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <Search className="w-8 h-8 text-primary" />
                <h2 className="text-2xl font-bold">Check Availability</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                Search for available blood donors by location before submitting a formal request.
              </p>
              <ul className="space-y-2 mb-6">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>View available blood types by location</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>See donor counts in your area</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Access donor contact information</span>
                </li>
              </ul>
              <Button asChild className="w-full" size="lg">
                <Link to="/blood-availability">Check Now</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-shadow bg-red-500/5 border-red-500/50">
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <Activity className="w-8 h-8 text-red-500" />
                <h2 className="text-2xl font-bold">Emergency Dashboard</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                Monitor time-critical blood requests that require immediate attention and action.
              </p>
              <ul className="space-y-2 mb-6">
                <li className="flex items-start gap-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span>Real-time emergency request tracking</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span>Time window countdown for critical cases</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span>Hospital and patient connection management</span>
                </li>
              </ul>
              <Button asChild className="w-full bg-red-500 hover:bg-red-600" size="lg">
                <Link to="/emergency">View Emergencies</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-shadow">
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <Heart className="w-8 h-8 text-primary" />
                <h2 className="text-2xl font-bold">Find a Donor</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                Submit a blood request and get matched with compatible donors in your area instantly.
              </p>
              <ul className="space-y-2 mb-6">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Automated matching based on blood type</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Location-based donor search</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Instant access to donor contact information</span>
                </li>
              </ul>
              <Button asChild className="w-full" size="lg">
                <Link to="/request-blood">Submit Request</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
            Blood Bridge is dedicated to connecting blood donors with patients in need, making the process of finding compatible blood donors quick, efficient, and accessible to everyone. Every donation saves lives.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button asChild variant="outline" size="lg">
              <Link to="/admin">Admin Dashboard</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/hospitals">Manage Hospitals</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/blood-banks">Blood Banks</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/hospital-admin">Hospital Portal</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/donor-verification">Donor Verification</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/sms-notifications">SMS Notifications</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
