import React, { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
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
// Zafraan is a restaurant with its own look, header and footer
const ZafraanLayout = lazy(() => import("./pages/Zafraan/ZafraanLayout"));
const ZafraanHome = lazy(() => import("./pages/Zafraan/ZafraanHome"));
const ZafraanMenu = lazy(() => import("./pages/Zafraan/ZafraanMenu"));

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
  // Restaurants with their own theme bring their own header and footer
  const isThemedRestaurant = pathname.startsWith("/restaurants/zafraan");
  const showFooter =
    FOOTER_ROUTES.includes(pathname) || pathname.startsWith("/menu/");

  return (
    <>
      <Preloader />
      <SmoothScroll />
      {!isThemedRestaurant && <Nav />}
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
            <Route
              path="/restaurants/la-bella-pizza"
              element={<Navigate to="/menu" replace />}
            />
            <Route path="/restaurants/zafraan" element={<ZafraanLayout />}>
              <Route index element={<ZafraanHome />} />
              <Route path="menu" element={<ZafraanMenu />} />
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
