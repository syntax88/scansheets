import { useState } from 'react';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';

interface AdminLoginProps {
    onLogin: () => void;
    onCancel: () => void;
}

export const AdminLogin = ({ onLogin, onCancel }: AdminLoginProps) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (username === 'admin' && password === '987654321') {
            toast.success("Admin access granted");
            onLogin();
        } else {
            toast.error("Invalid credentials");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95">
                <div className="p-6 text-center border-b border-gray-100">
                    <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Lock className="w-6 h-6 text-gray-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Admin Access</h2>
                    <p className="text-sm text-gray-500 mt-1">Enter credentials to configure app</p>
                </div>

                <form onSubmit={handleLogin} className="p-6 space-y-4">
                    <Input
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        autoFocus
                    />
                    <Input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                    />

                    <div className="flex gap-3 pt-2">
                        <Button type="button" variant="ghost" className="flex-1" onClick={onCancel}>
                            Cancel
                        </Button>
                        <Button type="submit" className="flex-1">
                            Login
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
