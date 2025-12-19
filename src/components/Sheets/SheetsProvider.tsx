import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface Spreadsheet {
    id: string;
    name: string;
}

interface SheetsContextType {
    selectedSpreadsheet: Spreadsheet | null;
    selectedSheetName: string | null;
    setSelectedSpreadsheet: (s: Spreadsheet | null) => void;
    setSelectedSheetName: (name: string | null) => void;
}

const SheetsContext = createContext<SheetsContextType | undefined>(undefined);

export const SheetsProvider = ({ children }: { children: ReactNode }) => {
    const [selectedSpreadsheet, setSelectedSpreadsheet] = useState<Spreadsheet | null>(() => {
        const saved = localStorage.getItem('selected_spreadsheet');
        return saved ? JSON.parse(saved) : null;
    });

    const [selectedSheetName, setSelectedSheetName] = useState<string | null>(() => {
        return localStorage.getItem('selected_sheet_name');
    });

    useEffect(() => {
        if (selectedSpreadsheet) {
            localStorage.setItem('selected_spreadsheet', JSON.stringify(selectedSpreadsheet));
        } else {
            localStorage.removeItem('selected_spreadsheet');
        }
    }, [selectedSpreadsheet]);

    useEffect(() => {
        if (selectedSheetName) {
            localStorage.setItem('selected_sheet_name', selectedSheetName);
        } else {
            localStorage.removeItem('selected_sheet_name');
        }
    }, [selectedSheetName]);

    return (
        <SheetsContext.Provider value={{
            selectedSpreadsheet,
            selectedSheetName,
            setSelectedSpreadsheet,
            setSelectedSheetName
        }}>
            {children}
        </SheetsContext.Provider>
    );
};

export const useSheets = () => {
    const context = useContext(SheetsContext);
    if (!context) throw new Error('useSheets must be used within a SheetsProvider');
    return context;
};
