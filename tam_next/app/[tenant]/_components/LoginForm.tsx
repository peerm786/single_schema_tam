"use client";
import { Toast } from "@/components/Toast";
import { AxiosService } from "@/lib/utils/axiosService";
import { setCookie } from "@/lib/utils/cookiemgmt";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { Button, Input } from "react-aria-components";
import { BsEyeFill, BsEyeSlash } from "react-icons/bs";
import { useTenant } from "../TenantProvider";

const LoginForm = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const tenant = useTenant();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleClick = async () => {
    if (!formData.email || !formData.password) {
      Toast("error", "Please fill all the fields to continue.");
      return;
    }
    setLoading(true);
    try {
      const res = await AxiosService.post(`${tenant}/users/login`, {
        username: formData.email,
        password: formData.password,
      });
      if (res.status === 201) {
        setCookie("token", res.data.token);
        router.push(`/${tenant}/manager`);
        setLoading(false);
        Toast("success", "Login successful!");
      } else {
        Toast("error", "Login failed. Please check your credentials.");
      }
    } catch (error) {
      setLoading(false);
      Toast("error", "Login failed. Please check your credentials.", error);
    }
  };

  return (
    <div className="flex justify-center items-center w-full h-full">
      {/* Card */}
      <div className="min-w-110 rounded-xl shadow-lg p-8 bg-torus-bg">
        {/* Logo + App Name */}
        <div className="flex justify-center items-center gap-2 ">
          <div>
            <Image
              alt="app_logo"
              src={"/app_logo.svg"}
              width={50}
              height={50}
            />
          </div>
          <div className="flex flex-col text-torus-text">
            <div className="text-[1.1vw] font-semibold font-['Neue_Montreal',sans-serif] tracking-wider">
              TORUS
            </div>
            <div className="text-[0.7vw] font-mono">APP MANAGER</div>
          </div>
        </div>

        {/* Title */}
        <div className="mb-6">
          <h1 className="text-[1.5vw] font-semibold text-torus-text">Log in</h1>
          <p className="text-[0.7vw] mt-1 text-torus-text-opacity-50">
            Enter your details to get started
          </p>
        </div>

        {/* Form */}
        <form className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1">
            <label className="text-[0.7vw] font-medium text-torus-text">
              Email or Username
            </label>
            <Input
              type="text"
              name="email"
              placeholder="Enter your email"
              value={formData.email || ""}
              autoComplete="off"
              className="rounded-md px-3 py-[1.2vh] text-[0.7vw] outline-none bg-torus-bg-card text-torus-text"
              onChange={handleInputChange}
            />
          </div>

          {/* Password */}
          <div className="relative flex flex-col gap-1">
            <label className="text-[0.7vw] font-medium text-torus-text">
              Password
            </label>
            <Input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={formData.password || ""}
              autoComplete="off"
              className="rounded-md px-3 py-[1.2vh] text-[0.7vw] outline-none bg-torus-bg-card text-torus-text"
              onChange={handleInputChange}
              onKeyUp={(e) => e.key === "Enter" && handleClick()}
            />
            <Button
              className="absolute bottom-[1.4vh] right-[.5vw] outline-none"
              onPressStart={() => setShowPassword(true)}
              onPressEnd={() => setShowPassword(false)}
            >
              {showPassword ? (
                <BsEyeFill fill={"var(--torus-text)"} />
              ) : (
                <BsEyeSlash fill={"var(--torus-text)"} />
              )}
            </Button>
          </div>

          {/* Forgot Password */}
          <div className="text-right text-[0.7vw] cursor-pointer text-torus-text">
            Forgot Password?
          </div>

          {/* Button */}
          <Button
            onPress={handleClick}
            isDisabled={loading}
            className={`w-full flex justify-center ${loading ? "py-[1.75vh]" : "py-[2.18vh]"
              } font-semibold leading-[1.7vh] focus:outline-none rounded-lg bg-torus-accent-color text-torus-accent-text-color`}
          >
            {loading ? (
              <div className="w-[1.25vw] h-[1.25vw] border-4 border-white/65 border-t-torus-accent-color rounded-full animate-spin"></div>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center text-[0.7vw] text-torus-text">
          Need access?{" "}
          <span className="font-semibold cursor-pointer">
            Contact your administrator
          </span>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
