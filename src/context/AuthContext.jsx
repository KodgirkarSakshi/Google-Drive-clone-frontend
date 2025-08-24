import { createContext, useState, useEffect } from "react";
import supabase from "../utils/supabaseClient";

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = localStorage.getItem("session");
    if (cached) {
      const session = JSON.parse(cached);
      if (session?.user) setUser(session.user);
    }

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        localStorage.setItem("session", JSON.stringify(session));
        setUser(session.user);
      } else {
        localStorage.removeItem("session");
        setUser(null);
      }
      setLoading(false);
    });

    setLoading(false);

    return () => {
      listener?.subscription?.unsubscribe?.();
    };
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("session");
    setUser(null);
    // navigate removed from here, do it in page/component instead
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
