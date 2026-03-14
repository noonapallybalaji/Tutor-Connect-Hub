import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLoginUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login: authLogin } = useAuth();
  const { toast } = useToast();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const loginMutation = useLoginUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await loginMutation.mutateAsync({ data: { email, password } });
      authLogin(res.token);
      toast({ title: "Welcome back!", description: `Logged in as ${res.user.name}` });
      
      // Redirect based on role
      if (res.user.role === 'admin') setLocation('/dashboard/admin');
      else if (res.user.role === 'tutor') setLocation('/dashboard/tutor');
      else setLocation('/dashboard/parent');
      
    } catch (err: any) {
      toast({ title: "Login failed", description: err.message || "Invalid credentials", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      {/* Left side - form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 lg:p-24 bg-white shadow-2xl z-10">
        <div className="w-full max-w-md">
          <Button variant="ghost" className="mb-8 -ml-4 text-muted-foreground" onClick={() => setLocation("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
          </Button>

          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-4xl font-display font-bold text-foreground mb-3">Welcome Back</h1>
            <p className="text-muted-foreground text-lg">Log in to continue your educational journey.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                required 
                className="h-12 text-base bg-slate-50 border-slate-200"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a href="#" className="text-sm font-medium text-primary hover:underline">Forgot password?</a>
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                className="h-12 text-base bg-slate-50 border-slate-200"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full h-12 text-base rounded-xl shadow-lg shadow-primary/20" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? "Logging in..." : "Log In"}
            </Button>
          </form>

          <div className="mt-8 text-center text-muted-foreground">
            Don't have an account? <Link href="/register" className="text-primary font-bold hover:underline">Sign up</Link>
          </div>
        </div>
      </div>

      {/* Right side - image */}
      <div className="hidden lg:block w-1/2 relative bg-slate-900">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Login background" 
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
        <div className="absolute bottom-16 left-16 right-16">
          <blockquote className="text-2xl font-display font-medium text-white italic leading-relaxed">
            "Education is the passport to the future, for tomorrow belongs to those who prepare for it today."
          </blockquote>
          <div className="mt-6 flex items-center gap-4">
             <div className="w-12 h-12 rounded-full bg-primary/20 backdrop-blur border border-white/20 flex items-center justify-center text-white font-bold">M</div>
             <div>
               <p className="text-white font-semibold">Malcolm X</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
