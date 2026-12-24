import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/Input";
import AuthHeader from "../../components/AuthHeader";
import { revealAll, useGsap } from "../../animation/motion";
import LoadingSpinner from "../../components/LoadingSpinner";

const Signup = () => {
  const navigate = useNavigate();
  const root = useRef(null);
  useGsap(() => revealAll(root.current), root);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const { refreshUser } = useAuth();
  // Page that sent the visitor here (e.g. checkout), to return to afterwards
  const from = useLocation().state?.from;

  // Called by useFetch when the server responds with success: true
  const onSuccess = async () => {
    setEmail("");
    setPassword("");
    setUsername("");
    // Signing up also logs the user in (the server sets the token cookie).
    // Update who is logged in before moving on.
    await refreshUser();
    navigate(from || "/");
  };

  const { isLoading, error, performFetch, cancelFetch } = useFetch(
    "/signup",
    onSuccess,
  );

  // Cancel any in-flight request if the component unmounts (e.g. user navigates away)
  useEffect(() => {
    return cancelFetch;
  }, []);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performFetch({
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password, username }),
    });
  };

  let statusComponent = null;
  if (error != null) {
    // useFetch reports server errors as plain strings and network errors as Error objects
    const message =
      typeof error === "string" ? error : error.message || "An error occurred";
    statusComponent = (
      <div className="auth-status" role="alert">
        Oops: {message}
      </div>
    );
  } else if (isLoading) {
    statusComponent = <LoadingSpinner />;
  }

  return (
    <div className="nn-auth" ref={root}>
      <AuthHeader
        label="Say hello"
        title="new here?"
        accent="pull up a chair."
        text="An account lets you order and follow your delivery."
      />
      <div className="auth-wrap">
        <form className="auth-form" onSubmit={handleSubmit} data-rise="0.1">
          <label className="auth-field">
            Email
            <Input
              className="auth-input"
              name="email"
              value={email}
              onChange={(value) => setEmail(value)}
              type="email"
              placeholder="example@email.com"
            />
          </label>
          <label className="auth-field">
            Password
            <Input
              className="auth-input"
              name="password"
              value={password}
              onChange={(value) => setPassword(value)}
              type={isPasswordVisible ? "text" : "password"}
              placeholder="********"
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="toggle-password"
              aria-label={isPasswordVisible ? "Hide password" : "Show password"}
            >
              {isPasswordVisible ? "Hide" : "Show"}
            </button>
          </label>
          <label className="auth-field">
            Username
            <Input
              className="auth-input"
              name="username"
              value={username}
              onChange={(value) => setUsername(value)}
              type="text"
              placeholder="ExampleUsername"
            />
          </label>
          <p className="auth-terms">
            By continuing, you agree to <span>Terms of Use </span>and{" "}
            <span>Privacy Policy</span>.
          </p>

          <button type="submit" className="nn-btn nn-btn--solid auth-submit">
            Sign up
          </button>
        </form>
        {statusComponent}
        <div className="auth-footer">
          Already have an account?{" "}
          <Link to={"/login"} state={{ from }} className="auth-link">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
