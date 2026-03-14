import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-200 py-16 border-t border-slate-900">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="bg-primary p-2 rounded-xl">
                 <img 
                  src={`${import.meta.env.BASE_URL}images/logo-mark.png`} 
                  alt="Logo" 
                  className="w-5 h-5 object-contain brightness-0 invert"
                />
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-white">
                Tutor<span className="text-primary">Connect</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
              Connecting parents with verified, expert tutors to help students achieve their full potential through personalized learning.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Linkedin className="h-5 w-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-white">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="text-slate-400 hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/tutors" className="text-slate-400 hover:text-primary transition-colors">Find Tutors</Link></li>
              <li><Link href="/#how-it-works" className="text-slate-400 hover:text-primary transition-colors">How It Works</Link></li>
              <li><Link href="/register?role=tutor" className="text-slate-400 hover:text-primary transition-colors">Become a Tutor</Link></li>
              <li><Link href="/about" className="text-slate-400 hover:text-primary transition-colors">About Us</Link></li>
            </ul>
          </div>

          {/* Subjects */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-white">Popular Subjects</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/tutors?subject=Mathematics" className="text-slate-400 hover:text-primary transition-colors">Mathematics</Link></li>
              <li><Link href="/tutors?subject=Science" className="text-slate-400 hover:text-primary transition-colors">Science & Physics</Link></li>
              <li><Link href="/tutors?subject=English" className="text-slate-400 hover:text-primary transition-colors">English Literature</Link></li>
              <li><Link href="/tutors?subject=Programming" className="text-slate-400 hover:text-primary transition-colors">Programming</Link></li>
              <li><Link href="/tutors?subject=Languages" className="text-slate-400 hover:text-primary transition-colors">Foreign Languages</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-white">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3 text-slate-400">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <span>123 Education Lane, Tech District, San Francisco, CA 94105</span>
              </li>
              <li className="flex items-center gap-3 text-slate-400">
                <Phone className="h-5 w-5 text-primary shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-3 text-slate-400">
                <Mail className="h-5 w-5 text-primary shrink-0" />
                <span>support@tutorconnect.app</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} TutorConnect. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
