import React, { useState } from "react";

interface SubscriptionFormProps {
  onSubscribe: (email: string) => void;
}

const SubscriptionForm: React.FC<SubscriptionFormProps> = ({ onSubscribe }) => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      onSubscribe(email);
      setEmail("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="flex-grow px-6 py-4 text-base text-gray-700 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          required
        />
        <button
          type="submit"
          className="px-6 py-4 text-base font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          Subscribe
        </button>
      </div>
      <p className="mt-3 text-sm text-gray-500">
        By subscribing, you agree to our{" "}
        <a href="/privacy-policy" className="text-emerald-600 hover:underline">
          Privacy Policy
        </a>{" "}
        and{" "}
        <a href="/terms-service" className="text-emerald-600 hover:underline">
          Terms of Service
        </a>
        .
      </p>
    </form>
  );
};

export default SubscriptionForm;
