import React, { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Login from "./components/Login";
import Dashboard from "./pages/Dashboard";
import { useLiveSync } from "./hooks/useLiveSync";

const Add = lazy(() => import("./pages/Add"));
const List = lazy(() => import("./pages/List"));
const Orders = lazy(() => import("./pages/Orders"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Messages = lazy(() => import("./pages/Messages"));
const Categories = lazy(() => import("./pages/Categories"));
const Customers = lazy(() => import("./pages/Customers"));
const PaymentsCoupons = lazy(() => import("./pages/PaymentsCoupons"));
const ContentReviews = lazy(() => import("./pages/ContentReviews"));
const Settings = lazy(() => import("./pages/Settings"));

export const backendUrl =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
export const currency = "₹";

const AdminFallback = () => (
  <div className="py-20 text-center text-[#694630] font-editorial text-2xl">
    Loading section...
  </div>
);

const readValidAdminToken = () => {
  const stored = localStorage.getItem("token") || "";
  if (!stored) return "";
  try {
    const parts = stored.split(".");
    if (parts.length !== 3) return "";
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    const expired = payload?.exp && Number(payload.exp) * 1000 <= Date.now();
    if (payload?.role !== "admin" || expired) {
      localStorage.removeItem("token");
      return "";
    }
    return stored;
  } catch {
    localStorage.removeItem("token");
    return "";
  }
};

const App = () => {
  const [token, setToken] = useState(readValidAdminToken);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  useEffect(() => {
    const id = axios.interceptors.response.use(
      (res) => res,
      (error) => {
        if (error?.response?.status === 401 && token) {
          localStorage.removeItem("token");
          setToken("");
          toast.info("Admin session expired. Please sign in again.", {
            toastId: "admin-session-expired",
          });
        }
        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(id);
  }, [token]);

  const fetchBadges = useCallback(async () => {
    if (!token) return;
    try {
      const [nRes, mRes] = await Promise.all([
        axios.get(`${backendUrl}/api/store/notifications`, {
          headers: { token },
        }),
        axios.get(`${backendUrl}/api/store/messages`, { headers: { token } }),
      ]);
      if (nRes.data.success) {
        setUnreadCount(
          (nRes.data.notifications || []).filter((n) => !n.read).length
        );
      }
      if (mRes.data.success) {
        setUnreadMessagesCount(
          (mRes.data.messages || []).filter((m) => !m.read).length
        );
      }
    } catch {
      // ignore
    }
  }, [token]);

  useEffect(() => {
    fetchBadges();
  }, [fetchBadges]);

  useLiveSync(
    {
      notifications_changed: fetchBadges,
      orders_changed: fetchBadges,
      messages_changed: fetchBadges,
    },
    fetchBadges
  );

  return (
    <div className="bg-[#F5F0E5] min-h-screen text-[#211A15]">
      <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar />
      {token === "" ? (
        <Login setToken={setToken} />
      ) : (
        <div className="flex min-h-screen">
          <Sidebar
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            unreadCount={unreadCount}
            unreadMessagesCount={unreadMessagesCount}
          />
          <div className="flex-1 flex flex-col min-w-0">
            <Navbar
              setToken={setToken}
              onToggleMobile={() => setMobileMenuOpen(true)}
              unreadCount={unreadCount}
            />
            <main className="flex-1 p-4 sm:p-8 lg:p-10 max-w-[1400px] w-full mx-auto">
              <Suspense fallback={<AdminFallback />}>
                <Routes>
                  <Route path="/" element={<Dashboard token={token} />} />
                  <Route path="/add" element={<Add token={token} />} />
                  <Route path="/list" element={<List token={token} />} />
                  <Route
                    path="/categories"
                    element={<Categories token={token} />}
                  />
                  <Route path="/orders" element={<Orders token={token} />} />
                  <Route
                    path="/notifications"
                    element={<Notifications token={token} />}
                  />
                  <Route
                    path="/messages"
                    element={<Messages token={token} />}
                  />
                  <Route
                    path="/customers"
                    element={<Customers token={token} />}
                  />
                  <Route
                    path="/payments"
                    element={<PaymentsCoupons token={token} />}
                  />
                  <Route
                    path="/content"
                    element={<ContentReviews token={token} />}
                  />
                  <Route
                    path="/settings"
                    element={<Settings token={token} />}
                  />
                </Routes>
              </Suspense>
            </main>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
