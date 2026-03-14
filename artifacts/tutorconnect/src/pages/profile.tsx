import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { format } from "date-fns";
import { Star, MapPin, GraduationCap, Clock, MonitorPlay, CheckCircle2, Video, Heart, Share2, MessageSquare, Calendar } from "lucide-react";
import { useGetTutorById, useGetReviewsForTutor, useCreateRequest, useSaveTutor } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function TutorProfile() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const tutorId = parseInt(id || "0");

  const { data: tutor, isLoading, isError } = useGetTutorById(tutorId);
  const { data: reviews } = useGetReviewsForTutor({ tutorId });
  const saveMutation = useSaveTutor();
  const requestMutation = useCreateRequest();

  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestData, setRequestData] = useState({
    subject: "",
    classLevel: "",
    message: "",
    scheduledDate: "",
    teachingMode: "online",
  });

  const handleSave = async () => {
    if (!user) {
      toast({ title: "Please login to save tutors", variant: "destructive" });
      setLocation("/login");
      return;
    }
    try {
      await saveMutation.mutateAsync({ id: tutorId });
      toast({ title: "Tutor saved successfully!" });
    } catch (e) {
      toast({ title: "Failed to save tutor", variant: "destructive" });
    }
  };

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setLocation("/login");
      return;
    }
    try {
      await requestMutation.mutateAsync({
        data: {
          tutorId,
          ...requestData,
          teachingMode: requestData.teachingMode as any,
          budget: tutor?.hourlyRate
        }
      });
      setIsRequestModalOpen(false);
      toast({ title: "Request sent successfully!", description: "The tutor will review your request shortly." });
    } catch (e: any) {
      toast({ title: "Failed to send request", description: e.message, variant: "destructive" });
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div></div>;
  if (isError || !tutor) return <div className="min-h-screen flex items-center justify-center">Tutor not found</div>;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      
      {/* Cover Header */}
      <div className="h-48 md:h-64 bg-gradient-to-r from-primary/90 to-secondary/80 w-full relative">
        <div className="absolute inset-0 bg-black/10"></div>
      </div>

      <main className="flex-1 container mx-auto px-4 pb-20 -mt-24 relative z-10">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Content Column */}
          <div className="flex-1 space-y-6">
            
            {/* Profile Info Card */}
            <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
              <div className="flex flex-col md:flex-row gap-6 md:items-start">
                <Avatar className="w-32 h-32 md:w-40 md:h-40 border-4 border-white shadow-lg bg-white shrink-0">
                  <AvatarImage src={tutor.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${tutor.name}`} />
                  <AvatarFallback className="text-4xl bg-primary/10 text-primary">{tutor.name.charAt(0)}</AvatarFallback>
                </Avatar>

                <div className="flex-1 pt-2">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-3xl font-display font-bold text-foreground">{tutor.name}</h1>
                        {tutor.verificationStatus === "approved" && (
                          <CheckCircle2 className="w-6 h-6 text-emerald-500 fill-emerald-50" />
                        )}
                      </div>
                      <p className="text-lg text-muted-foreground">{tutor.qualification}</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" onClick={handleSave} className="rounded-full shadow-sm hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50">
                        <Heart className="w-5 h-5" />
                      </Button>
                      <Button variant="outline" size="icon" className="rounded-full shadow-sm">
                        <Share2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm mb-6">
                    <div className="flex items-center text-amber-500 font-semibold bg-amber-50 px-3 py-1 rounded-full border border-amber-100">
                      <Star className="w-4 h-4 mr-1 fill-current" />
                      {tutor.rating?.toFixed(1) || "New"} <span className="text-muted-foreground font-normal ml-1">({tutor.reviewCount || 0} reviews)</span>
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="w-4 h-4 mr-1.5" />
                      {tutor.location}
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <Clock className="w-4 h-4 mr-1.5" />
                      {tutor.experience} Years Experience
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {tutor.subjects?.map(sub => (
                      <Badge key={sub} variant="secondary" className="bg-primary/5 text-primary hover:bg-primary/10 border border-primary/10 text-sm py-1">
                        {sub}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* About & Bio */}
            <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
              <h2 className="text-2xl font-bold font-display mb-4">About Me</h2>
              <div className="prose prose-slate max-w-none text-muted-foreground">
                <p className="whitespace-pre-wrap leading-relaxed">{tutor.bio || "No biography provided yet."}</p>
              </div>
            </div>

            {/* Video Demo */}
            {tutor.demoVideoUrl && (
              <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Video className="w-6 h-6 text-primary" />
                  <h2 className="text-2xl font-bold font-display">Teaching Demo</h2>
                </div>
                <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-inner border">
                  {/* Simplistic mock video embed */}
                  <iframe 
                    width="100%" 
                    height="100%" 
                    src={tutor.demoVideoUrl.includes('youtube') ? tutor.demoVideoUrl.replace('watch?v=', 'embed/') : "https://www.youtube.com/embed/dQw4w9WgXcQ"} 
                    title="Demo Video" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen>
                  </iframe>
                </div>
              </div>
            )}

            {/* Reviews */}
            <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
              <h2 className="text-2xl font-bold font-display mb-6">Student Reviews</h2>
              
              {!reviews || reviews.length === 0 ? (
                <p className="text-muted-foreground italic bg-slate-50 p-6 rounded-xl border border-dashed text-center">No reviews yet for this tutor.</p>
              ) : (
                <div className="space-y-6">
                  {reviews.map(review => (
                    <div key={review.id} className="border-b border-border last:border-0 pb-6 last:pb-0">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10 border">
                            <AvatarImage src={review.parentAvatarUrl} />
                            <AvatarFallback>{review.parentName?.charAt(0) || "U"}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{review.parentName || "Anonymous Parent"}</p>
                            <p className="text-xs text-muted-foreground">{format(new Date(review.createdAt), 'MMM d, yyyy')}</p>
                          </div>
                        </div>
                        <div className="flex text-amber-400">
                          {Array.from({length: 5}).map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-slate-200'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-600 pl-13">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Sidebar - Action Card */}
          <div className="w-full lg:w-80 shrink-0">
            <div className="bg-white rounded-2xl shadow-lg shadow-primary/5 border border-primary/10 p-6 sticky top-24">
              <div className="text-center pb-6 border-b border-border">
                <span className="text-muted-foreground text-sm font-medium uppercase tracking-wider block mb-1">Hourly Rate</span>
                <div className="flex items-end justify-center justify-items-center">
                  <span className="text-4xl font-bold font-display text-foreground">${tutor.hourlyRate}</span>
                  <span className="text-muted-foreground ml-1 mb-1">/ hour</span>
                </div>
              </div>

              <div className="py-6 space-y-4 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="flex items-center"><MonitorPlay className="w-4 h-4 mr-2" /> Teaching Mode</span>
                  <span className="font-medium text-foreground capitalize">{tutor.teachingMode}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center"><MessageSquare className="w-4 h-4 mr-2" /> Response Rate</span>
                  <span className="font-medium text-foreground">{tutor.responseRate ? `${tutor.responseRate}%` : 'High'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center"><CheckCircle2 className="w-4 h-4 mr-2" /> Availability</span>
                  <span className={`font-medium ${tutor.isAvailable ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {tutor.isAvailable ? 'Available Now' : 'Currently Booked'}
                  </span>
                </div>
              </div>

              <Dialog open={isRequestModalOpen} onOpenChange={setIsRequestModalOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="w-full text-base h-14 rounded-xl shadow-md shadow-primary/20" disabled={!tutor.isAvailable}>
                    {tutor.isAvailable ? "Request a Class" : "Not Available"}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Send Request to {tutor.name}</DialogTitle>
                    <DialogDescription>
                      Fill out the details below. The tutor will review and respond.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <form onSubmit={handleSendRequest} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label>Subject</Label>
                      <Select value={requestData.subject} onValueChange={(v) => setRequestData({...requestData, subject: v})} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a subject" />
                        </SelectTrigger>
                        <SelectContent>
                          {tutor.subjects?.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Class Level</Label>
                        <Input 
                          placeholder="e.g. Grade 10, College" 
                          value={requestData.classLevel}
                          onChange={e => setRequestData({...requestData, classLevel: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Preferred Mode</Label>
                        <Select value={requestData.teachingMode} onValueChange={(v) => setRequestData({...requestData, teachingMode: v})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {tutor.teachingMode !== 'home' && <SelectItem value="online">Online</SelectItem>}
                            {tutor.teachingMode !== 'online' && <SelectItem value="home">Home/In-person</SelectItem>}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Proposed Start Date</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input 
                          type="date" 
                          className="pl-10" 
                          value={requestData.scheduledDate}
                          onChange={e => setRequestData({...requestData, scheduledDate: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Message to Tutor</Label>
                      <Textarea 
                        placeholder="Hi! I am looking for help with..." 
                        rows={4}
                        value={requestData.message}
                        onChange={e => setRequestData({...requestData, message: e.target.value})}
                      />
                    </div>

                    <Button type="submit" className="w-full mt-2" disabled={requestMutation.isPending}>
                      {requestMutation.isPending ? "Sending..." : "Send Request"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <p className="text-center text-xs text-muted-foreground mt-4">
                You won't be charged yet.
              </p>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
