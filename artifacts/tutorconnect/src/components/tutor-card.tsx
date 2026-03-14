import { Link } from "wouter";
import { Star, MapPin, GraduationCap, Clock, MonitorPlay, Home as HomeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { TutorProfile, RecommendedTutorBadge } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface TutorCardProps {
  tutor: TutorProfile;
  recommendationBadge?: RecommendedTutorBadge;
  matchScore?: number;
}

const badgeConfig: Record<string, { label: string, color: string }> = {
  best_match: { label: "Best Match", color: "bg-amber-100 text-amber-800 border-amber-200" },
  nearby: { label: "Nearby", color: "bg-blue-100 text-blue-800 border-blue-200" },
  top_rated: { label: "Top Rated", color: "bg-purple-100 text-purple-800 border-purple-200" },
  highly_experienced: { label: "Expert", color: "bg-green-100 text-green-800 border-green-200" },
  quick_responder: { label: "Quick Reply", color: "bg-rose-100 text-rose-800 border-rose-200" },
};

export function TutorCard({ tutor, recommendationBadge, matchScore }: TutorCardProps) {
  return (
    <div className="group bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 overflow-hidden flex flex-col h-full relative">
      
      {/* Recommendation Badge overlay */}
      {recommendationBadge && badgeConfig[recommendationBadge] && (
        <div className="absolute top-4 right-4 z-10">
          <Badge className={cn("font-medium px-2.5 py-1 border shadow-sm", badgeConfig[recommendationBadge].color)} variant="outline">
            {badgeConfig[recommendationBadge].label}
            {matchScore && <span className="ml-1 opacity-70">({matchScore}%)</span>}
          </Badge>
        </div>
      )}

      {/* Verification Badge */}
      {tutor.verificationStatus === "approved" && !recommendationBadge && (
        <div className="absolute top-4 right-4 z-10">
          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-medium" variant="outline">
            Verified
          </Badge>
        </div>
      )}

      <div className="p-6 flex-grow flex flex-col">
        <div className="flex items-start gap-4 mb-4">
          <Avatar className="w-16 h-16 border-2 border-white shadow-md">
            <AvatarImage src={tutor.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${tutor.name}`} alt={tutor.name} />
            <AvatarFallback className="bg-primary/10 text-primary font-bold text-xl">{tutor.name?.charAt(0)}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-lg text-foreground truncate group-hover:text-primary transition-colors">
              {tutor.name}
            </h3>
            <div className="flex items-center text-sm text-muted-foreground mt-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400 mr-1" />
              <span className="font-semibold text-foreground mr-1">{tutor.rating?.toFixed(1) || "New"}</span>
              <span>({tutor.reviewCount || 0} reviews)</span>
            </div>
          </div>
        </div>

        <div className="space-y-3 flex-grow">
          {/* Subjects */}
          <div className="flex flex-wrap gap-1.5">
            {tutor.subjects?.slice(0, 3).map(subject => (
              <Badge key={subject} variant="secondary" className="bg-secondary/10 text-secondary-foreground hover:bg-secondary/20 rounded-md font-medium text-xs">
                {subject}
              </Badge>
            ))}
            {(tutor.subjects?.length || 0) > 3 && (
              <Badge variant="outline" className="rounded-md text-xs">+{tutor.subjects!.length - 3}</Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-muted-foreground pt-2">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-primary/70 shrink-0" />
              <span className="truncate">{tutor.qualification}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary/70 shrink-0" />
              <span className="truncate">{tutor.experience} Yrs Exp.</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary/70 shrink-0" />
              <span className="truncate">{tutor.location}</span>
            </div>
            <div className="flex items-center gap-2">
              {tutor.teachingMode === 'online' ? <MonitorPlay className="w-4 h-4 text-primary/70 shrink-0" /> : <HomeIcon className="w-4 h-4 text-primary/70 shrink-0" />}
              <span className="capitalize truncate">{tutor.teachingMode}</span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 mt-3 italic">
            "{tutor.bio || "Passionate educator dedicated to student success."}"
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Hourly Rate</span>
            <span className="font-bold text-lg text-foreground">${tutor.hourlyRate}<span className="text-sm font-normal text-muted-foreground">/hr</span></span>
          </div>
          <Link href={`/tutors/${tutor.id}`}>
            <Button className="rounded-xl shadow-md shadow-primary/20 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
              View Profile
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
