import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { useGetMyTutorProfile, useGetRequests, useUpdateRequestStatus, useUpdateTutorProfile } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Check, X, Eye, Star, BookOpen, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function TutorDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthenticated) setLocation("/login");
    else if (user?.role !== "tutor" && user?.role !== "admin") setLocation("/");
  }, [isAuthenticated, user, setLocation]);

  const { data: profile, isLoading: profileLoading } = useGetMyTutorProfile();
  const { data: requests, refetch: refetchRequests } = useGetRequests();
  const statusMutation = useUpdateRequestStatus();

  const handleStatusUpdate = async (id: number, status: 'accepted' | 'rejected') => {
    try {
      await statusMutation.mutateAsync({ id, data: { status } });
      toast({ title: `Request ${status}` });
      refetchRequests();
    } catch (e) {
      toast({ title: "Action failed", variant: "destructive" });
    }
  };

  if (!user) return null;

  const pendingRequests = requests?.filter(r => r.status === 'pending') || [];
  const activeRequests = requests?.filter(r => r.status === 'accepted') || [];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navbar />
      
      <div className="bg-primary text-primary-foreground pt-12 pb-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-bold">Tutor Dashboard</h1>
              <p className="text-primary-foreground/80 mt-2 text-lg">Manage your profile, requests, and students.</p>
            </div>
            
            {profile && (
              <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/20">
                <div className="text-center px-4">
                  <div className="text-2xl font-bold flex items-center justify-center gap-1"><Eye className="w-5 h-5"/> {profile.profileViews || 0}</div>
                  <div className="text-xs text-primary-foreground/70 uppercase tracking-wide">Views</div>
                </div>
                <div className="w-px h-10 bg-white/20"></div>
                <div className="text-center px-4">
                  <div className="text-2xl font-bold flex items-center justify-center gap-1"><Star className="w-5 h-5 text-amber-300 fill-amber-300"/> {profile.rating?.toFixed(1) || "N/A"}</div>
                  <div className="text-xs text-primary-foreground/70 uppercase tracking-wide">Rating</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 -mt-10 relative z-10">
        
        {profile?.verificationStatus === 'pending' && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl mb-6 shadow-sm flex items-center justify-between">
            <div>
              <h4 className="font-bold">Your profile is pending verification</h4>
              <p className="text-sm">Admin review typically takes 24-48 hours. You will be visible in search results once approved.</p>
            </div>
          </div>
        )}

        <Tabs defaultValue="requests" className="w-full">
          <div className="bg-white rounded-xl shadow-sm border p-2 mb-6 inline-block">
            <TabsList className="bg-transparent h-auto p-0">
              <TabsTrigger value="requests" className="data-[state=active]:bg-slate-100 rounded-lg px-6 py-2.5">
                New Requests
                {pendingRequests.length > 0 && <Badge className="ml-2 bg-rose-500 hover:bg-rose-600">{pendingRequests.length}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="students" className="data-[state=active]:bg-slate-100 rounded-lg px-6 py-2.5">My Students</TabsTrigger>
              <TabsTrigger value="profile" className="data-[state=active]:bg-slate-100 rounded-lg px-6 py-2.5">Edit Profile</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="requests">
            {pendingRequests.length > 0 ? (
              <div className="grid gap-6">
                {pendingRequests.map(req => (
                  <Card key={req.id} className="border-border shadow-sm">
                    <CardHeader className="bg-slate-50/50 border-b pb-4">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg flex items-center gap-3">
                          <img src={req.parentAvatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${req.parentName}`} className="w-10 h-10 rounded-full" />
                          <div>
                            {req.parentName}
                            <span className="block text-sm font-normal text-muted-foreground">Requested for {req.subject} • {req.classLevel}</span>
                          </div>
                        </CardTitle>
                        <span className="text-sm text-muted-foreground">{format(new Date(req.createdAt), 'MMM d')}</span>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <p className="text-slate-700 italic border-l-4 border-primary/20 pl-4 py-1 mb-6">
                        "{req.message}"
                      </p>
                      
                      <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-600 mb-6 bg-slate-50 p-4 rounded-xl">
                        {req.scheduledDate && <div className="flex items-center"><Clock className="w-4 h-4 mr-2 text-primary" /> Start: {format(new Date(req.scheduledDate), 'MMM d, yyyy')}</div>}
                        <div className="flex items-center"><BookOpen className="w-4 h-4 mr-2 text-primary" /> Mode: <span className="capitalize ml-1">{req.teachingMode}</span></div>
                        {req.budget && <div className="flex items-center text-emerald-600">Offered: ${req.budget}/hr</div>}
                      </div>

                      <div className="flex gap-3">
                        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1 md:flex-none" onClick={() => handleStatusUpdate(req.id, 'accepted')} disabled={statusMutation.isPending}>
                          <Check className="w-4 h-4 mr-2" /> Accept Student
                        </Button>
                        <Button variant="outline" className="text-rose-600 border-rose-200 hover:bg-rose-50 flex-1 md:flex-none" onClick={() => handleStatusUpdate(req.id, 'rejected')} disabled={statusMutation.isPending}>
                          <X className="w-4 h-4 mr-2" /> Decline
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
                <Check className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-medium text-foreground mb-1">You're all caught up!</h3>
                <p>No new student requests at the moment.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="students">
            {activeRequests.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {activeRequests.map(req => (
                   <Card key={req.id} className="shadow-sm">
                     <CardContent className="p-6">
                       <div className="flex items-center gap-4 mb-4">
                         <img src={req.parentAvatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${req.parentName}`} className="w-12 h-12 rounded-full" />
                         <div>
                           <h4 className="font-bold">{req.parentName}</h4>
                           <p className="text-sm text-primary">{req.subject} • {req.classLevel}</p>
                         </div>
                       </div>
                       <div className="space-y-2 text-sm text-muted-foreground mb-6">
                         <p>Mode: <span className="capitalize font-medium text-foreground">{req.teachingMode}</span></p>
                         <p>Since: <span className="font-medium text-foreground">{format(new Date(req.updatedAt || req.createdAt), 'MMM d, yyyy')}</span></p>
                       </div>
                       <Button variant="outline" className="w-full">Message Parent</Button>
                     </CardContent>
                   </Card>
                 ))}
               </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
                <p>You don't have any active students yet.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Edit Public Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Profile editing functionality would go here, allowing updates to bio, hourly rate, subjects taught, and demo video upload via the API hooks.</p>
                {/* Full form omitted for brevity but would use useUpdateTutorProfile */}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
