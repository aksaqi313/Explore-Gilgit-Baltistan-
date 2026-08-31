import React from "react";
import { Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

const TopHeader: React.FC = () => {
  return (
    <header className="w-full bg-[#0b3357] py-2 px-4">
      <div className="max-w-screen-xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2 md:gap-4">
        {/* Phone Section */}
        <div className="flex items-center gap-1 text-sm">
          <span className="text-[#ff3e3e]">Call Us:</span>
          <a href="tel:+923330487249" className="text-white no-underline">
            +92555467834
          </a>
        </div>

        {/* Email Section */}
        <div className="flex items-center gap-1 text-sm">
          <span className="text-[#ff3e3e]">Email:</span>
          <a
            href="mailto:Smarttourguide@gmail.com"
            className="text-white no-underline"
          >
            Smarttourguide@gmail.com
          </a>
        </div>

        {/* Social Icons */}
        <div className="flex items-center gap-4">
          <IconButton label="Facebook">
            <Facebook className="w-5 h-5 text-white" />
          </IconButton>
          <IconButton label="Twitter">
            <Twitter className="w-5 h-5 text-white" />
          </IconButton>
          <IconButton label="Instagram">
            <Instagram className="w-5 h-5 text-white" />
          </IconButton>
          <IconButton label="LinkedIn">
            <Linkedin className="w-5 h-5 text-white" />
          </IconButton>
        </div>
      </div>
    </header>
  );
};

type IconButtonProps = {
  label: string;
  children: React.ReactNode;
};

const IconButton: React.FC<IconButtonProps> = ({ label, children }) => (
  <button
    className="relative bg-transparent border-none cursor-pointer p-0"
    aria-label={label}
  >
    {children}
    <span className="sr-only">{label}</span>
  </button>
);

export default TopHeader;
