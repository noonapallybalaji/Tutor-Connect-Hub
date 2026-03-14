import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { useGetAdminStats, useGetAdminTutors, useVerifyTutor } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, BookOpen, GraduationCap, CheckCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthenticated) setLocation("/login");
    else if (user?.role !== "admin") setLocation("/");
  }, [isAuthenticated, user, setLocation]);

  const { data: stats } = useGetAdminStats();
  const { data: pendingTutorsData, refetch: refetchTutors } = useGetAdminTutors({ status: "pending", limit: 50 });
  const verifyMutation = useVerifyTutor();

  const handleVerify = async (id: number, status: 'approved' | 'rejected') => {
    try {
      await verifyMutation.mutateAsync({ id, data: { status } });
      toast({ title: `Tutor ${status} successfully` });
      refetchTutors();
    } catch (e) {
      toast({ title: "Action failed", variant: "destructive" });
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="bg-slate-900 text-white pt-10 pb-20">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold font-display">Platform Administration</h1>
          <p className="text-slate-400 mt-2">Overview and moderation controls</p>
        </div>
      </div>

      <main className="container mx-auto px-4 -mt-10 relative z-10 space-y-8 pb-20">
        
        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="shadow-sm border-0">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center"><GraduationCap className="w-6 h-6"/></div>
                <div><p className="text-sm font-medium text-muted-foreground">Total Tutors</p><h3 className="text-2xl font-bold">{stats.totalTutors}</h3></div>
              </CardContent>
            </Card>
            <Card className="shadow-sm border-0">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center"><Users className="w-6 h-6"/></div>
                <div><p className="text-sm font-medium text-muted-foreground">Parents / Students</p><h3 className="text-2xl font-bold">{stats.totalParents}</h3></div>
              </CardContent>
            </Card>
            <Card className="shadow-sm border-0">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center"><BookOpen className="w-6 h-6"/></div>
                <div><p className="text-sm font-medium text-muted-foreground">Total Requests</p><h3 className="text-2xl font-bold">{stats.totalRequests}</h3></div>
              </CardContent>
            </Card>
            <Card className="shadow-sm border-0">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center"><Clock className="w-6 h-6"/></div>
                <div><p className="text-sm font-medium text-muted-foreground">Pending Verifications</p><h3 className="text-2xl font-bold">{stats.pendingVerifications}</h3></div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="verifications" className="bg-white rounded-xl shadow-sm border p-6">
          <TabsList className="mb-6">
            <TabsTrigger value="verifications">Pending Verifications</TabsTrigger>
            <TabsTrigger value="all_users">User Management</TabsTrigger>
          </TabsList>

          <TabsContent value="verifications">
            <h3 className="text-lg font-bold mb-4">Tutors Awaiting Approval</h3>
            
            {pendingTutorsData?.tutors && pendingTutorsData.tutors.length > 0 ? (
              <div className="divide-y">
                {pendingTutorsData.tutors.map(tutor => (
                  <div key={tutor.id} className="py-4 flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <img src={tutor.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${tutor.name}`} className="w-12 h-12 rounded-full border" />
                      <div>
                        <h4 className="font-bold flex items-center gap-2">{tutor.name} <Badge variant="secondary" className="text-xs">{tutor.teachingMode}</Badge></h4>
                        <p className="text-sm text-muted-foreground">{tutor.email} • {tutor.qualification}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => setLocation(`/tutors/${tutor.id}`)}>View Profile</Button>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleVerify(tutor.id, 'approved')} disabled={verifyMutation.isPending}><CheckCircle className="w-4 h-4 mr-2" /> Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleVerify(tutor.id, 'rejected')} disabled={verifyMutation.isPending}>Reject</Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground py-8 text-center border border-dashed rounded-lg">No pending verifications at the moment.</p>
            )}
          </TabsContent>
          
          <TabsContent value="all_users">
            <p className="text-muted-foreground py-8 text-center">User management table would be implemented here using useGetAdminUsers hook.</p>
          </TabsContent>
        </Tabs>

      </main>
    </div>
  );
}
