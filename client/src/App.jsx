import React, { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import LoadingSpinner from "./components/LoadingSpinner";
import SmoothScroll from "./animation/SmoothScroll";
import { canAnimate } from "./animation/motion";
import { HOME_PATH, LA_BELLA_MENU_PATH, LA_BELLA_PATH } from "./util/routes";
import { IS_DEMO } from "./demo/isDemo";

// Route-based code-splitting: each page is loaded on demand, keeping the
// initial bundle small.
// La Bella Pizza's own page (the pizzeria's landing page)
const LaBellaLayout = lazy(() => import("./pages/LaBella/LaBellaLayout"));
const LaBella = lazy(() => import("./pages/StartPage"));
const Login = lazy(() => import("./pages/Auth/Login"));
const Signup = lazy(() => import("./pages/Auth/Signup"));
// NOMNOM's own header, footer and dock around its pages
const NomNomLayout = lazy(() => import("./pages/NomNom/NomNomLayout"));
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
// Reyhoon, the Persian kitchen, likewise
const ReyhoonLayout = lazy(() => import("./pages/Reyhoon/ReyhoonLayout"));
const ReyhoonHome = lazy(() => import("./pages/Reyhoon/ReyhoonHome"));
const ReyhoonMenu = lazy(() => import("./pages/Reyhoon/ReyhoonMenu"));

/** Old pizza menu links (/menu/pizzas) keep working after the move. */
const OldMenuRedirect = () => {
  const { filter } = useParams();
  return (
    <Navigate
      to={filter ? `${LA_BELLA_MENU_PATH}/${filter}` : LA_BELLA_MENU_PATH}
      replace
    />
  );
};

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
        {[..."nomnom"].map((char, i) => (
          <span key={i}>{char}</span>
        ))}
      </p>
    </div>
  );
};

const App = () => {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <main className="App">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* NOMNOM's own pages */}
            <Route element={<NomNomLayout />}>
              <Route path={HOME_PATH} element={<Home />} />
              <Route path="/about-us" element={<AboutUs />} />
              {/* The static demo has no accounts: old links lead home */}
              <Route
                path="/login"
                element={
                  IS_DEMO ? <Navigate to={HOME_PATH} replace /> : <Login />
                }
              />
              <Route
                path="/signup"
                element={
                  IS_DEMO ? <Navigate to={HOME_PATH} replace /> : <Signup />
                }
              />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-tracking" element={<OrderTracking />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Every restaurant brings its own header, footer and look */}
            <Route path={LA_BELLA_PATH} element={<LaBellaLayout />}>
              <Route index element={<LaBella />} />
              <Route path="menu" element={<Menu />}>
                <Route path="" element={<MenuList />} />
                <Route path=":filter" element={<MenuList />} />
              </Route>
            </Route>
            <Route path="/restaurants/reyhoon" element={<ReyhoonLayout />}>
              <Route index element={<ReyhoonHome />} />
              <Route path="menu" element={<ReyhoonMenu />} />
            </Route>
            <Route path="/restaurants/zafraan" element={<ZafraanLayout />}>
              <Route index element={<ZafraanHome />} />
              <Route path="menu" element={<ZafraanMenu />} />
            </Route>

            {/* Addresses from before every restaurant had its own pages */}
            <Route path="/home" element={<Navigate to={HOME_PATH} replace />} />
            <Route path="/menu" element={<OldMenuRedirect />} />
            <Route path="/menu/:filter" element={<OldMenuRedirect />} />
          </Routes>
        </Suspense>
      </main>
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
