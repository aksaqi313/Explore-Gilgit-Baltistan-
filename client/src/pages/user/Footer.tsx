import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer className="bg-gradient-to-br from-gray-900 to-black text-white mt-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-emerald-400">
                Discover GB
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-emerald-400" />
                  <p className="text-gray-300">Gilgit-Baltistan, Pakistan</p>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-emerald-400" />
                  <p className="text-gray-300">Smarttourguide@gmail.com</p>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-emerald-400" />
                  <p className="text-gray-300">+92 355 467834</p>
                </div>
              </div>
            </div>

            <FooterSection
              title="Support"
              items={[
                { text: "Help Center", href: "/help-center" },
                { text: "Safety Information", href: "/safety-information" },
                {
                  text: "Weather Updates",
                  href: "/blog/category/weather-updates",
                },
              ]}
            />

            <FooterSection
              title="Explore GB"
              items={[
                { text: "About Us", href: "/about-us" },
                { text: "Privacy Policy", href: "/privacy-policy" },
                { text: "Travel Blog", href: "/blog" },
                { text: "Terms of Service", href: "/terms-service" },
                { text: "Destinations", href: "/destinations" },
              ]}
            />

            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-emerald-400">Connect</h3>
              <div className="flex gap-4">
                <SocialLink Icon={Facebook} href="https://facebook.com" />
                <SocialLink Icon={Twitter} href="https://twitter.com" />
                <SocialLink Icon={Instagram} href="https://instagram.com" />
                <SocialLink Icon={Youtube} href="https://youtube.com" />
              </div>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-gray-800">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-gray-400 text-sm">
                © {currentYear} Visit Gilgit-Baltistan. All rights reserved.
              </p>
              <div className="flex gap-8 text-sm text-gray-400">
                <a
                  href="/privacy-policy"
                  className="hover:text-emerald-400 transition-colors duration-200"
                >
                  Privacy Policy
                </a>
                <a
                  href="/terms-service"
                  className="hover:text-emerald-400 transition-colors duration-200"
                >
                  Terms of Service
                </a>
                <a
                  href="/about-us"
                  className="hover:text-emerald-400 transition-colors duration-200"
                >
                  About Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

interface FooterItem {
  text: string;
  href: string;
}

interface FooterSectionProps {
  title: string;
  items: FooterItem[];
}

const FooterSection = ({ title, items }: FooterSectionProps) => (
  <div className="space-y-6">
    <h3 className="text-2xl font-bold text-emerald-400">{title}</h3>
    <ul className="space-y-3">
      {items.map((item: FooterItem, index: number) => (
        <li key={index}>
          <a
            href={item.href}
            className="text-gray-300 hover:text-emerald-400 transition-colors duration-200"
          >
            {item.text}
          </a>
        </li>
      ))}
    </ul>
  </div>
);

interface SocialLinkProps {
  Icon: React.ComponentType<{ className?: string }>;
  href: string;
}

const SocialLink = ({ Icon, href }: SocialLinkProps) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="bg-gray-800 p-2 rounded-lg hover:bg-emerald-500 transition-colors duration-200"
  >
    <Icon className="w-5 h-5" />
  </a>
);

export default Footer;
