import { createContext, useState, useEffect } from "react";
import { toast } from "react-toastify";

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [userRole, setUserRole] = useState(null);
  const [isBanned, setIsBanned] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("user_role");
    const bannedStatus = localStorage.getItem("is_banned") === "true";
    
    if (role) {
      setUserRole(role);
    }
    if (bannedStatus) {
      handleBannedUser();
    }

    const handleStorageChange = (e) => {
      if (e.key === "is_banned" && e.newValue === "true") {
        handleBannedUser();
      }
      if (e.key === "user_role" && !e.newValue) {
        setUserRole(null);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleBannedUser = () => {
    setIsBanned(true);
    logout();
    toast.error("Your account has been banned. Please contact support.");
    window.location.href = "/login?banned=true";
  };

  const login = (role) => {
    localStorage.setItem("user_role", role);
    localStorage.removeItem("is_banned");
    setUserRole(role);
    setIsBanned(false);
    if (role === 'tenant') {
      toast.success('Tenant login successful');
    } else if (role === 'landlord') {
      toast.success('Landlord login successful');
    } else {
      toast.success('Login successful');
    }
  };

  const logout = () => {
    localStorage.removeItem("user_role");
    localStorage.removeItem("user_token");
    localStorage.removeItem("is_banned");
    setUserRole(null);
    setIsBanned(false);
  };

  return (
    <AuthContext.Provider value={{ userRole, isBanned, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;