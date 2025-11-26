import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
    Camera,
    Users,
    CheckCircle,
    XCircle,
    Download,
    Search,
    Filter,
    RefreshCw,
    Clock,
    UserCheck,
    AlertCircle,
    CameraOff,
    ArrowLeft,
    Calendar,
    MapPin,
    Eye,
    FileText,
    MoreVertical
} from 'lucide-react';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const AttendanceManagement = () => {
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [events, setEvents] = useState([]);
    const [participants, setParticipants] = useState([]);
    const [scannerActive, setScannerActive] = useState(false);
    const [scannerLoading, setScannerLoading] = useState(false);
    const [scannerError, setScannerError] = useState(null);
    const [manualInputActive, setManualInputActive] = useState(false);
    const [manualToken, setManualToken] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [loading, setLoading] = useState(false);

    const scannerRef = useRef(null);
    const html5QrCodeRef = useRef(null);
    const isProcessingScanRef = useRef(false);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        try {
            setLoading(true);
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch('http://localhost:3000/admin/attendance-events', {
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });

            const data = await response.json();
            if (data.success) {
                setEvents(data.data);
            } else {
                // Mock data for development
                setEvents([
                    {
                        id: 1,
                        judul: 'Workshop Web Development',
                        tanggal: '2024-11-25',
                        waktu_mulai: '09:00',
                        waktu_selesai: '17:00',
                        lokasi: 'Jakarta Convention Center',
                        status_event: 'active',
                        registeredCount: 50,
                        organizer_name: 'Tech Academy'
                    }
                ]);
            }
        } catch (error) {
            console.error('Error loading events:', error);
            toast.error('Gagal memuat data event');
        } finally {
            setLoading(false);
        }
    };

    const loadParticipants = async (eventId) => {
        try {
            setLoading(true);
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch(`http://localhost:3000/admin/events/${eventId}/participants`, {
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });

            const data = await response.json();
            console.log('Participants response:', {
                success: data.success,
                participantsCount: data.data?.length || 0,
                error: data.message
            });

            if (data.success) {
                setParticipants(data.data || []);
            } else {
                console.error('API returned error:', data.message);
                toast.error(data.message || 'Gagal memuat data peserta');
                setParticipants([]); // Empty array instead of mock data
            }
        } catch (error) {
            console.error('Error loading participants:', error);
            toast.error('Gagal memuat data peserta');
        } finally {
            setLoading(false);
        }
    };

    const markAttendance = async (attendanceToken) => {
        try {
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch('http://localhost:3000/admin/attendance/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    attendance_token: attendanceToken,
                    event_id: selectedEvent.id
                })
            });

            const data = await response.json();

            if (response.ok) {
                toast.success(`Kehadiran ${data.participant?.User?.nama || 'peserta'} berhasil dicatat!`);
                await loadParticipants(selectedEvent.id);
            } else {
                toast.error(data.message || 'Gagal mencatat kehadiran');
            }
        } catch (error) {
            console.error('Error marking attendance:', error);
            toast.error('Terjadi kesalahan saat mencatat kehadiran');
        }
    };

    const initializeScanner = useCallback(async () => {
        if (!scannerRef.current || html5QrCodeRef.current) return;

        try {
            setScannerLoading(true);
            setScannerError(null);

            const html5QrCode = new Html5Qrcode("qr-scanner");
            html5QrCodeRef.current = html5QrCode;

            const config = {
                fps: 10,
                qrbox: { width: 250, height: 250 }
            };

            await html5QrCode.start(
                { facingMode: "environment" },
                config,
                async (decodedText) => {
                    if (isProcessingScanRef.current) return;
                    isProcessingScanRef.current = true;
                    try {
                        await markAttendance(decodedText);
                        stopScanner();
                    } catch (err) {
                        console.error('Error on decode:', err);
                    } finally {
                        isProcessingScanRef.current = false;
                    }
                },
                (errorMessage) => {
                    // Ignore scanning errors
                }
            );

            setScannerLoading(false);
        } catch (error) {
            console.error('Scanner initialization error:', error);
            setScannerError('Gagal memuat scanner: ' + error.message);
            setScannerLoading(false);
        }
    }, []);

    const stopScanner = useCallback(() => {
        try {
            if (html5QrCodeRef.current) {
                html5QrCodeRef.current.stop().then(() => {
                    html5QrCodeRef.current = null;
                    setScannerActive(false);
                    setScannerLoading(false);
                    setScannerError(null);
                }).catch(err => {
                    console.error('Failed to stop scanner:', err);
                    html5QrCodeRef.current = null;
                    setScannerActive(false);
                    setScannerLoading(false);
                    setScannerError(null);
                });
            } else {
                setScannerActive(false);
                setScannerLoading(false);
                setScannerError(null);
            }
        } catch (error) {
            console.error('Error stopping scanner:', error);
            html5QrCodeRef.current = null;
            setScannerActive(false);
            setScannerLoading(false);
            setScannerError(null);
        }
    }, []);

    const toggleScanner = () => {
        if (scannerActive) {
            stopScanner();
        } else {
            setManualInputActive(false);
            setScannerLoading(true);
            setScannerActive(true);
            setTimeout(initializeScanner, 100);
        }
    };

    const toggleManualInput = () => {
        if (manualInputActive) {
            setManualInputActive(false);
            setManualToken('');
        } else {
            if (scannerActive) {
                stopScanner();
            }
            setManualInputActive(true);
        }
    };

    const handleManualSubmit = async (e) => {
        e.preventDefault();
        if (!manualToken.trim()) {
            toast.error('Masukkan kode kehadiran terlebih dahulu');
            return;
        }

        try {
            await markAttendance(manualToken.trim());
            setManualToken('');
            setManualInputActive(false);
        } catch (error) {
            console.error('Manual attendance error:', error);
        }
    };

    const getEventRealTimeStatus = (event) => {
        if (!event || !event.tanggal) return 'unknown';

        const now = new Date();
        const eventDate = new Date(event.tanggal);

        if (!event.waktu_mulai || !event.waktu_selesai) {
            const eventEndOfDay = new Date(eventDate);
            eventEndOfDay.setHours(23, 59, 59, 999);

            if (now > eventEndOfDay) return 'completed';
            if (now.toDateString() === eventDate.toDateString()) return 'ongoing';
            return 'upcoming';
        }

        const [startHour, startMinute] = event.waktu_mulai.split(':').map(Number);
        const [endHour, endMinute] = event.waktu_selesai.split(':').map(Number);

        const eventStart = new Date(eventDate);
        eventStart.setHours(startHour, startMinute, 0, 0);

        const eventEnd = new Date(eventDate);
        eventEnd.setHours(endHour, endMinute, 0, 0);

        if (eventEnd < eventStart) {
            eventEnd.setDate(eventEnd.getDate() + 1);
        }

        if (now < eventStart) return 'upcoming';
        if (now >= eventStart && now <= eventEnd) return 'ongoing';
        return 'completed';
    };

    const getEventStatusDisplay = (event) => {
        const realTimeStatus = getEventRealTimeStatus(event);

        switch (realTimeStatus) {
            case 'ongoing':
                return { text: 'Berlangsung', color: 'bg-blue-100 text-blue-800' };
            case 'completed':
                return { text: 'Selesai', color: 'bg-gray-100 text-gray-800' };
            case 'upcoming':
                return { text: 'Akan Datang', color: 'bg-green-100 text-green-800' };
            default:
                return { text: 'Aktif', color: 'bg-green-100 text-green-800' };
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const exportAttendance = () => {
        const exportData = participants.map(p => ({
            'Nama': p.nama_lengkap,
            'Email': p.email,
            'No HP': p.no_handphone,
            'Status': p.attended_at ? 'Hadir' : 'Belum Hadir',
            'Waktu Hadir': p.attended_at ? new Date(p.attended_at).toLocaleString('id-ID') : '-'
        }));

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Data Kehadiran');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(data, `kehadiran-${selectedEvent?.judul || 'event'}-${new Date().toISOString().split('T')[0]}.xlsx`);

        toast.success('Data kehadiran berhasil diekspor');
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (html5QrCodeRef.current) {
                html5QrCodeRef.current.stop().catch(console.error);
            }
        };
    }, []);

    if (!selectedEvent) {
        return (
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-8">
                        <div className="flex items-center space-x-3 mb-2">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <UserCheck className="w-6 h-6 text-blue-600" />
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900">Manajemen Kehadiran Admin</h1>
                        </div>
                        <p className="text-gray-600">Kelola kehadiran peserta untuk semua event dari semua EO</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-xl font-bold text-gray-900">Pilih Event</h2>
                            <p className="text-gray-600 text-sm mt-1">Klik event untuk manage kehadiran</p>
                        </div>

                        {loading ? (
                            <div className="p-12 text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                <p className="text-gray-600">Memuat data...</p>
                            </div>
                        ) : events.length === 0 ? (
                            <div className="p-12 text-center">
                                <UserCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum Ada Event</h3>
                                <p className="text-gray-600">Event aktif akan muncul di sini</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-200">
                                {events.map((event) => {
                                    const eventStatus = getEventStatusDisplay(event);

                                    return (
                                        <div
                                            key={event.id}
                                            onClick={() => {
                                                setSelectedEvent(event);
                                                loadParticipants(event.id);
                                            }}
                                            className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <h3 className="text-lg font-bold text-gray-900">{event.judul}</h3>
                                                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${eventStatus.color}`}>
                                                            {eventStatus.text}
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2">
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Calendar className="w-4 h-4 mr-2" />
                                                            {formatDate(event.tanggal)}
                                                        </div>
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Clock className="w-4 h-4 mr-2" />
                                                            {event.waktu_mulai} - {event.waktu_selesai}
                                                        </div>
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <MapPin className="w-4 h-4 mr-2" />
                                                            {event.lokasi}
                                                        </div>
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Users className="w-4 h-4 mr-2" />
                                                            {event.registeredCount} peserta
                                                        </div>
                                                    </div>

                                                    {event.organizer_name && (
                                                        <div>
                                                            <span className="text-sm text-gray-500">EO: </span>
                                                            <span className="text-sm font-medium text-gray-700">{event.organizer_name}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <button
                        onClick={() => {
                            setSelectedEvent(null);
                            setParticipants([]);
                            if (scannerActive) stopScanner();
                            setManualInputActive(false);
                        }}
                        className="flex items-center text-blue-600 hover:text-blue-700 mb-4"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Kembali ke Daftar Event
                    </button>

                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">{selectedEvent.judul}</h1>
                            <p className="text-gray-600">Kelola kehadiran peserta event ini</p>
                        </div>

                        <div className="flex space-x-3">
                            <button
                                onClick={exportAttendance}
                                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Export Data
                            </button>
                        </div>
                    </div>
                </div>

                {/* Scanner Controls */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-6">
                    <div className="p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Scan Kehadiran</h2>

                        <div className="flex space-x-4 mb-4">
                            <button
                                onClick={toggleScanner}
                                disabled={scannerLoading}
                                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-colors ${scannerActive
                                    ? 'bg-red-600 text-white hover:bg-red-700'
                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                    } disabled:opacity-50`}
                            >
                                {scannerLoading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        Loading...
                                    </>
                                ) : scannerActive ? (
                                    <>
                                        <CameraOff className="w-4 h-4 mr-2" />
                                        Stop Scanner
                                    </>
                                ) : (
                                    <>
                                        <Camera className="w-4 h-4 mr-2" />
                                        Start QR Scanner
                                    </>
                                )}
                            </button>

                            <button
                                onClick={toggleManualInput}
                                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-colors ${manualInputActive
                                    ? 'bg-gray-600 text-white hover:bg-gray-700'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <FileText className="w-4 h-4 mr-2" />
                                {manualInputActive ? 'Close Manual' : 'Manual Input'}
                            </button>
                        </div>

                        {/* QR Scanner */}
                        {scannerActive && (
                            <div className="mb-4">
                                {scannerError ? (
                                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                        <div className="flex items-center">
                                            <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                                            <span className="text-red-700">{scannerError}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-gray-100 rounded-lg p-4">
                                        <div id="qr-scanner" ref={scannerRef} className="w-full max-w-sm mx-auto"></div>
                                        <p className="text-center text-sm text-gray-600 mt-2">
                                            Arahkan kamera ke QR code peserta
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Manual Input */}
                        {manualInputActive && (
                            <form onSubmit={handleManualSubmit} className="mb-4">
                                <div className="flex space-x-3">
                                    <input
                                        type="text"
                                        value={manualToken}
                                        onChange={(e) => setManualToken(e.target.value)}
                                        placeholder="Masukkan kode kehadiran..."
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Submit
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>

                {/* Participants Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-900">Daftar Peserta</h2>
                            <div className="flex items-center space-x-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Cari peserta..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Nama</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">No HP</th>
                                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Status</th>
                                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Waktu Hadir</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {participants
                                    .filter(p =>
                                        p.nama_lengkap.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        p.email.toLowerCase().includes(searchTerm.toLowerCase())
                                    )
                                    .map((participant) => (
                                        <tr key={participant.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900">{participant.nama_lengkap}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-600">{participant.email}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-600">{participant.no_handphone}</div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {participant.attended_at ? (
                                                    <div className="inline-flex items-center text-green-600">
                                                        <CheckCircle className="w-4 h-4 mr-1" />
                                                        <span className="text-sm font-medium">Hadir</span>
                                                    </div>
                                                ) : (
                                                    <div className="inline-flex items-center text-red-600">
                                                        <XCircle className="w-4 h-4 mr-1" />
                                                        <span className="text-sm font-medium">Belum Hadir</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="text-sm text-gray-600">
                                                    {participant.attended_at
                                                        ? new Date(participant.attended_at).toLocaleString('id-ID')
                                                        : '-'
                                                    }
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceManagement;
