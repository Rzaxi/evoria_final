import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { paymentAPI, invoiceAPI } from '../../services/api';
import { toast } from 'react-toastify';
import TicketCard from '../../components/ticket/TicketCard';

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [payment, setPayment] = useState(null);
    const [invoice, setInvoice] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [attendanceToken, setAttendanceToken] = useState(null);
    const [retryCount, setRetryCount] = useState(0);
    const [willRedirect, setWillRedirect] = useState(false);
    const user = JSON.parse(localStorage.getItem('user'));

    const orderId = searchParams.get('order_id');
    const MAX_RETRIES = 10;

    useEffect(() => {
        if (!orderId) {
            navigate('/');
            return;
        }

        fetchPaymentDetails();
    }, [orderId]);

    const fetchPaymentDetails = async () => {
        try {
            console.log('Checking payment status for order:', orderId);
            const response = await paymentAPI.checkStatus(orderId);
            console.log('Payment status response:', response.data);
            setPayment(response.data.data);

            // If payment is successful, fetch invoice and attendance token
            if (response.data.data.payment_status === 'paid' && response.data.data.registration) {
                // Find invoice by registration
                const invoicesResponse = await invoiceAPI.getUserInvoices();
                const userInvoice = invoicesResponse.data.data.find(inv =>
                    inv.registration_id === response.data.data.registration.id
                );
                if (userInvoice) {
                    setInvoice(userInvoice);
                }

                // Fetch attendance token
                const token = localStorage.getItem('token');
                try {
                    const tokenResponse = await fetch(`http://localhost:3000/api/events/${response.data.data.event_id}/attendance-token`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    }).then(res => res.json());
                    if (tokenResponse.success) {
                        setAttendanceToken(tokenResponse.attendance_token);
                    }
                } catch (err) {
                    console.error('Failed to fetch attendance token:', err);
                }

                toast.success('Registrasi berhasil! Redirecting ke invoice...');

                // Auto redirect to invoice after 2 seconds
                setWillRedirect(true);
                setTimeout(() => {
                    if (userInvoice) {
                        navigate(`/invoice/${userInvoice.invoice_number}`);
                    }
                }, 2000);
            } else if (response.data.data.payment_status === 'pending') {
                // Retry with limit
                if (retryCount < MAX_RETRIES) {
                    setRetryCount(prev => prev + 1);
                    toast.info(`Menunggu konfirmasi pembayaran... (${retryCount + 1}/${MAX_RETRIES})`);
                    setTimeout(() => {
                        fetchPaymentDetails();
                    }, 3000);
                } else {
                    toast.warning('Pembayaran masih pending. Silakan refresh halaman atau complete payment secara manual.');
                }
            }
        } catch (error) {
            console.error('Error fetching payment details:', error);
            toast.error('Gagal memuat detail pembayaran');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownloadInvoice = async () => {
        if (!invoice) return;

        try {
            const response = await invoiceAPI.downloadPDF(invoice.id);

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Invoice-${invoice.invoice_number}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            toast.success('Invoice berhasil didownload!');
        } catch (error) {
            console.error('Error downloading invoice:', error);
            toast.error('Gagal mendownload invoice');
        }
    };

    const handleCompletePayment = async () => {
        try {
            setIsLoading(true);
            toast.info('Memproses pembayaran...');

            // Call simulate endpoint
            const response = await paymentAPI.simulatePayment(orderId);

            if (response.data.success) {
                toast.success('Pembayaran berhasil dikonfirmasi!');
                // Refresh payment details
                await fetchPaymentDetails();
            }
        } catch (error) {
            console.error('Error completing payment:', error);
            toast.error('Gagal mengkonfirmasi pembayaran');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!payment) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Pembayaran Tidak Ditemukan</h2>
                    <button
                        onClick={() => navigate('/')}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                    >
                        Kembali ke Beranda
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between py-4">
                        <button
                            onClick={() => navigate('/')}
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Beranda
                        </button>
                        <h1 className="text-lg font-semibold text-gray-900">E-Tiket</h1>
                        <button
                            onClick={() => navigate('/profile/settings?tab=my-events')}
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                        >
                            Lihat Event Saya
                        </button>
                    </div>
                </div>
            </header>

            {/* Payment Pending State */}
            {payment?.payment_status === 'pending' && (
                <div className="max-w-2xl mx-auto px-4 py-16">
                    <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                        <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-600 border-t-transparent"></div>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Menunggu Konfirmasi Pembayaran</h2>
                        <p className="text-gray-600 mb-6">
                            Pembayaran Anda sedang diproses oleh Xendit.
                            {retryCount < MAX_RETRIES && ` Checking status... (${retryCount}/${MAX_RETRIES})`}
                        </p>

                        <div className="bg-blue-50 rounded-xl p-6 mb-6">
                            <p className="text-sm text-blue-800 mb-4">
                                <strong>Mode Sandbox:</strong> Untuk testing, Anda bisa complete payment secara manual
                            </p>
                            <button
                                onClick={handleCompletePayment}
                                disabled={isLoading}
                                className="w-full sm:w-auto px-8 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                ✓ Complete Payment (Sandbox)
                            </button>
                        </div>

                        <div className="space-y-2 text-sm text-gray-600">
                            <p><strong>Order ID:</strong> {payment.order_id}</p>
                            <p><strong>Amount:</strong> Rp {parseInt(payment.amount).toLocaleString('id-ID')}</p>
                        </div>

                        <div className="mt-6 flex gap-3 justify-center">
                            <button
                                onClick={() => window.location.reload()}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                            >
                                Refresh
                            </button>
                            <button
                                onClick={() => navigate('/')}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                            >
                                Kembali ke Beranda
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Success - Show Ticket */}
            {payment?.payment_status === 'paid' && payment?.event && payment?.registration && (
                <>
                    {willRedirect && (
                        <div className="fixed top-4 right-4 z-50 bg-green-100 border border-green-400 text-green-800 px-6 py-3 rounded-lg shadow-lg">
                            ✓ Success! Redirecting to invoice...
                        </div>
                    )}
                    <TicketCard
                        event={payment.event}
                        registration={{
                            ...payment.registration,
                            status: 'confirmed'
                        }}
                        user={user}
                        attendanceToken={attendanceToken || payment.registration?.attendance_token}
                        invoiceNumber={invoice?.invoice_number}
                        onDownload={invoice ? handleDownloadInvoice : null}
                        showDownloadButton={!!invoice}
                    />
                </>
            )}
        </div>
    );
};

export default PaymentSuccess;
