import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import AdminDashboard from "@/pages/AdminDashboard";

export default function App() {
  const isAdminPath =
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/admin");
  const basename = isAdminPath ? "/admin" : "/dashboard";

  return (
    <HelmetProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          <Route path="*" element={<AdminDashboard />} />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </HelmetProvider>
  );
}
