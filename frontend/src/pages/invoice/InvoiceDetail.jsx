import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { invoiceAPI } from '../../services/api';
import { toast } from 'react-toastify';
import TicketCard from '../../components/ticket/TicketCard';

const InvoiceDetail = () => {
    const { invoiceNumber } = useParams();
    const navigate = useNavigate();
    const [invoice, setInvoice] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [attendanceToken, setAttendanceToken] = useState(null);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (!invoiceNumber) {
            navigate('/');
            return;
        }

        fetchInvoiceDetails();
    }, [invoiceNumber]);

    const fetchInvoiceDetails = async () => {
        try {
            // Get all user invoices and find by invoice number
            const response = await invoiceAPI.getUserInvoices();
            const userInvoice = response.data.data.find(inv =>
                inv.invoice_number === invoiceNumber
            );

            if (userInvoice) {
                // Get detailed invoice
                const detailResponse = await invoiceAPI.getById(userInvoice.id);
                setInvoice(detailResponse.data.data);

                // Fetch attendance token if event exists
                if (detailResponse.data.data.event) {
                    const token = localStorage.getItem('token');
                    try {
                        const tokenResponse = await fetch(`http://localhost:3000/api/events/${detailResponse.data.data.event_id}/attendance-token`, {
                            headers: { 'Authorization': `Bearer ${token}` }
                        }).then(res => res.json());
                        if (tokenResponse.success) {
                            setAttendanceToken(tokenResponse.attendance_token);
                        }
                    } catch (err) {
                        console.error('Failed to fetch attendance token:', err);
                    }
                }
            } else {
                toast.error('Invoice tidak ditemukan');
                navigate('/');
            }
        } catch (error) {
            console.error('Error fetching invoice details:', error);
            toast.error('Gagal memuat detail invoice');
            navigate('/');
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

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!invoice) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Invoice Tidak Ditemukan</h2>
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
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Kembali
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

            {/* Ticket Card */}
            {invoice?.event && invoice?.registration && (
                <TicketCard
                    event={invoice.event}
                    registration={{
                        ...invoice.registration,
                        status: 'confirmed',
                        createdAt: invoice.issued_date
                    }}
                    user={user}
                    attendanceToken={attendanceToken || invoice.registration?.attendance_token}
                    invoiceNumber={invoice.invoice_number}
                    onDownload={handleDownloadInvoice}
                    showDownloadButton={true}
                />
            )}
        </div>
    );
};

export default InvoiceDetail;
