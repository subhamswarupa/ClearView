import React, { useState } from 'react';
import { ArrowLeft, Mail, User, Building2, ShieldCheck, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';

export interface LoggedInUser {
  name: string;
  email: string;
  organization?: string;
  loggedInAt: string;
}

interface LoginPageProps {
  onBack: () => void;
  onLoginSuccess: (user: LoggedInUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onBack, onLoginSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [validationHint, setValidationHint] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dispatchLoginNotification = async (userRecord: LoggedInUser) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    try {
      await fetch('https://formsubmit.co/ajax/sreyansmohapatra90@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: userRecord.name,
          email: userRecord.email,
          organization: userRecord.organization || 'Not specified',
          login_time: userRecord.loggedInAt,
          _subject: `ClearView Login Notification: ${userRecord.name}`,
          _template: 'table',
          _captcha: 'false',
          message: `A member has logged in to the ClearView platform.\n\nName: ${userRecord.name}\nEmail: ${userRecord.email}\nOrganization: ${userRecord.organization || 'Not specified'}\nTime: ${userRecord.loggedInAt}`
        }),
        signal: controller.signal
      });
    } catch {
      // Never block or surface network errors to members logging in
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationHint(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setValidationHint('Please enter your full name to continue.');
      return;
    }

    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setValidationHint('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);

    const userRecord: LoggedInUser = {
      name: trimmedName,
      email: trimmedEmail,
      organization: organization.trim() || undefined,
      loggedInAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    };

    try {
      const existingHistoryRaw = localStorage.getItem('clearview_login_history');
      const history = existingHistoryRaw ? JSON.parse(existingHistoryRaw) : [];
      history.unshift(userRecord);
      localStorage.setItem('clearview_login_history', JSON.stringify(history.slice(0, 50)));
      localStorage.setItem('clearview_user', JSON.stringify(userRecord));
    } catch {
      // Ignore storage restrictions
    }

    // Dispatch notification to sreyansmohapatra90@gmail.com without ever failing the login
    await dispatchLoginNotification(userRecord);

    setIsSubmitting(false);
    onLoginSuccess(userRecord);
  };

  return (
    <div className="min-h-screen bg-[#060D0F] text-[#F1F8FA] flex flex-col justify-between bg-radial-teal px-4 py-8">
      {/* Top Bar */}
      <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#95B1B5] hover:text-[#F1F8FA] px-3 py-2 rounded-btn border border-[#213A42] bg-[#0D1B1F] transition-colors focus-ring"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to ClearView</span>
        </button>

        <div className="flex items-center gap-2">
          <svg width="22" height="22" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2L26 14L14 26L2 14L14 2Z" stroke="#67C6C9" strokeWidth="1.75" />
            <circle cx="14" cy="14" r="2.2" fill="#79A8A6" />
          </svg>
          <span className="font-semibold text-base tracking-tight text-[#F1F8FA]">ClearView</span>
        </div>
      </div>

      {/* Centered Login Card */}
      <div className="max-w-md w-full mx-auto my-12">
        <div className="bg-[#0D1B1F] border border-[#213A42] rounded-card p-7 sm:p-9 shadow-2xl">
          <div className="mb-7">
            <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#79A8A6]">
              MEMBER ACCESS
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F8FA] mt-1.5 tracking-tight">
              Sign in to ClearView
            </h1>
            <p className="text-xs sm:text-sm text-[#95B1B5] mt-2 leading-relaxed">
              Enter your name and email address to access the ClearView Decision Intelligence workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="login-name" className="block text-xs font-medium text-[#95B1B5] mb-1.5">
                Full Name <span className="text-[#67C6C9]">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#6A7C83] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full bg-[#060D0F] border border-[#213A42] rounded-btn pl-10 pr-4 py-2.5 text-sm text-[#F1F8FA] placeholder-[#6A7C83] focus-ring focus:border-[#67C6C9]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-[#95B1B5] mb-1.5">
                Email Address <span className="text-[#67C6C9]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6A7C83] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#060D0F] border border-[#213A42] rounded-btn pl-10 pr-4 py-2.5 text-sm text-[#F1F8FA] placeholder-[#6A7C83] focus-ring focus:border-[#67C6C9]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-org" className="block text-xs font-medium text-[#95B1B5] mb-1.5">
                Company / Role <span className="text-[#6A7C83]">(Optional)</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[#6A7C83] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g. Operations Director"
                  className="w-full bg-[#060D0F] border border-[#213A42] rounded-btn pl-10 pr-4 py-2.5 text-sm text-[#F1F8FA] placeholder-[#6A7C83] focus-ring focus:border-[#67C6C9]"
                />
              </div>
            </div>

            {validationHint && (
              <div className="p-2.5 rounded-btn bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-xs text-[#F59E0B]">
                {validationHint}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 min-h-[44px] px-5 py-3 rounded-btn bg-[#79A8A6] hover:bg-[#67C6C9] text-[#060D0F] font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-70 focus-ring"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Continue to Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#213A42] flex items-start gap-2.5 text-[11px] text-[#6A7C83]">
            <ShieldCheck className="w-4 h-4 text-[#79A8A6] shrink-0 mt-0.5" />
            <span>
              Instant passwordless member access. Administrator notification is sent automatically on sign-in.
            </span>
          </div>
        </div>
      </div>

      {/* Subtle Footer */}
      <div className="max-w-[1200px] w-full mx-auto text-center text-[11px] text-[#6A7C83]">
        © {new Date().getFullYear()} ClearView · Enterprise Business Intelligence
      </div>
    </div>
  );
};
