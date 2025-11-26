import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Lock, Eye, UserCheck } from 'lucide-react';

const Privacy = () => {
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
                    <div className="flex items-center mb-4">
                        <Shield className="w-10 h-10 text-indigo-600 mr-4" />
                        <h1 className="text-4xl font-bold text-gray-900">Privacy Policy</h1>
                    </div>
                    <p className="text-gray-600">Last updated: November 26, 2025</p>
                </div>

                {/* Content */}
                <div className="bg-white rounded-2xl shadow-sm p-8 space-y-8">
                    <section>
                        <div className="flex items-start mb-4">
                            <Lock className="w-6 h-6 text-indigo-600 mr-3 mt-1" />
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">1. Information We Collect</h2>
                                <p className="text-gray-600 leading-relaxed mb-4">
                                    We collect information that you provide directly to us, including:
                                </p>
                                <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                                    <li>Personal information (name, email address, phone number)</li>
                                    <li>Account credentials</li>
                                    <li>Payment information</li>
                                    <li>Event registration details</li>
                                    <li>Communication preferences</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    <section>
                        <div className="flex items-start mb-4">
                            <Eye className="w-6 h-6 text-indigo-600 mr-3 mt-1" />
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">2. How We Use Your Information</h2>
                                <p className="text-gray-600 leading-relaxed mb-4">
                                    We use the information we collect to:
                                </p>
                                <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                                    <li>Provide, maintain, and improve our services</li>
                                    <li>Process event registrations and payments</li>
                                    <li>Send you event confirmations and updates</li>
                                    <li>Communicate with you about our services</li>
                                    <li>Detect and prevent fraud or abuse</li>
                                    <li>Comply with legal obligations</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Information Sharing</h2>
                        <p className="text-gray-600 leading-relaxed mb-4">
                            We may share your information with:
                        </p>
                        <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                            <li><strong>Event Organizers:</strong> When you register for an event, we share necessary information with the organizer</li>
                            <li><strong>Service Providers:</strong> Third parties who perform services on our behalf (payment processing, email delivery)</li>
                            <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
                        </ul>
                        <p className="text-gray-600 leading-relaxed mt-4">
                            We do not sell your personal information to third parties.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Data Security</h2>
                        <p className="text-gray-600 leading-relaxed">
                            We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no internet transmission is completely secure, and we cannot guarantee absolute security.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Cookies and Tracking</h2>
                        <p className="text-gray-600 leading-relaxed mb-4">
                            We use cookies and similar tracking technologies to:
                        </p>
                        <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                            <li>Remember your preferences and settings</li>
                            <li>Understand how you use our platform</li>
                            <li>Improve your experience</li>
                            <li>Provide targeted content</li>
                        </ul>
                        <p className="text-gray-600 leading-relaxed mt-4">
                            You can control cookies through your browser settings.
                        </p>
                    </section>

                    <section>
                        <div className="flex items-start mb-4">
                            <UserCheck className="w-6 h-6 text-indigo-600 mr-3 mt-1" />
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">6. Your Rights</h2>
                                <p className="text-gray-600 leading-relaxed mb-4">
                                    You have the right to:
                                </p>
                                <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                                    <li>Access your personal information</li>
                                    <li>Correct inaccurate data</li>
                                    <li>Request deletion of your data</li>
                                    <li>Opt-out of marketing communications</li>
                                    <li>Export your data</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Data Retention</h2>
                        <p className="text-gray-600 leading-relaxed">
                            We retain your personal information for as long as necessary to provide our services and comply with legal obligations. When you delete your account, we will delete or anonymize your personal information within a reasonable timeframe.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Children's Privacy</h2>
                        <p className="text-gray-600 leading-relaxed">
                            Our services are not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If you believe we have collected information from a child, please contact us immediately.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Changes to Privacy Policy</h2>
                        <p className="text-gray-600 leading-relaxed">
                            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Contact Us</h2>
                        <p className="text-gray-600 leading-relaxed">
                            If you have any questions about this Privacy Policy, please contact us at{' '}
                            <Link to="/contact" className="text-indigo-600 hover:text-indigo-700 font-medium">
                                our contact page
                            </Link>
                            .
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Privacy;
