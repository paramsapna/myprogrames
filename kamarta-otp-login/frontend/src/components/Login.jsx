import React, { useEffect, useMemo, useState } from 'react';
import { sendOtp, verifyOtp, isNative } from '../lib/firebase.js';
import { useAuth } from '../context/AuthContext.jsx';

const phoneExample = '+15551234567';

export default function Login() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('enter-phone'); // 'enter-phone' | 'enter-otp' | 'success'
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [verificationId, setVerificationId] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  const { initializing } = useAuth();

  useEffect(() => {
    setError('');
  }, [step]);

  const canSend = useMemo(() => phoneNumber.trim().length >= 8, [phoneNumber]);
  const canVerify = useMemo(() => otp.every((d) => d !== ''), [otp]);

  async function handleSendOtp(e) {
    e.preventDefault();
    if (!canSend) return;
    setError('');
    setIsSending(true);
    try {
      const result = await sendOtp(phoneNumber);
      if (result.confirmationResult) setConfirmationResult(result.confirmationResult);
      if (result.verificationId) setVerificationId(result.verificationId);
      setStep('enter-otp');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to send OTP');
    } finally {
      setIsSending(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    if (!canVerify) return;
    setIsVerifying(true);
    setError('');
    try {
      const code = otp.join('');
      await verifyOtp({ code, confirmationResult, verificationId });
      setStep('success');
      setTimeout(() => {
        window.location.href = '/';
      }, 850);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Invalid OTP. Try again.');
    } finally {
      setIsVerifying(false);
    }
  }

  function handleOtpChange(index, value) {
    if (/^\d?$/.test(value)) {
      const next = [...otp];
      next[index] = value;
      setOtp(next);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Kamarta OTP Login</h1>
          <p className="mt-1 text-gray-500">Secure sign-in with your phone number.</p>

          {step === 'enter-phone' && (
            <form onSubmit={handleSendOtp} className="mt-6 space-y-4 animate-[pulseOnce]">
              <label className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input
                type="tel"
                className="input"
                placeholder={phoneExample}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button className="btn-primary w-full" disabled={!canSend || isSending}>
                {isSending ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/70 border-t-white"></span>
                    Sending OTP...
                  </span>
                ) : (
                  'Send OTP'
                )}
              </button>
              {!isNative() && (
                <p className="text-xs text-gray-400">reCAPTCHA is protected invisibly on web.</p>
              )}
            </form>
          )}

          {step === 'enter-otp' && (
            <form onSubmit={handleVerify} className="mt-6 space-y-5">
              <p className="text-sm text-gray-600">Enter the 6-digit code sent to <span className="font-medium">{phoneNumber}</span>.</p>

              <div className="flex gap-2 justify-between">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    inputMode="numeric"
                    maxLength={1}
                    className="w-12 h-12 text-center text-xl font-semibold rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring focus:ring-indigo-200/50"
                  />
                ))}
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button className="btn-primary w-full" disabled={!canVerify || isVerifying}>
                {isVerifying ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/70 border-t-white"></span>
                    Verifying...
                  </span>
                ) : (
                  'Verify OTP'
                )}
              </button>
            </form>
          )}

          {step === 'success' && (
            <div className="mt-6 grid place-items-center">
              <div className="h-20 w-20 rounded-full bg-green-100 grid place-items-center animate-tick">
                <svg viewBox="0 0 24 24" className="h-10 w-10 text-green-600">
                  <path fill="currentColor" d="M9 16.2l-3.5-3.5-1.4 1.4L9 19 20.3 7.7l-1.4-1.4z" />
                </svg>
              </div>
              <p className="mt-4 text-green-700 font-medium">Login successful!</p>
            </div>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-gray-500">{initializing ? 'Initializing...' : 'Ready'}</p>
      </div>
    </div>
  );
}
