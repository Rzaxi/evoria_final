import React, { useState, useEffect } from 'react';
import {
    DollarSign,
    CreditCard,
    TrendingUp,
    TrendingDown,
    Search,
    Filter,
    Download,
    Eye,
    RefreshCw,
    Calendar,
    Users,
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    BarChart3,
    PieChart
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart as RechartsPieChart,
    Pie,
    Cell,
    Area,
    AreaChart
} from 'recharts';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { toast } from 'react-toastify';

const PaymentManagement = () => {
    const [payments, setPayments] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalTransactions: 0,
        successfulPayments: 0,
        pendingPayments: 0,
        failedPayments: 0,
        averageTransactionValue: 0
    });
    const [revenueData, setRevenueData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterDateRange, setFilterDateRange] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [paymentsPerPage] = useState(10);

    // Calculate revenue from existing payments data
    const calculateRevenueFromPayments = () => {
        if (payments.length === 0) {
            setRevenueData([]);
            return;
        }

        // Group payments by month
        const monthlyData = {};
        const now = new Date();

        // Initialize last 6 months
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            const monthLabel = date.toLocaleDateString('en-US', { month: 'short' });

            monthlyData[monthKey] = {
                month: monthLabel,
                revenue: 0,
                transactions: 0
            };
        }

        // Aggregate payment data
        payments.forEach(payment => {
            const paymentDate = new Date(payment.created_at);
            const monthKey = paymentDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

            if (monthlyData[monthKey]) {
                if (payment.payment_status === 'paid') {
                    monthlyData[monthKey].revenue += payment.amount;
                    monthlyData[monthKey].transactions += 1;
                }
            }
        });

        const calculatedData = Object.values(monthlyData);
        setRevenueData(calculatedData);
        console.log('✅ Revenue calculated from', payments.length, 'payments');
    };

    useEffect(() => {
        fetchPaymentData();
        fetchRevenueData();
    }, []);

    // Recalculate revenue when payments data changes
    useEffect(() => {
        if (payments.length > 0 && revenueData.length === 0) {
            calculateRevenueFromPayments();
        }
    }, [payments]);

    const fetchPaymentData = async () => {
        try {
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch('http://localhost:3000/admin/payments', {
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: Failed to fetch payments`);
            }

            const result = await response.json();

            if (result.success) {
                // Process real payment data
                const realPayments = (result.data?.payments || []).map(payment => ({
                    id: payment.id,
                    order_id: payment.order_id || `ORDER-${payment.id}`,
                    user_name: payment.user?.nama_lengkap || payment.user?.nama || 'Unknown User',
                    event_title: payment.event?.judul || 'Unknown Event',
                    amount: parseFloat(payment.amount || 0),
                    payment_status: payment.payment_status || 'pending',
                    payment_method: payment.payment_method || 'unknown',
                    created_at: payment.createdAt,
                    paid_at: payment.paid_at,
                    invoice_number: `INV-${payment.id}`
                }));

                setPayments(realPayments);
                setInvoices(result.data?.invoices || []);
                setStats(result.data?.stats || {
                    totalRevenue: 0,
                    totalTransactions: 0,
                    successfulPayments: 0,
                    pendingPayments: 0,
                    failedPayments: 0,
                    averageTransactionValue: 0
                });

                console.log('✅ Payment data loaded:', realPayments.length, 'transactions');
            } else {
                throw new Error(result.message || 'Failed to fetch payment data');
            }
        } catch (error) {
            console.error('Error fetching payment data:', error);
            toast.error('Gagal mengambil data pembayaran');
        } finally {
            setLoading(false);
        }
    };

    const fetchRevenueData = async () => {
        try {
            const adminToken = localStorage.getItem('adminToken');
            const response = await fetch('http://localhost:3000/admin/payments/revenue-analytics', {
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });

            if (!response.ok) {
                console.warn('Failed to fetch revenue analytics, calculating from payments data');
                calculateRevenueFromPayments();
                return;
            }

            const result = await response.json();

            if (result.success && result.data?.revenue?.length > 0) {
                // Process real revenue data
                const realRevenueData = result.data.revenue.map(item => ({
                    month: new Date(item.month).toLocaleDateString('en-US', { month: 'short' }),
                    revenue: parseInt(item.revenue) || 0,
                    transactions: parseInt(item.transactions) || 0
                }));

                setRevenueData(realRevenueData);
                console.log('✅ Revenue analytics loaded:', realRevenueData.length, 'months');
            } else {
                console.warn('Revenue analytics returned no data, calculating from payments');
                calculateRevenueFromPayments();
            }
        } catch (error) {
            console.error('Error fetching revenue data:', error);
            calculateRevenueFromPayments();
        }
    };

    const exportPayments = () => {
        const exportData = filteredPayments.map(payment => ({
            'Order ID': payment.order_id,
            'Invoice Number': payment.invoice_number,
            'Customer': payment.user_name,
            'Event': payment.event_title,
            'Amount': payment.amount,
            'Status': getStatusLabel(payment.payment_status),
            'Payment Method': getPaymentMethodLabel(payment.payment_method),
            'Created Date': new Date(payment.created_at).toLocaleDateString('id-ID'),
            'Paid Date': payment.paid_at ? new Date(payment.paid_at).toLocaleDateString('id-ID') : '-'
        }));

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Payment Data');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(data, `payment-data-${new Date().toISOString().split('T')[0]}.xlsx`);

        toast.success('Data pembayaran berhasil diekspor');
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'paid': return 'Paid';
            case 'pending': return 'Pending';
            case 'failed': return 'Failed';
            case 'cancelled': return 'Cancelled';
            default: return status;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'failed': return 'bg-red-100 text-red-800';
            case 'cancelled': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPaymentMethodLabel = (method) => {
        switch (method) {
            case 'credit_card': return 'Credit Card';
            case 'bank_transfer': return 'Bank Transfer';
            case 'e_wallet': return 'E-Wallet';
            case 'free': return 'Free Event';
            default: return method;
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'paid': return CheckCircle;
            case 'pending': return Clock;
            case 'failed': return XCircle;
            case 'cancelled': return AlertCircle;
            default: return Clock;
        }
    };

    // Filter payments
    const filteredPayments = payments.filter(payment => {
        const matchesSearch =
            payment.order_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.event_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.invoice_number.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = filterStatus === 'all' || payment.payment_status === filterStatus;

        // Date range filter
        let matchesDateRange = true;
        if (filterDateRange !== 'all') {
            const paymentDate = new Date(payment.created_at);
            const now = new Date();

            switch (filterDateRange) {
                case 'today':
                    matchesDateRange = paymentDate.toDateString() === now.toDateString();
                    break;
                case 'week':
                    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    matchesDateRange = paymentDate >= weekAgo;
                    break;
                case 'month':
                    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    matchesDateRange = paymentDate >= monthAgo;
                    break;
            }
        }

        return matchesSearch && matchesStatus && matchesDateRange;
    });

    // Pagination
    const indexOfLastPayment = currentPage * paymentsPerPage;
    const indexOfFirstPayment = indexOfLastPayment - paymentsPerPage;
    const currentPayments = filteredPayments.slice(indexOfFirstPayment, indexOfLastPayment);
    const totalPages = Math.ceil(filteredPayments.length / paymentsPerPage);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-slate-600">Loading payment data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">Payment Management</h1>
                            <p className="mt-2 text-slate-600">Monitor payments, revenue, and transaction analytics</p>
                        </div>
                        <div className="flex space-x-3">
                            <button
                                onClick={fetchPaymentData}
                                className="inline-flex items-center px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                            >
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Refresh
                            </button>
                            <button
                                onClick={exportPayments}
                                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <Download className="h-4 w-4 mr-2" />
                                Export Data
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {/* Total Revenue */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Total Revenue</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">
                                    Rp {(stats.totalRevenue / 1000000).toFixed(1)}M
                                </p>
                                <div className="flex items-center mt-2">
                                    <TrendingUp className="h-4 w-4 text-green-500" />
                                    <span className="text-sm text-green-600 ml-1">+15% from last month</span>
                                </div>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <DollarSign className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </div>

                    {/* Total Transactions */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Total Transactions</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalTransactions}</p>
                                <div className="flex items-center mt-2">
                                    <TrendingUp className="h-4 w-4 text-green-500" />
                                    <span className="text-sm text-green-600 ml-1">+8% from last month</span>
                                </div>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <CreditCard className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    {/* Average Transaction Value */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Avg Transaction</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">
                                    Rp {Math.round(stats.averageTransactionValue / 1000)}K
                                </p>
                                <div className="flex items-center mt-2">
                                    <TrendingDown className="h-4 w-4 text-red-500" />
                                    <span className="text-sm text-red-600 ml-1">-3% from last month</span>
                                </div>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <BarChart3 className="h-6 w-6 text-purple-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Secondary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-50 rounded-lg">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-slate-600">Successful Payments</p>
                                <p className="text-xl font-semibold text-slate-900">{stats.successfulPayments}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-yellow-50 rounded-lg">
                                <Clock className="h-5 w-5 text-yellow-600" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-slate-600">Pending Payments</p>
                                <p className="text-xl font-semibold text-slate-900">{stats.pendingPayments}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-red-50 rounded-lg">
                                <XCircle className="h-5 w-5 text-red-600" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-slate-600">Failed Payments</p>
                                <p className="text-xl font-semibold text-slate-900">{stats.failedPayments}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Revenue Trend Chart - Full Width */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 mb-8">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900">Revenue Trend</h3>
                            <p className="text-sm text-slate-600 mt-1">Monthly revenue over the last 6 months</p>
                        </div>
                        <button
                            onClick={() => toast.info('Download chart feature coming soon')}
                            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                        >
                            <Download className="h-4 w-4" />
                        </button>
                    </div>
                    {revenueData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={350}>
                            <AreaChart data={revenueData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="month"
                                    stroke="#64748b"
                                    style={{ fontSize: '12px' }}
                                />
                                <YAxis
                                    stroke="#64748b"
                                    style={{ fontSize: '12px' }}
                                    tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        padding: '12px'
                                    }}
                                    formatter={(value, name) => {
                                        if (name === 'revenue') {
                                            return [`Rp ${(value / 1000000).toFixed(2)}M`, 'Revenue'];
                                        }
                                        if (name === 'transactions') {
                                            return [value, 'Transactions'];
                                        }
                                        return [value, name];
                                    }}
                                />
                                <Legend
                                    wrapperStyle={{ paddingTop: '20px' }}
                                    formatter={(value) => value === 'revenue' ? 'Revenue' : 'Transactions'}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#10b981"
                                    fill="#10b981"
                                    fillOpacity={0.2}
                                    strokeWidth={2}
                                    name="revenue"
                                />
                                <Line
                                    type="monotone"
                                    dataKey="transactions"
                                    stroke="#3b82f6"
                                    strokeWidth={2}
                                    dot={{ fill: '#3b82f6', r: 4 }}
                                    name="transactions"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-80 flex items-center justify-center bg-slate-50 rounded-lg">
                            <div className="text-center">
                                <BarChart3 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                <p className="text-slate-500 text-lg font-medium">No revenue data available</p>
                                <p className="text-slate-400 text-sm mt-2">Revenue trends will appear here once payments are received</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Search</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search payments..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="all">All Status</option>
                                <option value="paid">Paid</option>
                                <option value="pending">Pending</option>
                                <option value="failed">Failed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Date Range</label>
                            <select
                                value={filterDateRange}
                                onChange={(e) => setFilterDateRange(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="all">All Time</option>
                                <option value="today">Today</option>
                                <option value="week">Last 7 Days</option>
                                <option value="month">Last 30 Days</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Payments Table */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-900">Order ID</th>
                                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-900">Customer</th>
                                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-900">Event</th>
                                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-900">Amount</th>
                                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-900">Method</th>
                                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-900">Status</th>
                                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-900">Date</th>
                                    <th className="px-6 py-4 text-left text-sm font-medium text-slate-900">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {currentPayments.map((payment) => {
                                    const StatusIcon = getStatusIcon(payment.payment_status);

                                    return (
                                        <tr key={payment.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="font-medium text-slate-900">{payment.order_id}</p>
                                                    <p className="text-sm text-slate-600">{payment.invoice_number}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-slate-900">{payment.user_name}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-slate-900">{payment.event_title}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-medium text-slate-900">
                                                    {payment.amount === 0 ? 'FREE' : `Rp ${payment.amount.toLocaleString('id-ID')}`}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-slate-600">{getPaymentMethodLabel(payment.payment_method)}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payment.payment_status)}`}>
                                                    <StatusIcon className="h-3 w-3 mr-1" />
                                                    {getStatusLabel(payment.payment_status)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="text-slate-900">
                                                        {new Date(payment.created_at).toLocaleDateString('id-ID')}
                                                    </p>
                                                    <p className="text-sm text-slate-600">
                                                        {new Date(payment.created_at).toLocaleTimeString('id-ID')}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center space-x-2">
                                                    <button
                                                        onClick={() => {/* View payment details */ }}
                                                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="View Details"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {/* View invoice */ }}
                                                        className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                        title="View Invoice"
                                                    >
                                                        <FileText className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="px-6 py-4 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-600">
                                    Showing {indexOfFirstPayment + 1} to {Math.min(indexOfLastPayment, filteredPayments.length)} of {filteredPayments.length} results
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="px-3 py-1 border border-slate-300 rounded text-sm disabled:opacity-50"
                                    >
                                        Previous
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => (
                                        <button
                                            key={i + 1}
                                            onClick={() => setCurrentPage(i + 1)}
                                            className={`px-3 py-1 border rounded text-sm ${currentPage === i + 1
                                                ? 'bg-blue-600 text-white border-blue-600'
                                                : 'border-slate-300 hover:bg-slate-50'
                                                }`}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage === totalPages}
                                        className="px-3 py-1 border border-slate-300 rounded text-sm disabled:opacity-50"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PaymentManagement;
