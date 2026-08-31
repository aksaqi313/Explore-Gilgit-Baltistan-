"use client";

import { ArrowRight } from "lucide-react";
import SearchBar from "./SearchBar";
import React from "react";

const Hero: React.FC = () => {
  return (
    <div className="relative min-h-[600px] flex flex-col items-center justify-center px-4 py-16 overflow-hidden bg-gradient-to-b from-sky-50/50">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(45deg,#f8fafc_25%,transparent_25%,transparent_75%,#f8fafc_75%,#f8fafc),linear-gradient(45deg,#f8fafc_25%,transparent_25%,transparent_75%,#f8fafc_75%,#f8fafc)] bg-[length:32px_32px] bg-[position:0_0,16px_16px] opacity-20" />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto text-center space-y-8">
        {/* Hero Title */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-sky-950 leading-tight md:leading-snug lg:leading-normal animate-fade-in">
          Enjoy Your Life With{" "}
          <span className="block mt-2 bg-gradient-to-r from-sky-950 to-sky-800 bg-clip-text text-transparent">
            Natural Beauty of Gilgit Baltistan
          </span>
        </h1>

        {/* Hero Description */}
        <p className="max-w-2xl mx-auto text-lg text-gray-600 animate-fade-in-up">
          Discover breathtaking landscapes, rich culture, and unforgettable
          adventures in the heart of Pakistan's northern paradise.
        </p>

        {/* CTA Button */}
        <button
          className="group relative inline-flex items-center justify-center gap-2 px-8 py-3 text-lg font-semibold text-white bg-sky-950 rounded-full hover:bg-sky-900 transition-all duration-300 animate-fade-in-up"
          style={{ animationDelay: "200ms" }}
        >
          Get Started
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          <div className="absolute inset-0 rounded-full bg-sky-950 animate-pulse opacity-25"></div>
        </button>

        {/* Search Bar */}
        <div
          className="mt-12 w-full animate-fade-in-up"
          style={{ animationDelay: "400ms" }}
        >
          <SearchBar />
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-sky-100 rounded-full blur-3xl opacity-20 -z-10" />
    </div>
  );
};

export default Hero;
