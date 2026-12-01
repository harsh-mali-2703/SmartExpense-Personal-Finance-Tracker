"use client";

import React, { useState } from "react";
import { LuUser, LuUpload, LuTrash2 } from "react-icons/lu";
import { useRef } from "react";
import { useRouter } from "next/navigation";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const inputref = useRef(null);
  const [image, setImage] = useState(null);
  const [previewurl, setPreviewurl] = useState(null);
  const router = useRouter();
  const handleimagechange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const previewurl = URL.createObjectURL(file);
      setImage(file);
      setPreviewurl(previewurl);
    }
  };
  const handleimagedelete = () => {
    setImage(null);
    setPreviewurl(null);
  };
  const handleimageclick = () => {
    inputref.current.click();
  };
  const handleSubmit = async (e) => {
  e.preventDefault();

  let imageUrl = "";

  if (image) {
    const formData = new FormData();
    formData.append("file", image);

    const uploadRes = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const uploadData = await uploadRes.json();
    imageUrl = uploadData.url;
  }

  const res = await fetch("/api/signup", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name,
    email,
    password,
    profileImage: imageUrl,
  }),
});

if (res.ok) {
  router.push("/dashboard");
} else {
  const data = await res.json();
  alert(data.message);
}};

  return (
    <div className="min-h-screen flex items-center justify-center m-8 ">
      <div className="bg-gray-900 shadow-2xl rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl text-white font-bold text-center mb-2">
          Create Your Account
        </h1>

        <p className="text-center text-white mb-6">
          Join SmartExpense today and take control of your finances with ease.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 text-white">
           <div>
            <label className=" mt-10 block text-sm font-medium mb-1">Upload Profile Photo</label>
           </div>
          <div className="flex justify-center mb-6">
            <input
              type="file"
              accept="image/*"
              ref={inputref}
              className="hidden"
              id="avatar-upload"
              onChange={handleimagechange}
            />
            {!image ? (
              <div className="relative  h-20 w-20  rounded-full bg-black flex items-center justify-center">
                <LuUser className=" text-4xl text-white hover:text-blue-500 transition duration-200" />
                <button
                  type="button"
                  onClick={handleimageclick}
                  className="absolute top-0 right-0 bg-blue-600 text-white p-1 rounded-full hover:bg-blue-700 transition duration-200"
                >
                  <LuUpload className="text-lg" />
                </button>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={previewurl}
                  alt="profile photo"
                  className=" h-20 w-20  rounded-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleimagedelete}
                  className="absolute top-0 right-0 bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition duration-200"
                >
                  <LuTrash2 className="text-lg" />
                </button>
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your Name"
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition "
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition "
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition "
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition duration-200 font-medium">
            sign up
          </button>
        </form>

        <p className="text-center text-sm text-white mt-4">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-blue-600 hover:underline font-medium"
          >
            Login
          </a>
        </p>
      </div>
    </div>
  );
};

export default Signup;
