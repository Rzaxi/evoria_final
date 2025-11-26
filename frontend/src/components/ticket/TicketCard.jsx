import React, { useEffect, useRef } from 'react';
import { Calendar, MapPin, Download, Share2, CheckCircle, Loader } from 'lucide-react';
import QRCode from 'qrcode';
import { toast } from 'react-toastify';

const TicketCard = ({
    event,
    registration,
    user,
    attendanceToken,
    invoiceNumber,
    onDownload,
    showDownloadButton = true,
    isDownloading = false
}) => {
    const qrCanvasRef = useRef(null);

    // Generate QR Code when component mounts or attendanceToken changes
    useEffect(() => {
        if (qrCanvasRef.current && attendanceToken) {
            console.log('Generating QR Code for token:', attendanceToken);
            QRCode.toCanvas(qrCanvasRef.current, attendanceToken, {
                width: 160,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            }, (error) => {
                if (error) {
                    console.error('QR Code generation error:', error);
                    // Fallback: try with simple text
                    console.log('Using fallback QR code');
                    QRCode.toCanvas(qrCanvasRef.current, '1918148152', {
                        width: 160,
                        margin: 2,
                        color: {
                            dark: '#000000',
                            light: '#FFFFFF'
                        }
                    });
                } else {
                    console.log('QR Code generated successfully!');
                }
            });
        } else {
            console.log('QR Canvas or attendance token not available:', {
                hasCanvas: !!qrCanvasRef.current,
                token: attendanceToken
            });
        }
    }, [attendanceToken]);

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: `E-Ticket: ${event?.judul}`,
                text: `Saya akan menghadiri ${event?.judul}`,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            toast.success('Link tiket berhasil disalin');
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-ticket-card>
            {/* Clean Status Header */}
            <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-black rounded-full mb-4">
                    <CheckCircle className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Transaksi Berhasil</h1>
                <p className="text-gray-600">E-Tiket telah diterbitkan dan siap digunakan</p>
            </div>

            {/* Main Content Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Event Information Section */}
                <div className="p-8 border-b border-gray-100">
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex-1">
                            <h2 className="text-xl font-bold text-gray-900 mb-2">{event?.judul}</h2>
                            <div className="space-y-2 text-sm text-gray-600">
                                <div className="flex items-center">
                                    <Calendar className="w-4 h-4 mr-2" />
                                    <span>
                                        {new Date(event?.tanggal).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric'
                                        })} • {event?.waktu_mulai || event?.waktu} WIB
                                    </span>
                                </div>
                                <div className="flex items-center">
                                    <MapPin className="w-4 h-4 mr-2" />
                                    <span>{event?.lokasi}</span>
                                </div>
                            </div>
                        </div>
                        <div className="ml-6 text-right">
                            <p className="text-sm text-gray-500 mb-1">Total Pembayaran</p>
                            <p className="text-2xl font-bold text-gray-900">
                                {event?.biaya > 0 ? `Rp ${event.biaya.toLocaleString('id-ID')}` : 'GRATIS'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Transaction Details Section */}
                <div className="p-8 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-6">Detail Transaksi</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Nomor Invoice</p>
                            <p className="font-mono text-sm font-medium text-gray-900 break-all">
                                {invoiceNumber || '#INV-' + registration?.id}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Status</p>
                            <p className="text-sm font-medium text-green-600">
                                {registration?.status || 'Confirmed'}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Tanggal</p>
                            <p className="text-sm font-medium text-gray-900">
                                {new Date(registration?.createdAt || Date.now()).toLocaleDateString('id-ID', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric'
                                })}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Jumlah Tiket</p>
                            <p className="text-sm font-medium text-gray-900">1 Tiket</p>
                        </div>
                    </div>
                </div>

                {/* Buyer Information Section */}
                <div className="p-8 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-6">Informasi Pembeli</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Nama Lengkap</p>
                            <p className="text-sm font-medium text-gray-900">{user?.nama_lengkap}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Email</p>
                            <p className="text-sm font-medium text-gray-900 break-all">{user?.email}</p>
                        </div>
                    </div>
                </div>

                {/* QR Code Section */}
                <div className="p-8">
                    <div className="text-center">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">QR Code E-Tiket</h3>
                        <p className="text-sm text-gray-600 mb-8">Tunjukkan QR code ini saat masuk ke lokasi event</p>

                        <div className="inline-block p-6 bg-white border-2 border-gray-200 rounded-2xl mb-4 relative">
                            <canvas
                                ref={qrCanvasRef}
                                width="160"
                                height="160"
                                style={{
                                    display: "block",
                                    margin: "0 auto"
                                }}
                            />
                            {!attendanceToken && (
                                <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                                    <span className="text-gray-500 text-sm">Loading QR...</span>
                                </div>
                            )}
                        </div>

                        {/* Attendance Code */}
                        <div className="mb-8">
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 max-w-sm mx-auto">
                                <h4 className="text-sm font-semibold text-blue-900 mb-2">Kode Kehadiran</h4>
                                <div className="bg-white border border-blue-300 rounded-lg p-3">
                                    <span className="text-2xl font-mono font-bold text-blue-900 tracking-widest">
                                        {attendanceToken || 'LOADING...'}
                                    </span>
                                </div>
                                <p className="text-xs text-blue-700 mt-2">
                                    Gunakan kode ini jika QR scanner bermasalah
                                </p>
                            </div>
                        </div>

                        {/* Action Buttons - Hidden during download */}
                        {!isDownloading && (
                            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto" id="ticket-actions">
                                {showDownloadButton && onDownload && (
                                    <button
                                        onClick={onDownload}
                                        className="flex-1 flex items-center justify-center px-6 py-3 rounded-xl transition-colors font-medium bg-black text-white hover:bg-gray-800"
                                    >
                                        <Download className="w-4 h-4 mr-2" />
                                        Download E-Tiket
                                    </button>
                                )}
                                <button
                                    onClick={handleShare}
                                    className="flex-1 flex items-center justify-center px-6 py-3 rounded-xl transition-colors font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
                                >
                                    <Share2 className="w-4 h-4 mr-2" />
                                    Bagikan
                                </button>
                            </div>
                        )}

                        <div className="mt-6 p-4 bg-gray-50 rounded-xl text-left max-w-md mx-auto">
                            <p className="text-xs text-gray-600">
                                <strong>Catatan:</strong> Simpan e-tiket ini dengan baik. Tunjukkan QR code atau berikan kode kehadiran kepada panitia untuk masuk ke lokasi event.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TicketCard;
