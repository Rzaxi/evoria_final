import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const Terms = () => {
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
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms of Service</h1>
                    <p className="text-gray-600">Last updated: November 26, 2025</p>
                </div>

                {/* Content */}
                <div className="bg-white rounded-2xl shadow-sm p-8 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Acceptance of Terms</h2>
                        <p className="text-gray-600 leading-relaxed">
                            By accessing and using Evoria's platform, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by these terms, please do not use this service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Use License</h2>
                        <p className="text-gray-600 leading-relaxed mb-4">
                            Permission is granted to temporarily access the materials on Evoria's platform for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
                        </p>
                        <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                            <li>Modify or copy the materials</li>
                            <li>Use the materials for any commercial purpose or public display</li>
                            <li>Attempt to reverse engineer any software contained on Evoria's platform</li>
                            <li>Remove any copyright or other proprietary notations from the materials</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Event Registration and Tickets</h2>
                        <p className="text-gray-600 leading-relaxed">
                            When you register for an event through Evoria, you agree to provide accurate and complete information. Ticket purchases are final and non-refundable unless otherwise stated by the event organizer or required by applicable law.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Event Organizer Responsibilities</h2>
                        <p className="text-gray-600 leading-relaxed">
                            Event organizers are responsible for the accuracy of event information, timely communication with participants, and delivering the event as advertised. Evoria acts as a platform and is not responsible for the content or conduct of events.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Payment and Fees</h2>
                        <p className="text-gray-600 leading-relaxed">
                            All payments are processed securely through our payment partners. Service fees and transaction charges apply as displayed during checkout. Event organizers are responsible for any applicable taxes.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Cancellations and Refunds</h2>
                        <p className="text-gray-600 leading-relaxed">
                            Refund policies are set by individual event organizers. Evoria facilitates the refund process but is not liable for organizer refund decisions. Contact the event organizer directly for refund requests.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">7. User Conduct</h2>
                        <p className="text-gray-600 leading-relaxed mb-4">
                            Users agree not to:
                        </p>
                        <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                            <li>Violate any applicable laws or regulations</li>
                            <li>Infringe on intellectual property rights</li>
                            <li>Harass, abuse, or harm other users</li>
                            <li>Submit false or misleading information</li>
                            <li>Interfere with the platform's operation</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Privacy and Data</h2>
                        <p className="text-gray-600 leading-relaxed">
                            Your use of Evoria is also governed by our Privacy Policy. Please review our Privacy Policy to understand our practices regarding your personal data.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Limitation of Liability</h2>
                        <p className="text-gray-600 leading-relaxed">
                            Evoria shall not be liable for any damages arising from the use or inability to use our platform, including but not limited to direct, indirect, incidental, punitive, and consequential damages.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Changes to Terms</h2>
                        <p className="text-gray-600 leading-relaxed">
                            We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting. Continued use of the platform constitutes acceptance of modified terms.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Contact Information</h2>
                        <p className="text-gray-600 leading-relaxed">
                            If you have any questions about these Terms, please contact us at{' '}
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

export default Terms;
