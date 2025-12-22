import { useState } from 'react';
import { AuthProvider, useAuth } from './components/Auth/AuthProvider';
import { SheetsProvider } from './components/Sheets/SheetsProvider';
import { SheetSelector } from './components/Sheets/SheetSelector';
import { ScanManager } from './components/Scanner/ScanManager';
import { Toaster, toast } from 'react-hot-toast';
import { LogOut, QrCode, ArrowRight, Zap, Shield, Smartphone, HelpCircle, Lock, ChevronDown } from 'lucide-react';
import { Button } from './components/UI/Button';
import { AdminLogin } from './components/Admin/AdminLogin';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { cn } from './lib/utils';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();

    return (
        <nav className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-black text-white p-2 rounded-lg shadow-lg shadow-black/20">
                        <QrCode className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">ScanSheets</span>
                </div>

                <div className="flex items-center gap-4">
                    {isAuthenticated && user && (
                        <DropdownUser user={user} logout={logout} />
                    )}
                </div>
            </div>
        </nav>
    );
}

const DropdownUser = ({ user, logout }: { user: any, logout: () => void }) => {
    return (
        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
            <span className="hidden sm:block text-sm font-medium text-gray-700">{user.name}</span>
            <button
                onClick={logout}
                className="text-gray-500 hover:text-red-500 transition-colors p-2 hover:bg-gray-50 rounded-full"
                title="Log out"
            >
                <LogOut className="w-5 h-5" />
            </button>
            {user.picture && <img src={user.picture} alt="Avatar" className="w-8 h-8 rounded-full border border-gray-200 shadow-sm" />}
        </div>
    );
}

const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border border-gray-200 rounded-xl bg-white overflow-hidden transition-all duration-200 hover:shadow-md">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-6 text-left"
            >
                <span className="font-semibold text-gray-900">{question}</span>
                <ChevronDown className={cn("w-5 h-5 text-gray-400 transition-transform duration-200", isOpen && "rotate-180")} />
            </button>
            {isOpen && (
                <div className="px-6 pb-6 text-gray-600 leading-relaxed border-t border-gray-50 pt-4 bg-gray-50/50">
                    {answer}
                </div>
            )}
        </div>
    );
};

