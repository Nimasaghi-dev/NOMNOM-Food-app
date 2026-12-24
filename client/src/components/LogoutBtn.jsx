import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const LogoutBtn = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { clearCart } = useCart();

  const handleLogout = async () => {
    try {
      // Ends the session on the server by clearing the token cookie
      await logout();
    } catch (error) {
      toast.error("Could not log out. Please try again.");
      return;
    }
    clearCart();
    localStorage.clear();
    navigate("/");
  };

  return (
    <button onClick={handleLogout} className="logout-btn" type="button">
      Log out
    </button>
  );
};

export default LogoutBtn;
