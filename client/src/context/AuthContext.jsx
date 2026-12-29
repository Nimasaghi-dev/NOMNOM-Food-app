// Tracks who is logged in. The server keeps the session in a "token" cookie,
// so we ask it who we are instead of trusting anything stored in the browser.
import PropTypes from "prop-types";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { IS_DEMO } from "../demo/isDemo";

const API = `${process.env.BASE_SERVER_URL || ""}/api`;

const post = (route) =>
  fetch(`${API}${route}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "include",
  });

// Default value keeps components usable when rendered without the provider
const AuthContext = createContext({
  user: null,
  isChecking: false,
  refreshUser: async () => null,
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // Username of the logged in user, or null when logged out
  const [user, setUser] = useState(null);
  // True until the server has answered the first "who am I" request
  const [isChecking, setIsChecking] = useState(true);

  // Ask the server whether the token cookie is still valid
  const refreshUser = useCallback(async () => {
    // The static demo has no accounts, so there is nobody to ask
    if (IS_DEMO) return null;
    try {
      const res = await post("/");
      const data = await res.json();
      const name = data.status === true ? data.user : null;
      setUser(name);
      return name;
    } catch (error) {
      setUser(null);
      return null;
    }
  }, []);

  // End the session on the server, then forget the user locally. Throws when
  // the server could not do it, because the user is then still logged in.
  const logout = useCallback(async () => {
    if (IS_DEMO) return;
    const res = await post("/logout");
    if (!res.ok) throw new Error("Could not log out");
    setUser(null);
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setIsChecking(false));
  }, [refreshUser]);

  return (
    <AuthContext.Provider value={{ user, isChecking, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