const LandingHero = ({ onGetStarted, onAdminLogin }: { onGetStarted: () => void, onAdminLogin: () => void }) => {
    return (
        <div className="relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 transform -translate-x-1/2 left-1/2 w-full h-full max-w-7xl pointer-events-none z-0">
                <div className="absolute top-20 left-20 w-[30rem] h-[30rem] bg-blue-500/10 rounded-full blur-3xl mix-blend-multiply animate-blob" />
                <div className="absolute top-40 right-20 w-[25rem] h-[25rem] bg-purple-500/10 rounded-full blur-3xl mix-blend-multiply animate-blob animation-delay-2000" />
            </div>

            {/* Hero Section */}
            <div className="relative z-10 pt-32 pb-20 lg:pt-48 lg:pb-32 max-w-4xl mx-auto px-6 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-900/5 border border-gray-900/10 text-xs font-semibold text-gray-900 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                    </span>
                    Professional Edition
                </div>

                <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-gray-900 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                    Scan directly to <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Google Sheets</span>
                </h1>

                <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                    The ultimate barcode to spreadsheet bridge. Enterprise-grade scanning for inventory, attendance, and asset tracking.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
                    <Button size="lg" onClick={onGetStarted} className="w-full sm:w-auto min-w-[200px] shadow-blue-500/25 shadow-xl hover:shadow-blue-500/35 hover:-translate-y-1 transition-all">
                        Connect Account
                        <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                </div>
            </div>

            {/* Features Grid */}
            <div className="relative z-10 bg-white/50 backdrop-blur-sm border-t border-gray-100">
                <div className="max-w-7xl mx-auto px-6 py-24">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Why choosing ScanSheets?</h2>
                        <p className="text-gray-500 max-w-lg mx-auto">Streamlined workflow designed for speed and reliability across all your devices.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: Smartphone, title: 'Multi-Device Support', desc: 'Seamlessly switch between desktop webcams, laptop cameras, and mobile phones.' },
                            { icon: Zap, title: 'Real-Time Sync', desc: 'Scanned data appears instantly in your selected Google Sheet cell.' },
                            { icon: Shield, title: 'Enterprise Security', desc: 'We never store your data. Direct integration with Google OAuth 2.0.' }
                        ].map((feature, i) => (
                            <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl shadow-gray-200/40 hover:shadow-2xl hover:shadow-gray-200/50 transition-all duration-300 hover:-translate-y-1 group">
                                <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mb-6 text-gray-900 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                                    <feature.icon className="w-7 h-7" />
                                </div>
                                <h3 className="font-bold text-xl text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* FAQs */}
            <div className="bg-gray-50 py-24">
                <div className="max-w-3xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-white rounded-full shadow-sm mb-4 text-purple-600">
                            <HelpCircle className="w-6 h-6" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
                    </div>

                    <div className="space-y-4">
                        <FAQItem
                            question="Is my data secure?"
                            answer="Yes. The application runs entirely in your browser. We do not store your scanning data or your Google credentials. The connection is direct between your device and Google."
                        />
                        <FAQItem
                            question="Does it work on iPhone/Android?"
                            answer="Absolutely. ScanSheets uses modern web technologies to access your phone's rear camera directly from the browser. No app installation required."
                        />
                        <FAQItem
                            question="How do I set up the Google connection?"
                            answer="Your administrator will provide the configuration. Once configured, you simply sign in with your Google Account to grant access to your sheets."
                        />
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-2">
                        <div className="bg-white/10 p-2 rounded-lg">
                            <QrCode className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-white tracking-tight">ScanSheets</span>
                    </div>

                    <div className="text-sm">
                        &copy; {new Date().getFullYear()} ScanSheets Enterprise. All rights reserved.
                    </div>

                    <button
                        onClick={onAdminLogin}
                        className="text-xs hover:text-white transition-colors flex items-center gap-2 opacity-50 hover:opacity-100"
                    >
                        <Lock className="w-3 h-3" />
                        Admin Access
                    </button>
                </div>
            </footer>
        </div>
    );
};

const Dashboard = () => {
    return (
        <main className="max-w-4xl mx-auto px-6 py-12 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="grid md:grid-cols-[300px_1fr] gap-8">
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 sticky top-24">
                        <h2 className="font-bold text-lg mb-4 text-gray-800 flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                            Configuration
                        </h2>
                        <SheetSelector />
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                        <h2 className="font-bold text-lg mb-4 text-gray-800 flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full" />
                            Scanner Active
                        </h2>
                        <ScanManager />
                    </div>

                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-700">
                        <strong>Tip:</strong> Ensure your Google Sheet has a header row. New scans are appended to the first empty row.
                    </div>
                </div>
            </div>
        </main>
    );
};

const AppContent = () => {
    const { isAuthenticated, isConfigured, login } = useAuth();
    const [view, setView] = useState<'landing' | 'admin_login' | 'admin_dashboard'>('landing');

    const handleGetStarted = () => {
        if (!isConfigured) {
            toast.error("Application not configured. Please contact administrator.");
            return;
        }
        login();
    };

    if (view === 'admin_login') {
        return (
            <AdminLogin
                onLogin={() => setView('admin_dashboard')}
                onCancel={() => setView('landing')}
            />
        );
    }

    if (view === 'admin_dashboard') {
        return (
            <AdminDashboard onClose={() => setView('landing')} />
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900">
            <Navbar />

            {isAuthenticated ? (
                <div className="pt-16">
                    <Dashboard />
                </div>
            ) : (
                <LandingHero
                    onGetStarted={handleGetStarted}
                    onAdminLogin={() => setView('admin_login')}
                />
            )}
        </div>
    );
}

import { ErrorBoundary } from './components/UI/ErrorBoundary';

function App() {
    return (
        <ErrorBoundary>
            <AuthProvider>
                <SheetsProvider>
                    <Toaster position="bottom-center" toastOptions={{
                        className: 'bg-white text-gray-900 shadow-xl border border-gray-100 font-medium',
                        duration: 3000,
                        style: { borderRadius: '12px' }
                    }} />
                    <AppContent />
                </SheetsProvider>
            </AuthProvider>
        </ErrorBoundary>
    );
}

export default App;
