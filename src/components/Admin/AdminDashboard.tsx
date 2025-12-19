import { useState } from 'react';
import { useAuth } from '../Auth/AuthProvider';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';
import { Save, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

interface AdminDashboardProps {
    onClose: () => void;
}

export const AdminDashboard = ({ onClose }: AdminDashboardProps) => {
    const { clientId, setClientId } = useAuth();
    const [tempId, setTempId] = useState(clientId || '');

    const handleSave = () => {
        setClientId(tempId);
        toast.success("Global Client ID updated");
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white p-4 animate-in fade-in slide-in-from-bottom-10">
            <div className="w-full max-w-2xl space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <Button variant="outline" onClick={onClose}>
                        <LogOut className="w-4 h-4 mr-2" />
                        Exit Admin
                    </Button>
                </div>

                <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 shadow-sm">
                    <h2 className="text-xl font-bold text-gray-800 mb-6">Application Configuration</h2>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Global Google Client ID</label>
                            <p className="text-xs text-gray-500 mb-3">
                                This ID will be used for all users on this device.
                            </p>
                            <div className="flex gap-4">
                                <Input
                                    className="flex-1 font-mono text-sm"
                                    placeholder="Enter Google Client ID"
                                    value={tempId}
                                    onChange={(e) => setTempId(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800">
                            <strong>Note:</strong> Changes here update the default scanner configuration. Users will connect using this ID.
                        </div>

                        <div className="flex justify-end">
                            <Button size="lg" onClick={handleSave}>
                                <Save className="w-4 h-4 mr-2" />
                                Save Configuration
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
