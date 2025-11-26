import React, { useState, useEffect } from 'react';
import {
    Users,
    Search,
    Filter,
    Download,
    Eye,
    CheckCircle,
    XCircle,
    Mail,
    Phone,
    MapPin,
    GraduationCap,
    Calendar,
    UserCheck,
    UserX,
    Shield,
    Star,
    TrendingUp,
    Activity
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { toast } from 'react-toastify';

const UserManagementNew = () => {
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterRole, setFilterRole] = useState('all');
    const [selectedUser, setSelectedUser] = useState(null);
    const [showUserDetail, setShowUserDetail] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [usersPerPage] = useState(12);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch('http://localhost:3000/admin/users', {
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                console.log('Users API response:', result);
                setUsers(result.data || []);
                setStats(result.stats || {});
            } else {
                toast.error('Gagal mengambil data pengguna');
                setUsers([]);
                setStats({});
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Terjadi kesalahan saat mengambil data');
            setUsers([]);
            setStats({});
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyUser = async (userId, isVerified) => {
        try {
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch(`http://localhost:3000/admin/users/${userId}/verification`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${adminToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ is_verified: !isVerified })
            });

            if (response.ok) {
                toast.success(`Pengguna berhasil ${!isVerified ? 'diverifikasi' : 'dibatalkan verifikasinya'}`);
                fetchUsers();
            } else {
                toast.error('Gagal mengubah status verifikasi');
            }
        } catch (error) {
            console.error('Error updating verification:', error);
            toast.error('Terjadi kesalahan');
        }
    };

    const exportToExcel = () => {
        const exportData = filteredUsers.map(user => ({
            'Nama Lengkap': user.nama_lengkap,
            'Email': user.email,
            'No. Handphone': user.no_handphone || '-',
            'Alamat': user.alamat || '-',
            'Pendidikan Terakhir': user.pendidikan_terakhir || '-',
            'Role': getRoleLabel(user.role),
            'Status Verifikasi': user.is_verified ? 'Terverifikasi' : 'Belum Terverifikasi',
            'Tanggal Daftar': new Date(user.createdAt).toLocaleDateString('id-ID')
        }));

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Data Pengguna');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(data, `data-pengguna-${new Date().toISOString().split('T')[0]}.xlsx`);

        toast.success('Data pengguna berhasil diekspor');
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'admin': return 'Administrator';
            case 'event_organizer_basic': return 'Event Organizer Basic';
            case 'event_organizer_pro': return 'Event Organizer Pro';
            case 'user':
            case 'peserta': return 'Peserta';
            default: return role;
        }
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 'admin': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'event_organizer_basic': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'event_organizer_pro': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getRoleIcon = (role) => {
        switch (role) {
            case 'admin': return Shield;
            case 'event_organizer_basic': return Star;
            case 'event_organizer_pro': return TrendingUp;
            default: return Users;
        }
    };

    // Filter users based on search, status, and role
    const filteredUsers = users.filter(user => {
        const matchesSearch = user.nama_lengkap?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email?.toLowerCase().includes(searchTerm.toLowerCase());

        let matchesStatus = true;
        if (filterStatus === 'verified') matchesStatus = user.is_verified;
        if (filterStatus === 'unverified') matchesStatus = !user.is_verified;

        let matchesRole = true;
        if (filterRole === 'admin') matchesRole = user.role === 'admin';
        if (filterRole === 'eo') matchesRole = user.role === 'event_organizer_basic' || user.role === 'event_organizer_pro';
        if (filterRole === 'participant') matchesRole = user.role === 'user' || user.role === 'peserta';

        return matchesSearch && matchesStatus && matchesRole;
    });

    // Pagination
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

    const UserDetailModal = ({ user, onClose }) => {
        const RoleIcon = getRoleIcon(user.role);

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-t-2xl">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-4">
                                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                    <RoleIcon className="h-8 w-8 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-white">{user.nama_lengkap}</h2>
                                    <p className="text-blue-100">{getRoleLabel(user.role)}</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="text-white hover:text-gray-200 transition-colors"
                            >
                                <XCircle className="h-6 w-6" />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                        <Mail className="h-4 w-4 mr-2 text-gray-500" />
                                        Email
                                    </label>
                                    <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{user.email}</p>
                                </div>

                                <div>
                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                        <Phone className="h-4 w-4 mr-2 text-gray-500" />
                                        No. Handphone
                                    </label>
                                    <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{user.no_handphone || '-'}</p>
                                </div>

                                <div>
                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                        <GraduationCap className="h-4 w-4 mr-2 text-gray-500" />
                                        Pendidikan Terakhir
                                    </label>
                                    <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{user.pendidikan_terakhir || '-'}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                        <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                                        Alamat
                                    </label>
                                    <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{user.alamat || '-'}</p>
                                </div>

                                <div>
                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                        <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                                        Tanggal Daftar
                                    </label>
                                    <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                                        {new Date(user.createdAt).toLocaleDateString('id-ID')}
                                    </p>
                                </div>

                                <div>
                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                        <Activity className="h-4 w-4 mr-2 text-gray-500" />
                                        Status Verifikasi
                                    </label>
                                    <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${user.is_verified
                                            ? 'bg-green-100 text-green-800 border border-green-200'
                                            : 'bg-red-100 text-red-800 border border-red-200'
                                        }`}>
                                        {user.is_verified ? (
                                            <>
                                                <CheckCircle className="h-4 w-4 mr-2" />
                                                Terverifikasi
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="h-4 w-4 mr-2" />
                                                Belum Terverifikasi
                                            </>
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                            <button
                                onClick={() => handleVerifyUser(user.id, user.is_verified)}
                                className={`flex items-center px-6 py-3 rounded-xl font-medium transition-all duration-200 ${user.is_verified
                                        ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg hover:shadow-red-200'
                                        : 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-green-200'
                                    }`}
                            >
                                {user.is_verified ? (
                                    <>
                                        <UserX className="h-4 w-4 mr-2" />
                                        Batalkan Verifikasi
                                    </>
                                ) : (
                                    <>
                                        <UserCheck className="h-4 w-4 mr-2" />
                                        Verifikasi Pengguna
                                    </>
                                )}
                            </button>
                            <button
                                onClick={onClose}
                                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-medium transition-all duration-200"
                            >
                                Tutup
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center space-x-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                        <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Manajemen Pengguna</h1>
                        <p className="text-gray-600">Kelola semua pengguna yang terdaftar di sistem</p>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">Total Pengguna</p>
                            <p className="text-3xl font-bold text-gray-900">{stats.total || 0}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                            <Users className="h-6 w-6 text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">Event Organizer</p>
                            <p className="text-3xl font-bold text-indigo-600">{stats.eventOrganizers || 0}</p>
                        </div>
                        <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                            <Star className="h-6 w-6 text-indigo-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">Terverifikasi</p>
                            <p className="text-3xl font-bold text-green-600">{stats.verified || 0}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                            <CheckCircle className="h-6 w-6 text-green-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">Belum Verifikasi</p>
                            <p className="text-3xl font-bold text-red-600">{stats.unverified || 0}</p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                            <XCircle className="h-6 w-6 text-red-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">Administrator</p>
                            <p className="text-3xl font-bold text-purple-600">{stats.admins || 0}</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                            <Shield className="h-6 w-6 text-purple-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                    <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="Cari nama atau email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-64"
                            />
                        </div>

                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="pl-10 pr-8 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white w-full md:w-48"
                            >
                                <option value="all">Semua Status</option>
                                <option value="verified">Terverifikasi</option>
                                <option value="unverified">Belum Verifikasi</option>
                            </select>
                        </div>

                        <div className="relative">
                            <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <select
                                value={filterRole}
                                onChange={(e) => setFilterRole(e.target.value)}
                                className="pl-10 pr-8 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white w-full md:w-48"
                            >
                                <option value="all">Semua Role</option>
                                <option value="admin">Administrator</option>
                                <option value="eo">Event Organizer</option>
                                <option value="participant">Peserta</option>
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={exportToExcel}
                        className="flex items-center px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-green-200"
                    >
                        <Download className="h-5 w-5 mr-2" />
                        Export Excel
                    </button>
                </div>
            </div>

            {/* Users Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                {currentUsers.map((user) => {
                    const RoleIcon = getRoleIcon(user.role);
                    return (
                        <div key={user.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-200 overflow-hidden group">
                            {/* Card Header */}
                            <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 group-hover:from-blue-50 group-hover:to-purple-50 transition-all duration-200">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center group-hover:shadow-md transition-shadow">
                                        <RoleIcon className="h-6 w-6 text-gray-600 group-hover:text-blue-600 transition-colors" />
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(user.role)}`}>
                                        {getRoleLabel(user.role)}
                                    </span>
                                </div>

                                <h3 className="font-semibold text-gray-900 text-lg mb-1 truncate">{user.nama_lengkap}</h3>
                                <p className="text-gray-600 text-sm truncate">{user.email}</p>
                            </div>

                            {/* Card Content */}
                            <div className="p-6">
                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center text-sm text-gray-600">
                                        <Phone className="h-4 w-4 mr-2 text-gray-400" />
                                        <span className="truncate">{user.no_handphone || 'Tidak ada'}</span>
                                    </div>

                                    <div className="flex items-center text-sm text-gray-600">
                                        <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                                        <span>{new Date(user.createdAt).toLocaleDateString('id-ID')}</span>
                                    </div>

                                    <div className="flex items-center">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${user.is_verified
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                            }`}>
                                            {user.is_verified ? (
                                                <>
                                                    <CheckCircle className="h-3 w-3 mr-1" />
                                                    Terverifikasi
                                                </>
                                            ) : (
                                                <>
                                                    <XCircle className="h-3 w-3 mr-1" />
                                                    Belum Verifikasi
                                                </>
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Card Actions */}
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => {
                                            setSelectedUser(user);
                                            setShowUserDetail(true);
                                        }}
                                        className="flex-1 flex items-center justify-center px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors text-sm font-medium"
                                    >
                                        <Eye className="h-4 w-4 mr-1" />
                                        Detail
                                    </button>
                                    <button
                                        onClick={() => handleVerifyUser(user.id, user.is_verified)}
                                        className={`flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium transition-colors ${user.is_verified
                                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                                : 'bg-green-50 text-green-600 hover:bg-green-100'
                                            }`}
                                    >
                                        {user.is_verified ? (
                                            <UserX className="h-4 w-4" />
                                        ) : (
                                            <UserCheck className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty State */}
            {filteredUsers.length === 0 && !loading && (
                <div className="text-center py-12">
                    <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada pengguna ditemukan</h3>
                    <p className="text-gray-600">Coba ubah filter atau kata kunci pencarian</p>
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                            Menampilkan <span className="font-medium">{indexOfFirstUser + 1}</span> sampai{' '}
                            <span className="font-medium">{Math.min(indexOfLastUser, filteredUsers.length)}</span> dari{' '}
                            <span className="font-medium">{filteredUsers.length}</span> hasil
                        </div>

                        <div className="flex space-x-2">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Previous
                            </button>

                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                const pageNum = i + 1;
                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => setCurrentPage(pageNum)}
                                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${currentPage === pageNum
                                                ? 'bg-blue-600 text-white'
                                                : 'border border-gray-200 text-gray-700 bg-white hover:bg-gray-50'
                                            }`}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}

                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* User Detail Modal */}
            {showUserDetail && selectedUser && (
                <UserDetailModal
                    user={selectedUser}
                    onClose={() => {
                        setShowUserDetail(false);
                        setSelectedUser(null);
                    }}
                />
            )}
        </div>
    );
};

export default UserManagementNew;
