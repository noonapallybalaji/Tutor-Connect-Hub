import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Search, Filter, SlidersHorizontal, X } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { TutorCard } from "@/components/tutor-card";
import { useGetTutors } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function SearchTutors() {
  const [locationPath] = useLocation();
  
  // Parse initial query params
  const [searchParams, setSearchParams] = useState(new URLSearchParams(window.location.search));
  
  // Local filter states
  const [subject, setSubject] = useState(searchParams.get("subject") || "");
  const [location, setLocationQuery] = useState(searchParams.get("location") || "");
  const [teachingMode, setTeachingMode] = useState<string>(searchParams.get("teachingMode") || "both");
  const [minRating, setMinRating] = useState(Number(searchParams.get("minRating")) || 0);
  const [maxBudget, setMaxBudget] = useState([Number(searchParams.get("maxBudget")) || 150]);
  
  // Trigger API with debounced/applied params
  const [apiParams, setApiParams] = useState({
    subject: subject || undefined,
    location: location || undefined,
    teachingMode: teachingMode !== 'both' ? teachingMode : undefined,
    minRating: minRating > 0 ? minRating : undefined,
    maxBudget: maxBudget[0] < 150 ? maxBudget[0] : undefined,
    page: 1,
    limit: 12
  });

  const { data, isLoading } = useGetTutors(apiParams as any, { query: { keepPreviousData: true } });

  // Apply filters
  const applyFilters = () => {
    setApiParams({
      subject: subject || undefined,
      location: location || undefined,
      teachingMode: teachingMode !== 'both' ? teachingMode : undefined,
      minRating: minRating > 0 ? minRating : undefined,
      maxBudget: maxBudget[0] < 150 ? maxBudget[0] : undefined,
      page: 1,
      limit: 12
    });

    // Update URL quietly
    const newParams = new URLSearchParams();
    if (subject) newParams.set("subject", subject);
    if (location) newParams.set("location", location);
    if (teachingMode && teachingMode !== 'both') newParams.set("teachingMode", teachingMode);
    if (minRating > 0) newParams.set("minRating", minRating.toString());
    if (maxBudget[0] < 150) newParams.set("maxBudget", maxBudget[0].toString());
    window.history.replaceState(null, "", `?${newParams.toString()}`);
  };

  const clearFilters = () => {
    setSubject("");
    setLocationQuery("");
    setTeachingMode("both");
    setMinRating(0);
    setMaxBudget([150]);
    
    setApiParams({ page: 1, limit: 12 });
    window.history.replaceState(null, "", window.location.pathname);
  };

  const FiltersContent = () => (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-semibold">Subject</Label>
        <Input 
          placeholder="E.g. Mathematics, Physics..." 
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="bg-background"
        />
      </div>

      <div className="space-y-4">
        <Label className="text-base font-semibold">Location</Label>
        <Input 
          placeholder="City or zip code" 
          value={location}
          onChange={(e) => setLocationQuery(e.target.value)}
          className="bg-background"
        />
      </div>

      <div className="space-y-4">
        <Label className="text-base font-semibold">Teaching Mode</Label>
        <Select value={teachingMode} onValueChange={setTeachingMode}>
          <SelectTrigger className="bg-background">
            <SelectValue placeholder="Select mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="both">Any Mode</SelectItem>
            <SelectItem value="online">Online Only</SelectItem>
            <SelectItem value="home">Home Tutoring</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Label className="text-base font-semibold">Max Budget</Label>
          <span className="text-sm text-primary font-medium">${maxBudget[0]}/hr</span>
        </div>
        <Slider 
          value={maxBudget} 
          onValueChange={setMaxBudget} 
          max={150} 
          min={10} 
          step={5} 
          className="py-4"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>$10</span>
          <span>$150+</span>
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-semibold">Minimum Rating</Label>
        <div className="flex flex-wrap gap-2">
          {[0, 3, 4, 4.5].map((rating) => (
            <Badge 
              key={rating}
              variant={minRating === rating ? "default" : "outline"}
              className="cursor-pointer px-3 py-1 text-sm"
              onClick={() => setMinRating(rating)}
            >
              {rating === 0 ? "Any" : `${rating}+ Stars`}
            </Badge>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-border flex gap-3">
        <Button className="flex-1" onClick={applyFilters}>Apply Filters</Button>
        <Button variant="outline" className="px-3" onClick={clearFilters}><X className="w-4 h-4" /></Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      
      {/* Search Header */}
      <div className="bg-primary text-primary-foreground py-10 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-display font-bold mb-4">Find Your Perfect Tutor</h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto text-lg">Browse through our verified professionals and find the best match for your learning style.</p>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Mobile Filter Toggle */}
        <div className="lg:hidden flex items-center justify-between bg-white p-4 rounded-xl border shadow-sm">
          <div className="text-sm font-medium text-muted-foreground">
            {data?.total || 0} tutors found
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm"><SlidersHorizontal className="w-4 h-4 mr-2" /> Filters</Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-full sm:w-80 overflow-y-auto">
              <SheetHeader className="mb-6 text-left">
                <SheetTitle>Filter Tutors</SheetTitle>
                <SheetDescription>Refine your search results</SheetDescription>
              </SheetHeader>
              <FiltersContent />
            </SheetContent>
          </Sheet>
        </div>

        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block w-80 shrink-0">
          <div className="bg-white rounded-2xl border shadow-sm p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-6 text-foreground">
              <Filter className="w-5 h-5" />
              <h2 className="text-lg font-bold font-display">Filters</h2>
            </div>
            <FiltersContent />
          </div>
        </aside>

        {/* Results Grid */}
        <div className="flex-1">
          <div className="hidden lg:flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-foreground">Search Results</h3>
            <span className="text-muted-foreground">{data?.total || 0} tutors available</span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="h-[350px] rounded-2xl bg-white animate-pulse border shadow-sm"></div>
              ))}
            </div>
          ) : data?.tutors && data.tutors.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {data.tutors.map((tutor) => (
                  <TutorCard key={tutor.id} tutor={tutor} />
                ))}
              </div>
              
              {/* Pagination Mock */}
              {data.totalPages > 1 && (
                <div className="mt-12 flex justify-center gap-2">
                  <Button variant="outline" disabled={data.page === 1}>Previous</Button>
                  <Button variant="outline" disabled={data.page === data.totalPages}>Next</Button>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-2xl border shadow-sm p-12 text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-2 text-foreground">No tutors found</h3>
              <p className="text-muted-foreground max-w-md">We couldn't find any tutors matching your exact criteria. Try adjusting your filters or search terms.</p>
              <Button variant="outline" className="mt-6" onClick={clearFilters}>Clear all filters</Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
