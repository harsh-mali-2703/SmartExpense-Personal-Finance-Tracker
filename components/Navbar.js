"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AiFillDatabase } from "react-icons/ai";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const hideAuthButton = pathname === "/login" || pathname === "/signup";

  const checkAuth = useCallback(async () => {
    setLoading(true);
    try {
      // include credentials so the cookie is sent with the request
      const res = await fetch("/api/transactions", {
        credentials: "include",
      });
      setIsLoggedIn(res.ok);
    } catch (error) {
      setIsLoggedIn(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      checkAuth();
    }, 0);

    return () => clearTimeout(timer);
  }, [checkAuth, pathname]);

  const handleLogout = async () => {
    // send cookie with logout request as well
    await fetch("/api/logout", { method: "POST", credentials: "include" });
    // redirect to home after server clears cookie
    window.location.href = "/";
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-gray-800 bg-gray-900/95 px-4 text-white shadow-md backdrop-blur">
      <Link href={"/"}>
        <div className="text-2xl flex items-center font-bold bg-linear-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">
          <AiFillDatabase className="text-purple-500 text-2xl mr-2" />
          SmartExpense!
        </div>
      </Link>

      <div>
        {!loading && !hideAuthButton && (
          <>
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="text-white bg-linear-to-r from-purple-500 to-pink-500 rounded-lg text-sm px-4 py-1.5 hover:bg-linear-to-l focus:ring-4 focus:outline-none focus:ring-purple-200 dark:focus:ring-purple-800 font-medium rounded-base text-center leading-5"
              >
                Logout
              </button>
            ) : (
              <Link href="/login">
                <button className="text-white bg-linear-to-br from-purple-600 to-blue-500 hover:bg-linear-to-bl font-medium rounded-lg text-sm px-4 py-1.5">
                  Login
                </button>
              </Link>
            )}
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
