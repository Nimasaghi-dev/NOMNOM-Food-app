import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/Input";
import AuthHeader from "../../components/AuthHeader";
import { revealAll, useGsap } from "../../animation/motion";
import LoadingSpinner from "../../components/LoadingSpinner";

const Login = () => {
  const navigate = useNavigate();
  const root = useRef(null);
  useGsap(() => revealAll(root.current), root);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { refreshUser } = useAuth();
  // Page that sent the visitor here (e.g. checkout), to return to afterwards
  const from = useLocation().state?.from;

  const onSuccess = async () => {
    setEmail("");
    setPassword("");
    // The server just set the token cookie: update who is logged in before
    // moving on, so pages that need a user (e.g. checkout) already see one
    await refreshUser();
    navigate(from || "/");
  };

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  const { isLoading, error, performFetch, cancelFetch } = useFetch(
    "/login",
    onSuccess,
  );

  useEffect(() => {
    return cancelFetch;
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      email,
      password,
    };

    performFetch({
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(data),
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
        label="Welcome back"
        title="got a craving?"
        accent="log in."
        text="Your table is one step away."
      />
      <div className="auth-wrap">
        <p className="auth-text" data-rise="">
          Ready to satisfy your cravings? Log in to explore your favorite
          restaurants, browse menus, and place your next order in just a few
          clicks.
        </p>
        <form className="auth-form" onSubmit={handleSubmit} data-rise="0.1">
          <label className="auth-field" htmlFor="email">
            Email
            <Input
              id="email"
              name="email"
              value={email}
              onChange={(value) => setEmail(value)}
              className="auth-input"
              type="email"
              placeholder="Your best email"
              autoComplete="email"
              required
            />
          </label>
          <label htmlFor="password" className="auth-field">
            Password
            <Input
              name="password"
              value={password}
              onChange={(value) => setPassword(value)}
              id="password"
              className="auth-input"
              type={isPasswordVisible ? "text" : "password"}
              placeholder="Your password"
              autoComplete="current-password"
              required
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

          <button className="nn-btn nn-btn--solid auth-submit" type="submit">
            Log in
          </button>
        </form>
        {statusComponent}
        <div className="auth-footer">
          Don&apos;t have an account yet?{" "}
          <Link to={"/signup"} state={{ from }} className="auth-link">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
