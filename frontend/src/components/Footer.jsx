import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="mt-auto bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <span className="text-2xl font-bold tracking-tight text-white">
                CloThe<span className="text-blue-500">OnL</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Your one-stop destination for modern, versatile, and high-quality fashion. Explore the latest collections, styles, and virtual try-ons from anywhere.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-gray-700 pb-2 mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-blue-400 transition">Home</Link>
              </li>
              <li>
                <Link to="/collection" className="hover:text-blue-400 transition">Collections</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-blue-400 transition">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-blue-400 transition">Contact Us</Link>
              </li>
              <li>
                <Link to="/clothe-warping" className="hover:text-blue-400 transition">Virtual Try-On</Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-gray-700 pb-2 mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <span className="hover:text-blue-400 cursor-pointer">Shipping & Delivery</span>
              </li>
              <li>
                <span className="hover:text-blue-400 cursor-pointer">Returns & Exchanges</span>
              </li>
              <li>
                <span className="hover:text-blue-400 cursor-pointer">Terms & Conditions</span>
              </li>
              <li>
                <span className="hover:text-blue-400 cursor-pointer">Privacy Policy</span>
              </li>
            </ul>
          </div>

          {/* Get in touch */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-gray-700 pb-2 mb-4">
              Get in Touch
            </h3>
            <p className="text-sm text-gray-400 mb-2">
              Have questions or feedback? We&apos;d love to hear from you.
            </p>
            <p className="text-sm font-medium text-white mb-1">
              Email: support@clotheonl.com
            </p>
            <p className="text-sm font-medium text-white">
              Phone: +91 98765 43210
            </p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>&copy; {new Date().getFullYear()} CloTheOnL. All rights reserved.</p>
          <p>Built with React &amp; Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
