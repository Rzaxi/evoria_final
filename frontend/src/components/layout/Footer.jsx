import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200">
      {/* Main Footer */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">

            {/* Resources */}
            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-6">Resources</h4>
              <ul className="space-y-3">
                <li>
                  <Link to="/about" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/events" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Browse Events
                  </Link>
                </li>
                <li>
                  <Link to="/pricing" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Pricing Plans
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Help & Support
                  </Link>
                </li>
                <li>
                  <Link to="/register?organizer=true" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Become an Organizer
                  </Link>
                </li>
              </ul>
            </div>

            {/* Social */}
            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-6">Social</h4>
              <ul className="space-y-3">
                <li>
                  <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Twitter
                  </a>
                </li>
                <li>
                  <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Facebook
                  </a>
                </li>
                <li>
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    TikTok
                  </a>
                </li>
              </ul>
            </div>

            {/* Developers */}
            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-6">Quick Links</h4>
              <ul className="space-y-3">
                <li>
                  <Link to="/terms" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/sitemap" className="text-gray-600 hover:text-gray-900 transition-colors text-sm">
                    Sitemap
                  </Link>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            {/* Logo and Copyright */}
            <div className="flex items-center space-x-4">
              <span className="font-bold text-gray-900 text-lg">Evoria</span>
              <span className="text-sm text-gray-500">© 2025 Evoria. All rights reserved.</span>
            </div>

            {/* Links */}
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <Link to="/terms" className="hover:text-gray-900 transition-colors">
                Terms
              </Link>
              <Link to="/privacy" className="hover:text-gray-900 transition-colors">
                Privacy
              </Link>
              <Link to="/contact" className="hover:text-gray-900 transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
