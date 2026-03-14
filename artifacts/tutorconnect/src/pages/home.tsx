import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { Search, MapPin, BookOpen, Star, Video, CheckCircle2, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { TutorCard } from "@/components/tutor-card";
import { useGetRecommendations } from "@workspace/api-client-react";

const POPULAR_SUBJECTS = [
  { name: "Mathematics", icon: "📐", color: "bg-blue-100 text-blue-600" },
  { name: "Science", icon: "🔬", color: "bg-green-100 text-green-600" },
  { name: "English", icon: "📚", color: "bg-purple-100 text-purple-600" },
  { name: "Physics", icon: "⚡", color: "bg-amber-100 text-amber-600" },
  { name: "Programming", icon: "💻", color: "bg-rose-100 text-rose-600" },
  { name: "Chemistry", icon: "🧪", color: "bg-teal-100 text-teal-600" },
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchSubject, setSearchSubject] = useState("");
  const [searchLocation, setSearchLocation] = useState("");

  const { data: recommendations, isLoading } = useGetRecommendations({
    limit: 6
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchSubject) params.append("subject", searchSubject);
    if (searchLocation) params.append("location", searchLocation);
    setLocation(`/tutors?${params.toString()}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 lg:pt-36 lg:pb-40 overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <img 
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
              alt="Hero Background" 
              className="w-full h-full object-cover opacity-80"
              /* landing page hero scenic soft educational background */
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background"></div>
          </div>
          
          <div className="container mx-auto px-4 relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl mx-auto"
            >
              <Badge className="mb-6 bg-primary/10 text-primary hover:bg-primary/20 border-none px-4 py-1.5 rounded-full text-sm font-medium">
                #1 Tutoring Platform in 2025
              </Badge>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold font-display tracking-tight mb-6 text-foreground leading-tight">
                Find the <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Best Tutor</span> <br className="hidden md:block"/>for Your Child
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                Discover verified tutors near you and book the right educator based on subject, experience, and parent reviews.
              </p>

              {/* Search Bar */}
              <div className="bg-card p-2 md:p-3 rounded-2xl shadow-xl shadow-primary/5 border border-border max-w-3xl mx-auto glass">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-2">
                  <div className="flex-1 relative flex items-center">
                    <Search className="absolute left-4 w-5 h-5 text-muted-foreground" />
                    <Input 
                      placeholder="What subject?" 
                      className="pl-11 h-14 bg-transparent border-none shadow-none text-base focus-visible:ring-0 focus-visible:ring-offset-0"
                      value={searchSubject}
                      onChange={(e) => setSearchSubject(e.target.value)}
                    />
                  </div>
                  <div className="hidden md:block w-px h-8 bg-border my-auto"></div>
                  <div className="flex-1 relative flex items-center">
                    <MapPin className="absolute left-4 w-5 h-5 text-muted-foreground" />
                    <Input 
                      placeholder="Location or 'Online'" 
                      className="pl-11 h-14 bg-transparent border-none shadow-none text-base focus-visible:ring-0 focus-visible:ring-offset-0"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                    />
                  </div>
                  <Button type="submit" size="lg" className="h-14 px-8 rounded-xl text-base font-semibold shadow-lg shadow-primary/25">
                    Search Tutors
                  </Button>
                </form>
              </div>

              {/* Popular tags */}
              <div className="mt-8 flex flex-wrap justify-center gap-2 items-center text-sm">
                <span className="text-muted-foreground font-medium mr-2">Popular:</span>
                {["Math Tutor", "Science Tutor", "English Tutor", "Online Programming"].map(tag => (
                  <button 
                    key={tag}
                    onClick={() => setLocation(`/tutors?subject=${tag.split(' ')[0]}`)}
                    className="px-4 py-1.5 rounded-full bg-white/60 border border-border/50 text-foreground hover:bg-primary/10 hover:text-primary transition-colors backdrop-blur-sm"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Recommended Tutors Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12">
              <div>
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Recommended Tutors</h2>
                <p className="text-muted-foreground text-lg max-w-2xl">
                  Top-rated educators matched to your area and preferences.
                </p>
              </div>
              <Button variant="outline" className="mt-4 md:mt-0 rounded-full" onClick={() => setLocation("/tutors")}>
                View All Tutors <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="h-[350px] rounded-2xl bg-muted animate-pulse"></div>
                ))}
              </div>
            ) : recommendations && recommendations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {recommendations.map((rec, i) => (
                  <motion.div
                    key={rec.tutor.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <TutorCard tutor={rec.tutor} recommendationBadge={rec.badge} matchScore={rec.matchScore} />
                  </motion.div>
                ))}
              </div>
            ) : (
              // Mock fallback if API returns empty
              <div className="text-center py-12 bg-muted/30 rounded-2xl border border-dashed">
                <p className="text-muted-foreground">No recommendations available yet. Start searching to see suggestions!</p>
              </div>
            )}
          </div>
        </section>

        {/* Popular Subjects */}
        <section className="py-20 bg-slate-50 border-y border-border/50">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-12">Explore by Subject</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {POPULAR_SUBJECTS.map((subject, i) => (
                <motion.div
                  key={subject.name}
                  whileHover={{ y: -5 }}
                  className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 hover:shadow-lg transition-all cursor-pointer flex flex-col items-center justify-center gap-4 group"
                  onClick={() => setLocation(`/tutors?subject=${subject.name}`)}
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${subject.color} group-hover:scale-110 transition-transform`}>
                    {subject.icon}
                  </div>
                  <span className="font-semibold text-foreground group-hover:text-primary transition-colors">{subject.name}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section id="how-it-works" className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">How TutorConnect Works</h2>
              <p className="text-lg text-muted-foreground">Finding the perfect match for your educational needs is easier than ever. Just follow these three simple steps.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
              {/* Connector line */}
              <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-primary/10 via-primary/40 to-primary/10 -z-10"></div>

              {[
                { icon: Search, title: "1. Search Tutors", desc: "Filter by subject, location, budget, and read reviews from other parents." },
                { icon: Video, title: "2. Watch Demo Videos", desc: "Watch short intro videos to understand their teaching style and personality." },
                { icon: BookOpen, title: "3. Book a Class", desc: "Send a request, chat securely, and schedule your first session easily." },
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center text-center relative">
                  <div className="w-24 h-24 rounded-full bg-background border-8 border-primary/10 flex items-center justify-center mb-6 text-primary shadow-xl">
                    <step.icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold font-display mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-24 bg-primary text-primary-foreground overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-full opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-4xl md:text-5xl font-display font-bold mb-6 leading-tight">Why Parents Trust TutorConnect</h2>
                <p className="text-primary-foreground/80 text-lg mb-8 leading-relaxed">
                  We maintain the highest standards to ensure your child gets the quality education they deserve in a safe environment.
                </p>
                
                <div className="space-y-6">
                  {[
                    { icon: ShieldCheck, title: "Verified Tutors", desc: "Every tutor undergoes identity and credential verification before joining." },
                    { icon: Video, title: "Demo Teaching Videos", desc: "Don't guess. See exactly how they teach before sending a request." },
                    { icon: Star, title: "Transparent Reviews", desc: "Read authentic feedback from other parents who have hired the tutor." },
                    { icon: CheckCircle2, title: "Safe Platform", desc: "Secure messaging and safe payment handling. Your privacy is our priority." },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                        <item.icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="text-xl font-semibold mb-1">{item.title}</h4>
                        <p className="text-primary-foreground/70">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="relative">
                {/* placeholder image */}
                {/* landing page hero scenic happy student with tutor */}
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white/10 relative">
                   <img 
                    src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80" 
                    alt="Student and tutor" 
                    className="w-full h-auto object-cover"
                  />
                  <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md text-foreground p-6 rounded-2xl shadow-lg">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex -space-x-2">
                        {[1,2,3].map(i => (
                          <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-muted overflow-hidden">
                             <img src={`https://api.dicebear.com/7.x/faces/svg?seed=${i}`} alt="Avatar" />
                          </div>
                        ))}
                      </div>
                      <div>
                        <div className="flex text-amber-400">
                          <Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" />
                        </div>
                        <span className="text-sm font-medium">Over 5,000 happy parents</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 bg-background text-center">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="w-20 h-20 bg-secondary/10 text-secondary rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-12 shadow-inner">
              <Users className="w-10 h-10 -rotate-12" />
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Are you a great teacher?</h2>
            <p className="text-xl text-muted-foreground mb-10">
              Join thousands of tutors earning money on their own schedule while making a real difference in students' lives.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="h-14 px-8 text-lg rounded-xl" onClick={() => setLocation("/register?role=tutor")}>
                Become a Tutor Today
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-xl" onClick={() => setLocation("/about")}>
                Learn More
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

// Helper icon component
function ChevronRight(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m9 18 6-6-6-6"/></svg>;
}
