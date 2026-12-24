import React, { lazy, Suspense, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import LoadingSpinner from "./components/LoadingSpinner";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import SmoothScroll from "./animation/SmoothScroll";
import { canAnimate } from "./animation/motion";

// Route-based code-splitting: each page is loaded on demand, keeping the
// initial bundle small.
const StartPage = lazy(() => import("./pages/StartPage"));
const Login = lazy(() => import("./pages/Auth/Login"));
const Signup = lazy(() => import("./pages/Auth/Signup"));
const Home = lazy(() => import("./pages/Home/Home"));
const Menu = lazy(() => import("./pages/Menu/Menu"));
const MenuList = lazy(() => import("./components/MenuList"));
const Checkout = lazy(() => import("./pages/Checkout/Checkout"));
const OrderTracking = lazy(() => import("./pages/OrderTracking/OrderTracking"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Pages that end with the shared call-to-action + big wordmark footer
const FOOTER_ROUTES = ["/", "/home", "/menu", "/about-us"];

/** Full-screen splash shown once per page load while fonts and art settle. */
const Preloader = () => {
  const [done, setDone] = useState(() => !canAnimate());

  useEffect(() => {
    if (done) return undefined;
    const timer = setTimeout(() => {
      document.documentElement.dataset.booted = "true";
      setDone(true);
    }, 2300);
    return () => clearTimeout(timer);
  }, [done]);

  if (done) return null;
  return (
    <div className="preloader" aria-hidden="true">
      <p className="preloader-word">
        {[..."NOMMING..."].map((char, i) => (
          <span key={i}>{char}</span>
        ))}
      </p>
    </div>
  );
};

const App = () => {
  const { pathname } = useLocation();
  const showFooter =
    FOOTER_ROUTES.includes(pathname) || pathname.startsWith("/menu/");

  return (
    <>
      <Preloader />
      <SmoothScroll />
      <Nav />
      <main className="App">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<StartPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/home" element={<Home />} />
            <Route path="/menu" element={<Menu />}>
              <Route path="" element={<MenuList />} />
              <Route path=":filter" element={<MenuList />} />
            </Route>
            <Route path="/about-us" element={<AboutUs />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-tracking" element={<OrderTracking />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {showFooter && <Footer />}
      <ToastContainer
        position="bottom-left"
        autoClose={2200}
        hideProgressBar
        theme="colored"
      />
    </>
  );
};

export default App;
