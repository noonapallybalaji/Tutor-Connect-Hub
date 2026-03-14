import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { useGetRequests, useGetRecommendations, useGetSavedTutors } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TutorCard } from "@/components/tutor-card";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Calendar, Clock, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ParentDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) setLocation("/login");
    else if (user?.role !== "parent" && user?.role !== "admin") setLocation("/");
  }, [isAuthenticated, user, setLocation]);

  const { data: requests, isLoading: reqLoading } = useGetRequests();
  const { data: savedTutors } = useGetSavedTutors();
  const { data: recommendations } = useGetRecommendations({ limit: 3 });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navbar />
      
      <div className="bg-white border-b shadow-sm mb-8">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Welcome back, {user.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground mt-2 text-lg">Manage your tutor requests and discover new learning opportunities.</p>
        </div>
      </div>

      <main className="container mx-auto px-4">
        <Tabs defaultValue="requests" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent mb-8">
            <TabsTrigger value="requests" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3 text-base">My Requests</TabsTrigger>
            <TabsTrigger value="saved" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3 text-base">Saved Tutors</TabsTrigger>
            <TabsTrigger value="recommendations" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3 text-base">Recommended For You</TabsTrigger>
          </TabsList>

          <TabsContent value="requests" className="space-y-6">
            {reqLoading ? (
              <div className="animate-pulse space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-32 bg-slate-200 rounded-xl"></div>)}
              </div>
            ) : requests && requests.length > 0 ? (
              <div className="grid gap-6">
                {requests.map(req => (
                  <Card key={req.id} className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        <div className="bg-slate-50 p-6 md:w-64 border-r flex flex-col justify-center items-center text-center">
                          <img src={req.tutorAvatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${req.tutorName}`} alt={req.tutorName} className="w-16 h-16 rounded-full mb-3 shadow-sm border-2 border-white" />
                          <h4 className="font-bold text-lg">{req.tutorName}</h4>
                          <span className="text-sm text-primary font-medium">{req.subject}</span>
                        </div>
                        <div className="p-6 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <Badge 
                                  className={
                                    req.status === 'accepted' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 
                                    req.status === 'pending' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                                    req.status === 'rejected' ? 'bg-rose-100 text-rose-800 border-rose-200' :
                                    'bg-slate-100 text-slate-800'
                                  } 
                                  variant="outline"
                                >
                                  {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                                </Badge>
                                <span className="text-sm text-muted-foreground ml-3">Requested on {format(new Date(req.createdAt), 'MMM d, yyyy')}</span>
                              </div>
                            </div>
                            <p className="text-slate-600 mb-4 line-clamp-2">"{req.message}"</p>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                              {req.scheduledDate && <div className="flex items-center"><Calendar className="w-4 h-4 mr-1" /> {format(new Date(req.scheduledDate), 'MMM d, yyyy')}</div>}
                              {req.teachingMode && <div className="flex items-center capitalize"><MapPin className="w-4 h-4 mr-1" /> {req.teachingMode}</div>}
                              {req.budget && <div className="flex items-center font-medium text-slate-700">Budget: ${req.budget}/hr</div>}
                            </div>
                          </div>
                          
                          {req.status === 'accepted' && (
                            <div className="mt-6 pt-4 border-t flex justify-end">
                              <Button variant="default">Message Tutor</Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed">
                <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">No requests yet</h3>
                <p className="text-muted-foreground mb-6">You haven't sent any requests to tutors. Start exploring!</p>
                <Button onClick={() => setLocation("/tutors")}>Find a Tutor</Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="saved">
            {savedTutors && savedTutors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedTutors.map(tutor => (
                  <TutorCard key={tutor.id} tutor={tutor} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed">
                <h3 className="text-xl font-bold mb-2">No saved tutors</h3>
                <p className="text-muted-foreground">Save tutors you like to easily find them later.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="recommendations">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations?.map(rec => (
                <TutorCard key={rec.tutor.id} tutor={rec.tutor} recommendationBadge={rec.badge} matchScore={rec.matchScore} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
