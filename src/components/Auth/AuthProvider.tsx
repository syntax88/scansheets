import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';
import type { TokenResponse } from '@react-oauth/google';

interface User {
    access_token: string;
    name?: string;
    email?: string;
    picture?: string;
}

interface AuthContextType {
    user: User | null;
    login: () => void;
    logout: () => void;
    isAuthenticated: boolean;
    clientId: string;
    isConfigured: boolean;
    setClientId: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AuthProviderContent = ({ children, clientId }: { children: ReactNode, clientId: string }) => {
    const [user, setUser] = useState<User | null>(null);

    // Check local storage on load
    useEffect(() => {
        const storedToken = localStorage.getItem('google_access_token');
        const storedUser = localStorage.getItem('google_user_info');
        if (storedToken && storedUser) {
            setUser({ access_token: storedToken, ...JSON.parse(storedUser) });
        }
    }, []);

    const login = useGoogleLogin({
        onSuccess: async (tokenResponse: TokenResponse) => {
            try {
                const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const userInfo = await userInfoResponse.json();

                const userData = {
                    access_token: tokenResponse.access_token,
                    name: userInfo.name,
                    email: userInfo.email,
                    picture: userInfo.picture
                };

                setUser(userData);
                localStorage.setItem('google_access_token', tokenResponse.access_token);
                localStorage.setItem('google_user_info', JSON.stringify({ name: userInfo.name, email: userInfo.email, picture: userInfo.picture }));
            } catch (error) {
                console.error("Failed to fetch user info", error);
            }
        },
        onError: (error: any) => console.log('Login Failed:', error),
        scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.readonly',
        // @ts-ignore - Types might not include prompt for implicit flow but it works for OAuth url
        prompt: 'consent',
    });

    const logout = () => {
        setUser(null);
        localStorage.removeItem('google_access_token');
        localStorage.removeItem('google_user_info');
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            logout,
            isAuthenticated: !!user,
            clientId,
            isConfigured: !!clientId,
            setClientId: () => { }
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    // Priority: 1. Environment Variable, 2. Local Storage
    const envClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
    const [clientId, psSetClientId] = useState<string>(envClientId || localStorage.getItem('GOOGLE_CLIENT_ID') || '');

    const setClientId = (id: string) => {
        psSetClientId(id);
        localStorage.setItem('GOOGLE_CLIENT_ID', id);
    };



    if (!clientId) {
        return (
            <AuthContext.Provider value={{
                user: null,
                login: () => { throw new Error("Client ID not configured") },
                logout: () => { },
                isAuthenticated: false,
                clientId: '',
                isConfigured: false,
                setClientId
            }}>
                {children}
            </AuthContext.Provider>
        );
    }

    return (
        <GoogleOAuthProvider clientId={clientId}>
            <InnerAuthProvider originalSetClientId={setClientId} clientId={clientId}>
                {children}
            </InnerAuthProvider>
        </GoogleOAuthProvider>
    );
};

const InnerAuthProvider = ({ children, originalSetClientId, clientId }: { children: ReactNode, originalSetClientId: (id: string) => void, clientId: string }) => {
    return (
        <AuthProviderContent clientId={clientId}>
            <ContextMerger setClientId={originalSetClientId}>
                {children}
            </ContextMerger>
        </AuthProviderContent>
    );
}

const ContextMerger = ({ children, setClientId }: { children: ReactNode, setClientId: (id: string) => void }) => {
    const ctx = useContext(AuthContext);
    // Merge the wrapper's setClientId into the context provided by AuthProviderContent
    const newCtx = { ...ctx!, setClientId };

    return (
        <AuthContext.Provider value={newCtx}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
