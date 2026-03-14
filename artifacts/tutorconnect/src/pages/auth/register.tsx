import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, User, GraduationCap } from "lucide-react";

export default function Register() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialRole = searchParams.get('role') === 'tutor' ? 'tutor' : 'parent';
  
  const { login: authLogin } = useAuth();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: initialRole as "parent" | "tutor",
    phone: "",
  });
  
  const registerMutation = useRegisterUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await registerMutation.mutateAsync({ data: formData });
      authLogin(res.token);
      toast({ title: "Account created!", description: "Welcome to TutorConnect!" });
      
      if (res.user.role === 'tutor') setLocation('/dashboard/tutor');
      else setLocation('/dashboard/parent');
      
    } catch (err: any) {
      toast({ title: "Registration failed", description: err.message || "Please check your inputs", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      
      {/* Left side - image */}
      <div className="hidden lg:block w-[45%] relative bg-primary">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Register background" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-multiply"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-secondary/80"></div>
        <div className="absolute inset-0 flex flex-col justify-center items-center text-white p-16 text-center">
          <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-sm mb-8 border border-white/30">
            <img src={`${import.meta.env.BASE_URL}images/logo-mark.png`} alt="Logo" className="w-16 h-16 brightness-0 invert" />
          </div>
          <h2 className="text-4xl font-display font-bold mb-4">Join Our Community</h2>
          <p className="text-white/80 text-lg max-w-md">Connect, learn, and grow with the best educational marketplace designed for your success.</p>
        </div>
      </div>

      {/* Right side - form */}
      <div className="w-full lg:w-[55%] flex flex-col p-8 lg:p-16 xl:p-24 bg-white overflow-y-auto z-10 shadow-[-20px_0_40px_-10px_rgba(0,0,0,0.05)]">
        <div className="w-full max-w-lg mx-auto">
          <Button variant="ghost" className="mb-6 -ml-4 text-muted-foreground" onClick={() => setLocation("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
          </Button>

          <div className="mb-10">
            <h1 className="text-4xl font-display font-bold text-foreground mb-3">Create an Account</h1>
            <p className="text-muted-foreground text-lg">Join as a parent looking for tutors, or a tutor offering services.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4 mb-8">
              <Label className="text-base">I want to sign up as a:</Label>
              <RadioGroup 
                value={formData.role} 
                onValueChange={(val: "parent"|"tutor") => setFormData({...formData, role: val})}
                className="grid grid-cols-2 gap-4"
              >
                <div>
                  <RadioGroupItem value="parent" id="parent" className="peer sr-only" />
                  <Label
                    htmlFor="parent"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-slate-50 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                  >
                    <User className="mb-3 h-8 w-8 text-slate-500 peer-data-[state=checked]:text-primary" />
                    <span className="font-semibold text-base">Parent / Student</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="tutor" id="tutor" className="peer sr-only" />
                  <Label
                    htmlFor="tutor"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-slate-50 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                  >
                    <GraduationCap className="mb-3 h-8 w-8 text-slate-500 peer-data-[state=checked]:text-primary" />
                    <span className="font-semibold text-base">Tutor</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input 
                  id="name" 
                  required 
                  className="h-12 bg-slate-50 border-slate-200"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  required 
                  className="h-12 bg-slate-50 border-slate-200"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number (Optional)</Label>
                <Input 
                  id="phone" 
                  type="tel" 
                  className="h-12 bg-slate-50 border-slate-200"
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password (Min 6 chars)</Label>
                <Input 
                  id="password" 
                  type="password" 
                  required 
                  minLength={6}
                  className="h-12 bg-slate-50 border-slate-200"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-base rounded-xl shadow-lg shadow-primary/20 mt-4" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <div className="mt-8 text-center text-muted-foreground">
            Already have an account? <Link href="/login" className="text-primary font-bold hover:underline">Log in</Link>
          </div>
        </div>
      </div>

    </div>
  );
}
