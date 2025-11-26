import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home as HomeIcon, Calendar, Info, Mail, DollarSign, User, LogIn } from 'lucide-react';

const Sitemap = () => {
    const sections = [
        {
            title: 'Main Pages',
            icon: HomeIcon,
            links: [
                { to: '/', label: 'Home' },
                { to: '/events', label: 'Browse Events' },
                { to: '/about', label: 'About Us' },
                { to: '/contact', label: 'Contact' },
                { to: '/pricing', label: 'Pricing Plans' },
            ]
        },
        {
            title: 'Account',
            icon: User,
            links: [
                { to: '/login', label: 'Sign In' },
                { to: '/register', label: 'Sign Up' },
                { to: '/forgot-password', label: 'Forgot Password' },
                { to: '/profile/settings', label: 'Profile Settings' },
            ]
        },
        {
            title: 'Legal',
            icon: Info,
            links: [
                { to: '/terms', label: 'Terms of Service' },
                { to: '/privacy', label: 'Privacy Policy' },
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Back Button */}
                <Link
                    to="/"
                    className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-8 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Home
                </Link>

                {/* Header */}
                <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Sitemap</h1>
                    <p className="text-gray-600">Find all pages and navigate easily through Evoria</p>
                </div>

                {/* Sitemap Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sections.map((section) => {
                        const Icon = section.icon;
                        return (
                            <div key={section.title} className="bg-white rounded-2xl shadow-sm p-6">
                                <div className="flex items-center mb-4">
                                    <Icon className="w-6 h-6 text-indigo-600 mr-3" />
                                    <h2 className="text-xl font-bold text-gray-900">{section.title}</h2>
                                </div>
                                <ul className="space-y-3">
                                    {section.links.map((link) => (
                                        <li key={link.to}>
                                            <Link
                                                to={link.to}
                                                className="text-gray-600 hover:text-indigo-600 transition-colors flex items-center group"
                                            >
                                                <span className="w-2 h-2 bg-gray-300 rounded-full mr-3 group-hover:bg-indigo-600 transition-colors"></span>
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })}
                </div>

                {/* Additional Info */}
                <div className="mt-8 bg-indigo-50 border border-indigo-100 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Need Help?</h3>
                    <p className="text-gray-600 mb-4">
                        Can't find what you're looking for? Visit our contact page or browse our help center.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            to="/contact"
                            className="inline-flex items-center px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            <Mail className="w-4 h-4 mr-2" />
                            Contact Us
                        </Link>
                        <Link
                            to="/events"
                            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                            <Calendar className="w-4 h-4 mr-2" />
                            Browse Events
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sitemap;
