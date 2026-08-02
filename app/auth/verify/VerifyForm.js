"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { X, Send, Loader2 } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast';

export default function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const inputs = useRef([]);

  useEffect(() => {
    if (inputs.current[0]) {
      inputs.current[0].focus();
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    if (element.value !== "" && index < 5 && inputs.current[index + 1]) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0 && inputs.current[index - 1]) {
      inputs.current[index - 1].focus();
    }
  };

  const handleVerify = async (e) => {
    e?.preventDefault();
    const finalOtp = otp.join("");
    if (finalOtp.length < 6) {
        toast.error('Please enter complete 6-digit OTP.');
        return;
    }

    toast.loading('Verifying...', { id: 'verify' });

    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: finalOtp }),
      });
      const data = await res.json();

      if (data.error) {
        toast.error(data.error, { id: 'verify' });
      } else {
        toast.success(data.message + " You are logged in!", { id: 'verify' });
        router.push("/");
      }
    } catch (err) {
      toast.error("Something went wrong!", { id: 'verify' });
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setResending(true);
    const toastId = toast.loading("Sending new OTP...");

    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data.error) {
        toast.error(data.error, { id: toastId });
      } else {
        toast.success(data.message, { id: toastId });
        setOtp(["", "", "", "", "", ""]);
        inputs.current[0]?.focus();
        setCooldown(30);
      }
    } catch (err) {
      toast.error("Failed to resend OTP.", { id: toastId });
    } finally {
      setResending(false);
    }
  };

  useEffect(() => {
    const finalOtp = otp.join("");
    if (finalOtp.length === 6) {
        handleVerify();
    }
  }, [otp]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl shadow-slate-100 border border-slate-100 text-center space-y-6"
    >
      <Toaster/>
      <div className="size-16 bg-indigo-50 flex items-center justify-center rounded-2xl mx-auto border border-indigo-100">
        <Send className="size-8 text-indigo-600" />
      </div>
      
      <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Verify Your Email</h2>
      
      <p className="text-slate-600">
        We have sent a 6-digit verification code to <span className="font-medium text-indigo-700">{email}</span>. Please enter it below.
      </p>

      <div className="flex items-center justify-center space-x-2.5">
        {otp.map((data, index) => (
          <input
            key={index}
            type="text"
            maxLength="1"
            ref={(el) => (inputs.current[index] = el)}
            value={data}
            onChange={(e) => handleChange(e.target, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className="size-14 text-center text-3xl font-bold bg-slate-50 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition duration-150"
          />
        ))}
      </div>

      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleVerify} className="w-full bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition duration-150 font-semibold text-lg shadow-md shadow-indigo-100">
        Verify & Continue
      </motion.button>
      
      <p className="text-sm text-slate-500">
        Didn&apos;t receive the code?{" "}
        <button
          onClick={handleResend}
          disabled={resending || cooldown > 0}
          className="text-indigo-600 font-medium hover:underline disabled:opacity-50 disabled:no-underline inline-flex items-center gap-1"
        >
          {resending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : cooldown > 0 ? (
            `Resend in ${cooldown}s`
          ) : (
            "Resend"
          )}
        </button>
      </p>
    </motion.div>
  );
}