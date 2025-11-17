import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle,
  Filter,
  Loader2,
  Bell,
  BellOff
} from "lucide-react";
import { 
  getAllSMSNotifications,
  createSMSNotification,
  updateSMSNotificationStatus,
  getNotificationPreferences,
  updateNotificationPreferences
} from "@/db/api";
import type { SMSNotification, NotificationPreferences } from "@/types/types";

export default function SMSNotifications() {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<SMSNotification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<SMSNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingNotification, setSendingNotification] = useState(false);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // New notification form
  const [newNotification, setNewNotification] = useState({
    recipient_type: "donor",
    phone_number: "",
    message_type: "reminder",
    message_content: "",
  });

  // Notification preferences
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [loadingPreferences, setLoadingPreferences] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    filterNotifications();
  }, [notifications, statusFilter, typeFilter, searchQuery]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await getAllSMSNotifications(200);
      setNotifications(data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load notifications",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterNotifications = () => {
    let filtered = [...notifications];

    if (statusFilter !== "all") {
      filtered = filtered.filter(n => n.status === statusFilter);
    }

    if (typeFilter !== "all") {
      filtered = filtered.filter(n => n.message_type === typeFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(n => 
        n.phone_number.includes(searchQuery) ||
        n.message_content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredNotifications(filtered);
  };

  const handleSendNotification = async () => {
    if (!newNotification.phone_number || !newNotification.message_content) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      setSendingNotification(true);
      
      await createSMSNotification(newNotification);
      
      toast({
        title: "Notification Sent",
        description: "SMS notification has been queued for delivery",
      });
      
      setNewNotification({
        recipient_type: "donor",
        phone_number: "",
        message_type: "reminder",
        message_content: "",
      });
      
      await loadNotifications();
    } catch (error) {
      toast({
        title: "Failed to Send",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setSendingNotification(false);
    }
  };

  const handleUpdateStatus = async (notificationId: string, newStatus: string) => {
    try {
      await updateSMSNotificationStatus(notificationId, newStatus);
      toast({
        title: "Status Updated",
        description: `Notification marked as ${newStatus}`,
      });
      await loadNotifications();
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'delivered':
        return <Badge className="bg-green-500"><CheckCircle2 className="w-3 h-3 mr-1" />Delivered</Badge>;
      case 'sent':
        return <Badge className="bg-blue-500"><Send className="w-3 h-3 mr-1" />Sent</Badge>;
      case 'failed':
        return <Badge className="bg-red-500"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getMessageTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      emergency_alert: "Emergency Alert",
      donor_match: "Donor Match",
      status_update: "Status Update",
      verification_otp: "Verification OTP",
      reminder: "Reminder",
      confirmation: "Confirmation",
    };
    return labels[type] || type;
  };

  const stats = {
    total: notifications.length,
    delivered: notifications.filter(n => n.status === 'delivered').length,
    pending: notifications.filter(n => n.status === 'pending').length,
    failed: notifications.filter(n => n.status === 'failed').length,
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
            <MessageSquare className="w-8 h-8 text-primary" />
            SMS Notifications
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage and monitor SMS notifications sent to donors and patients
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Send className="w-4 h-4 mr-2" />
              Send Notification
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Send SMS Notification</DialogTitle>
              <DialogDescription>
                Send a custom SMS notification to a donor or patient
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Recipient Type</Label>
                  <Select
                    value={newNotification.recipient_type}
                    onValueChange={(value) => setNewNotification({ ...newNotification, recipient_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="donor">Donor</SelectItem>
                      <SelectItem value="patient">Patient</SelectItem>
                      <SelectItem value="hospital">Hospital</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Message Type</Label>
                  <Select
                    value={newNotification.message_type}
                    onValueChange={(value) => setNewNotification({ ...newNotification, message_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="emergency_alert">Emergency Alert</SelectItem>
                      <SelectItem value="donor_match">Donor Match</SelectItem>
                      <SelectItem value="status_update">Status Update</SelectItem>
                      <SelectItem value="reminder">Reminder</SelectItem>
                      <SelectItem value="confirmation">Confirmation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input
                  type="tel"
                  placeholder="+91 1234567890"
                  value={newNotification.phone_number}
                  onChange={(e) => setNewNotification({ ...newNotification, phone_number: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Message Content</Label>
                <Textarea
                  placeholder="Enter your message here..."
                  rows={4}
                  value={newNotification.message_content}
                  onChange={(e) => setNewNotification({ ...newNotification, message_content: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  {newNotification.message_content.length} / 160 characters
                </p>
              </div>
              <Button 
                onClick={handleSendNotification} 
                disabled={sendingNotification}
                className="w-full"
              >
                {sendingNotification ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Notification
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Sent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{stats.delivered}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{stats.failed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Message Type</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="emergency_alert">Emergency Alert</SelectItem>
                  <SelectItem value="donor_match">Donor Match</SelectItem>
                  <SelectItem value="status_update">Status Update</SelectItem>
                  <SelectItem value="verification_otp">Verification OTP</SelectItem>
                  <SelectItem value="reminder">Reminder</SelectItem>
                  <SelectItem value="confirmation">Confirmation</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Search</Label>
              <Input
                placeholder="Search phone or message..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>Notification History</CardTitle>
          <CardDescription>
            {filteredNotifications.length} notification(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No notifications found</p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className="p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline">{notification.recipient_type}</Badge>
                        <Badge variant="secondary">{getMessageTypeLabel(notification.message_type)}</Badge>
                        {getStatusBadge(notification.status)}
                      </div>
                      <p className="text-sm font-medium">{notification.phone_number}</p>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <p>{new Date(notification.sent_at).toLocaleDateString()}</p>
                      <p>{new Date(notification.sent_at).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <p className="text-sm mb-3">{notification.message_content}</p>
                  {notification.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus(notification.id, 'sent')}
                      >
                        Mark as Sent
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus(notification.id, 'delivered')}
                      >
                        Mark as Delivered
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleUpdateStatus(notification.id, 'failed')}
                      >
                        Mark as Failed
                      </Button>
                    </div>
                  )}
                  {notification.error_message && (
                    <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 rounded text-sm text-red-500">
                      <AlertTriangle className="w-4 h-4 inline mr-1" />
                      {notification.error_message}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
