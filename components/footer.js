// components/footer.js
"use client";
import React from "react";
import { usePathname } from "next/navigation";

const Footer = () => { // Changed to capital F
  const pathname = usePathname();

  if (pathname?.startsWith("/dashboard") || pathname?.startsWith("/income") || pathname?.startsWith("/expense")) {
    return null;
  }

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-800 bg-gray-900/95 py-3 text-white backdrop-blur">
      <div className="container mx-auto px-4">
        <p className="text-center">© 2026 SmartExpense. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer // Changed to capital F
