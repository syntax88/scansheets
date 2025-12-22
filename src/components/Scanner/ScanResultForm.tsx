import React, { useState } from 'react';
import { User, Phone, MapPin, Package, ArrowRight, X } from 'lucide-react';
import { Button } from '../UI/Button';
import { cn } from '../../lib/utils';

interface ScanResultFormProps {
    scannedCode: string;
    onSubmit: (data: ScanFormData) => void;
    onCancel: () => void;
    isSubmitting: boolean;
}

export interface ScanFormData {
    senderName: string;
    senderPhone: string;
    senderAddress: string;
    receiverName: string;
    receiverPhone: string;
    receiverAddress: string;
    status: string;
}

const InputGroup = ({ icon: Icon, label, children }: { icon: any, label: string, children: React.ReactNode }) => (
    <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
            <Icon className="w-3.5 h-3.5" />
            {label}
        </label>
        {children}
    </div>
);

const SectionHeader = ({ title, className }: { title: string, className?: string }) => (
    <div className={cn("pb-2 border-b border-gray-100 mb-4", className)}>
        <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wide">{title}</h3>
    </div>
);

export const ScanResultForm: React.FC<ScanResultFormProps> = ({ scannedCode, onSubmit, onCancel, isSubmitting }) => {
    const [formData, setFormData] = useState<ScanFormData>({
        senderName: '',
        senderPhone: '',
        senderAddress: '',
        receiverName: '',
        receiverPhone: '',
        receiverAddress: '',
        status: 'Picked up'
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const inputClasses = "w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 transition-colors";

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-300">
            {/* Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <div>
                    <h2 className="font-bold text-lg text-gray-900">Scan Details</h2>
                    <p className="text-sm text-gray-500 font-mono">Code: {scannedCode}</p>
                </div>
                <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-600 transition-colors">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="p-6 space-y-6">
                {/* Sender Section */}
                <div>
                    <SectionHeader title="Sender Details" />
                    <div className="grid gap-4 md:grid-cols-2">
                        <InputGroup icon={User} label="Sender Name">
                            <input type="text" name="senderName" required className={inputClasses} placeholder="John Doe" value={formData.senderName} onChange={handleChange} />
                        </InputGroup>
                        <InputGroup icon={Phone} label="Sender Phone">
                            <input type="tel" name="senderPhone" required className={inputClasses} placeholder="+1 234 567 890" value={formData.senderPhone} onChange={handleChange} />
                        </InputGroup>
                        <div className="md:col-span-2">
                            <InputGroup icon={MapPin} label="Sender Address">
                                <input type="text" name="senderAddress" required className={inputClasses} placeholder="123 Main St, City" value={formData.senderAddress} onChange={handleChange} />
                            </InputGroup>
                        </div>
                    </div>
                </div>

                {/* Receiver Section */}
                <div>
                    <SectionHeader title="Receiver Details" className="mt-2" />
                    <div className="grid gap-4 md:grid-cols-2">
                        <InputGroup icon={User} label="Receiver Name">
                            <input type="text" name="receiverName" required className={inputClasses} placeholder="Jane Smith" value={formData.receiverName} onChange={handleChange} />
                        </InputGroup>
                        <InputGroup icon={Phone} label="Receiver Phone">
                            <input type="tel" name="receiverPhone" required className={inputClasses} placeholder="+9 876 543 210" value={formData.receiverPhone} onChange={handleChange} />
                        </InputGroup>
                        <div className="md:col-span-2">
                            <InputGroup icon={MapPin} label="Receiver Address">
                                <input type="text" name="receiverAddress" required className={inputClasses} placeholder="456 Oak Ave, Town" value={formData.receiverAddress} onChange={handleChange} />
                            </InputGroup>
                        </div>
                    </div>
                </div>

                {/* Status Section */}
                <div>
                    <SectionHeader title="Shipment Status" className="mt-2" />
                    <InputGroup icon={Package} label="Current Status">
                        <select name="status" required className={inputClasses} value={formData.status} onChange={handleChange}>
                            <option value="Picked up">Picked up</option>
                            <option value="In transit">In transit</option>
                            <option value="Out for delivery">Out for delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Returned">Returned</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </InputGroup>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={onCancel} disabled={isSubmitting}>
                    Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="min-w-[140px]">
                    {isSubmitting ? (
                        "Saving..."
                    ) : (
                        <>
                            Save Record <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
};
