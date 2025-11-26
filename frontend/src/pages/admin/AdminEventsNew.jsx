import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Plus,
    Edit,
    Trash2,
    Eye,
    Calendar,
    Users,
    Clock,
    AlertTriangle,
    Search,
    Filter,
    Download,
    FileSpreadsheet,
    Tag,
    TrendingUp,
    MapPin,
    DollarSign,
    Star,
    Activity,
    BarChart3,
    CheckCircle,
    XCircle,
    Image as ImageIcon,
    ExternalLink
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { toast } from 'react-toastify';

const AdminEventsNew = () => {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [sortBy, setSortBy] = useState('date');
    const [viewMode, setViewMode] = useState('grid'); // grid or list
    const [stats, setStats] = useState({});

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch(`http://localhost:3000/admin/events`, {
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });
            const data = await response.json();

            if (data.success) {
                const eventsData = data.events || [];
                console.log('Fetched events from ALL EOs:', eventsData.length, 'events');
                setEvents(eventsData);
                calculateStats(eventsData);
            } else {
                console.log('API returned success=false');
                toast.error('Gagal mengambil data event');
                setEvents([]);
            }
        } catch (error) {
            console.error('Error fetching events:', error);
            toast.error('Terjadi kesalahan saat mengambil data');
            setEvents([]);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (eventsData) => {
        const now = new Date();
        const activeEvents = eventsData.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate > now;
        });
        const completedEvents = eventsData.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate <= now;
        });
        const totalParticipants = eventsData.reduce((sum, event) => sum + (event.registeredCount || 0), 0);
        const totalRevenue = eventsData.reduce((sum, event) => sum + ((event.biaya || 0) * (event.registeredCount || 0)), 0);

        setStats({
            total: eventsData.length,
            active: activeEvents.length,
            completed: completedEvents.length,
            totalParticipants,
            totalRevenue
        });
    };

    const getEventStatus = (event) => {
        const now = new Date();
        const eventDate = new Date(event.date);
        const diffHours = (eventDate - now) / (1000 * 60 * 60);

        if (diffHours < 0) {
            return {
                status: 'completed',
                label: 'Selesai',
                color: 'bg-gray-100 text-gray-800 border-gray-200',
                icon: CheckCircle
            };
        } else if (diffHours < 24) {
            return {
                status: 'soon',
                label: 'Segera Dimulai',
                color: 'bg-orange-100 text-orange-800 border-orange-200',
                icon: Clock
            };
        } else {
            return {
                status: 'active',
                label: 'Aktif',
                color: 'bg-green-100 text-green-800 border-green-200',
                icon: Activity
            };
        }
    };

    const getCategoryColor = (kategori) => {
        const colors = {
            'Workshop': 'bg-blue-100 text-blue-800 border-blue-200',
            'Seminar': 'bg-purple-100 text-purple-800 border-purple-200',
            'Training': 'bg-green-100 text-green-800 border-green-200',
            'Webinar': 'bg-indigo-100 text-indigo-800 border-indigo-200',
            'Competition': 'bg-red-100 text-red-800 border-red-200',
            'Conference': 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
        return colors[kategori] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getDifficultyColor = (difficulty) => {
        const colors = {
            'Beginner': 'bg-green-100 text-green-800 border-green-200',
            'Intermediate': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'Advanced': 'bg-red-100 text-red-800 border-red-200'
        };
        return colors[difficulty] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const exportEventParticipants = async (eventId, eventTitle) => {
        try {
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch(`http://localhost:3000/admin/events/${eventId}/participants`, {
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });
            const data = await response.json();

            if (data.success && data.data) {
                const participants = data.data.map(p => ({
                    'Nama': p.User?.nama_lengkap || p.user?.name || 'N/A',
                    'Email': p.User?.email || p.user?.email || 'N/A',
                    'Telepon': p.User?.no_handphone || p.user?.phone || 'N/A',
                    'Alamat': p.User?.alamat || 'N/A',
                    'Pendidikan': p.User?.pendidikan_terakhir || 'N/A',
                    'Tanggal Daftar': new Date(p.createdAt).toLocaleDateString('id-ID'),
                    'Status': p.status || 'confirmed'
                }));

                if (participants.length === 0) {
                    toast.warning('Belum ada peserta yang terdaftar untuk event ini');
                    return;
                }

                const worksheet = XLSX.utils.json_to_sheet(participants);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, 'Participants');

                const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
                const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                saveAs(blob, `peserta-${eventTitle.replace(/\s+/g, '-').toLowerCase()}.xlsx`);

                toast.success(`Data ${participants.length} peserta berhasil diekspor`);
            } else {
                toast.error('Gagal mengambil data peserta');
            }
        } catch (error) {
            console.error('Error exporting participants:', error);
            toast.error('Gagal mengekspor data peserta');
        }
    };

    const deleteEvent = async (eventId, eventTitle) => {
        if (!window.confirm(`Apakah Anda yakin ingin menghapus event "${eventTitle}"?`)) return;

        try {
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch(`http://localhost:3000/admin/events/${eventId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setEvents(events.filter(event => event.id !== eventId));
                toast.success('Event berhasil dihapus');
                // Recalculate stats
                const updatedEvents = events.filter(event => event.id !== eventId);
                calculateStats(updatedEvents);
            } else {
                toast.error(data.message || 'Gagal menghapus event');
            }
        } catch (error) {
            console.error('Error deleting event:', error);
            toast.error('Gagal menghapus event');
        }
    };

    // Filter and sort events
    const filteredAndSortedEvents = events
        .filter(event => {
            const matchesSearch = event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                event.lokasi?.toLowerCase().includes(searchTerm.toLowerCase());

            let matchesStatus = true;
            if (statusFilter !== 'all') {
                const eventStatus = getEventStatus(event);
                matchesStatus = eventStatus.status === statusFilter;
            }

            let matchesCategory = true;
            if (categoryFilter !== 'all') {
                matchesCategory = event.kategori === categoryFilter;
            }

            return matchesSearch && matchesStatus && matchesCategory;
        })
        .sort((a, b) => {
            switch (sortBy) {
                case 'date':
                    return new Date(a.date) - new Date(b.date);
                case 'title':
                    return a.title.localeCompare(b.title);
                case 'participants':
                    return (b.registeredCount || 0) - (a.registeredCount || 0);
                case 'created':
                    return new Date(b.createdAt) - new Date(a.createdAt);
                default:
                    return 0;
            }
        });

    // Get unique categories for filter
    const categories = [...new Set(events.map(event => event.kategori).filter(Boolean))];

    const EventCard = ({ event }) => {
        const eventStatus = getEventStatus(event);
        const StatusIcon = eventStatus.icon;
        const maxCapacity = event.kapasitas_peserta || event.maxParticipants || 0;
        const fillPercentage = maxCapacity ? (event.registeredCount / maxCapacity) * 100 : 0;

        return (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 group">
                {/* Event Image/Header */}
                <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-600 overflow-hidden">
                    {event.flyer_url ? (
                        <img
                            src={event.flyer_url}
                            alt={event.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="h-16 w-16 text-white opacity-50" />
                        </div>
                    )}

                    {/* Status Badge */}
                    <div className="absolute top-4 left-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${eventStatus.color}`}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {eventStatus.label}
                        </span>
                    </div>

                    {/* Price Badge */}
                    {event.biaya && event.biaya > 0 && (
                        <div className="absolute top-4 right-4">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white text-gray-800 border border-gray-200">
                                <DollarSign className="h-3 w-3 mr-1" />
                                Rp {event.biaya?.toLocaleString('id-ID')}
                            </span>
                        </div>
                    )}
                </div>

                {/* Event Content */}
                <div className="p-6">
                    {/* Title and Category */}
                    <div className="mb-4">
                        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                            {event.title}
                        </h3>

                        <div className="flex flex-wrap gap-2 mb-3">
                            {event.kategori && (
                                <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium border ${getCategoryColor(event.kategori)}`}>
                                    <Tag className="h-3 w-3 mr-1" />
                                    {event.kategori}
                                </span>
                            )}
                            {event.tingkat_kesulitan && (
                                <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium border ${getDifficultyColor(event.tingkat_kesulitan)}`}>
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                    {event.tingkat_kesulitan}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Event Details */}
                    <div className="space-y-3 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                            <span>{new Date(event.date).toLocaleDateString('id-ID', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}</span>
                        </div>

                        <div className="flex items-center text-sm text-gray-600">
                            <Clock className="h-4 w-4 mr-2 text-gray-400" />
                            <span>{event.waktu || 'Waktu belum ditentukan'}</span>
                        </div>

                        <div className="flex items-center text-sm text-gray-600">
                            <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                            <span className="truncate">{event.lokasi || 'Lokasi belum ditentukan'}</span>
                        </div>

                        {event.creator && (
                            <div className="flex items-center text-sm text-gray-600">
                                <Users className="h-4 w-4 mr-2 text-gray-400" />
                                <span className="truncate">Dibuat oleh: {event.creator.nama_lengkap}</span>
                            </div>
                        )}
                    </div>

                    {/* Participants Progress */}
                    <div className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-gray-700">Peserta Terdaftar</span>
                            <span className="text-sm text-gray-600">
                                {event.registeredCount || 0}/{event.kapasitas_peserta || event.maxParticipants || 'Unlimited'}
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className={`h-2 rounded-full transition-all duration-300 ${fillPercentage >= 90 ? 'bg-red-500' :
                                    fillPercentage >= 70 ? 'bg-yellow-500' : 'bg-blue-500'
                                    }`}
                                style={{ width: `${Math.min(fillPercentage, 100)}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                        {event.deskripsi || event.description || 'Tidak ada deskripsi'}
                    </p>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex space-x-2">
                            <button
                                onClick={() => navigate(`/admin/events/${event.id}`)}
                                className="flex items-center px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                                title="Lihat Detail"
                            >
                                <Eye className="h-4 w-4 mr-1" />
                                Detail
                            </button>

                            <button
                                onClick={() => exportEventParticipants(event.id, event.title)}
                                className="flex items-center px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                                title="Export Peserta"
                            >
                                <Download className="h-4 w-4 mr-1" />
                                Export
                            </button>
                        </div>

                        <div className="flex space-x-1">
                            <button
                                onClick={() => navigate(`/admin/events/${event.id}/edit`)}
                                className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                                title="Edit Event"
                            >
                                <Edit className="h-4 w-4" />
                            </button>

                            <button
                                onClick={() => deleteEvent(event.id, event.title)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Hapus Event"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Memuat data event...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                            <Calendar className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Kelola Event</h1>
                            <p className="text-gray-600">Kelola semua event dari seluruh Event Organizer</p>
                        </div>
                    </div>

                    <button
                        onClick={() => navigate('/admin/events/create')}
                        className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Buat Event Baru
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Event</p>
                                <p className="text-3xl font-bold text-gray-900">{stats.total || 0}</p>
                            </div>
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <Calendar className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Event Aktif</p>
                                <p className="text-3xl font-bold text-green-600">{stats.active || 0}</p>
                            </div>
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                <Activity className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Event Selesai</p>
                                <p className="text-3xl font-bold text-gray-600">{stats.completed || 0}</p>
                            </div>
                            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                                <CheckCircle className="h-6 w-6 text-gray-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Peserta</p>
                                <p className="text-3xl font-bold text-purple-600">{stats.totalParticipants || 0}</p>
                            </div>
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                <Users className="h-6 w-6 text-purple-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Revenue</p>
                                <p className="text-3xl font-bold text-indigo-600">
                                    {stats.totalRevenue ? `Rp ${(stats.totalRevenue / 1000000).toFixed(1)}M` : 'Rp 0'}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                                <BarChart3 className="h-6 w-6 text-indigo-600" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters and Controls */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                    <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 flex-1">
                        {/* Search */}
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="Cari event, deskripsi, atau lokasi..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
                            />
                        </div>

                        {/* Status Filter */}
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="pl-10 pr-8 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white min-w-[150px]"
                            >
                                <option value="all">Semua Status</option>
                                <option value="active">Aktif</option>
                                <option value="soon">Segera Dimulai</option>
                                <option value="completed">Selesai</option>
                            </select>
                        </div>

                        {/* Category Filter */}
                        <div className="relative">
                            <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="pl-10 pr-8 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white min-w-[150px]"
                            >
                                <option value="all">Semua Kategori</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>

                        {/* Sort */}
                        <div className="relative">
                            <BarChart3 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="pl-10 pr-8 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white min-w-[150px]"
                            >
                                <option value="date">Urutkan: Tanggal</option>
                                <option value="title">Urutkan: Judul</option>
                                <option value="participants">Urutkan: Peserta</option>
                                <option value="created">Urutkan: Terbaru</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Events Grid */}
            {filteredAndSortedEvents.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                    <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-gray-900 mb-2">
                        {events.length === 0 ? 'Belum Ada Event' : 'Tidak Ada Event yang Sesuai'}
                    </h3>
                    <p className="text-gray-500 mb-6 max-w-md mx-auto">
                        {events.length === 0
                            ? 'Belum ada event yang dibuat. Admin dapat melihat dan mengelola semua event dari seluruh Event Organizer.'
                            : 'Tidak ada event yang sesuai dengan filter yang dipilih. Coba ubah kriteria pencarian Anda.'
                        }
                    </p>
                    {events.length === 0 && (
                        <button
                            onClick={() => navigate('/admin/events/create')}
                            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                        >
                            <Plus className="h-5 w-5 mr-2" />
                            Buat Event Pertama
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {filteredAndSortedEvents.map(event => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            )}

            {/* Info Panel */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl p-6">
                <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <AlertTriangle className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="text-lg font-semibold text-blue-900 mb-2">Informasi Penting</h4>
                        <ul className="text-sm text-blue-800 space-y-1">
                            <li>• Admin dapat melihat dan mengelola SEMUA event dari SEMUA Event Organizer</li>
                            <li>• Event dapat diedit atau dihapus selama belum dimulai</li>
                            <li>• Data peserta dapat diekspor dalam format Excel (.xlsx)</li>
                            <li>• Status event otomatis berubah berdasarkan tanggal dan waktu pelaksanaan</li>
                            <li>• Statistik revenue dihitung berdasarkan biaya event × jumlah peserta terdaftar</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminEventsNew;
