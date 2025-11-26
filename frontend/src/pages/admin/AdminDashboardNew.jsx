import React, { useState, useEffect } from 'react';
import {
    Calendar,
    Users,
    Activity,
    TrendingUp,
    Download,
    FileSpreadsheet,
    Eye,
    DollarSign,
    Award,
    UserCheck,
    BarChart3,
    PieChart,
    ArrowUpRight,
    ArrowDownRight,
    Clock,
    MapPin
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

const AdminDashboardNew = () => {
    const [stats, setStats] = useState({
        totalEvents: 0,
        totalParticipants: 0,
        activeEvents: 0,
        completedEvents: 0,
        totalRevenue: 0,
        certificatesIssued: 0,
        websiteVisitors: 0,
        eventOrganizers: 0
    });

    const [monthlyData, setMonthlyData] = useState([]);
    const [revenueData, setRevenueData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [recentEvents, setRecentEvents] = useState([]);
    const [topEvents, setTopEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const adminToken = localStorage.getItem('adminToken');

            // Fetch real data from multiple endpoints
            const [overviewRes, eventsRes, paymentsRes, usersRes] = await Promise.all([
                fetch('http://localhost:3000/admin/statistics/overview', {
                    headers: { 'Authorization': `Bearer ${adminToken}` }
                }).catch(() => null),
                fetch('http://localhost:3000/admin/events', {
                    headers: { 'Authorization': `Bearer ${adminToken}` }
                }).catch(() => null),
                fetch('http://localhost:3000/admin/payments', {
                    headers: { 'Authorization': `Bearer ${adminToken}` }
                }).catch(() => null),
                fetch('http://localhost:3000/admin/users', {
                    headers: { 'Authorization': `Bearer ${adminToken}` }
                }).catch(() => null)
            ]);

            // Parse JSON responses once
            let overviewData = null;
            let eventsData = null;
            let paymentsData = null;
            let usersData = null;

            try {
                if (overviewRes && overviewRes.ok) {
                    overviewData = await overviewRes.json();
                }
                if (eventsRes && eventsRes.ok) {
                    eventsData = await eventsRes.json();
                }
                if (paymentsRes && paymentsRes.ok) {
                    paymentsData = await paymentsRes.json();
                }
                if (usersRes && usersRes.ok) {
                    usersData = await usersRes.json();
                }
            } catch (parseError) {
                console.error('Error parsing JSON responses:', parseError);
            }

            let newStats = {
                totalEvents: 0,
                totalParticipants: 0,
                activeEvents: 0,
                completedEvents: 0,
                totalRevenue: 0,
                certificatesIssued: 0,
                websiteVisitors: 15420,
                eventOrganizers: 0
            };

            // Process overview data
            if (overviewData && overviewData.success) {
                newStats = {
                    ...newStats,
                    totalEvents: overviewData.data?.totalEvents || 0,
                    totalParticipants: overviewData.data?.totalParticipants || 0,
                    activeEvents: overviewData.data?.activeEvents || 0,
                    completedEvents: overviewData.data?.completedEvents || 0
                };
            }

            // Process events data (from ALL EOs)
            if (eventsData && eventsData.success && eventsData.events) {
                const events = eventsData.events;
                newStats.totalEvents = events.length;

                const now = new Date();
                const activeCount = events.filter(event =>
                    new Date(event.date) >= now ||
                    (event.tanggal_selesai && new Date(event.tanggal_selesai) >= now)
                ).length;
                const completedCount = events.filter(event =>
                    new Date(event.tanggal_selesai || event.date) < now
                ).length;

                newStats.activeEvents = activeCount;
                newStats.completedEvents = completedCount;
            }

            // Process payments data (from ALL EOs)
            if (paymentsData && paymentsData.success && paymentsData.data?.stats) {
                newStats.totalRevenue = paymentsData.data.stats.totalRevenue || 0;
            }

            // Process users data (count ALL EOs)
            if (usersData && usersData.success && usersData.data?.users) {
                const organizers = usersData.data.users.filter(user =>
                    user.role === 'organizer' || user.role === 'eo'
                );
                newStats.eventOrganizers = organizers.length;
            }

            // If no real data, use mock data
            if (newStats.totalEvents === 0) {
                newStats = {
                    totalEvents: 145,
                    totalParticipants: 2850,
                    activeEvents: 12,
                    completedEvents: 133,
                    totalRevenue: 45750000,
                    certificatesIssued: 1240,
                    websiteVisitors: 15420,
                    eventOrganizers: 8
                };
            }

            setStats(newStats);

            // Process real events data for charts and lists
            if (eventsData && eventsData.success && eventsData.events) {
                const events = eventsData.events;

                // Generate monthly performance data from real events
                const monthlyStats = {};
                const now = new Date();

                // Initialize 6 bulan terakhir dan 2 bulan ke depan untuk menampung events testing
                for (let i = -5; i <= 2; i++) {
                    const date = new Date(now.getFullYear(), now.getMonth() + i, 1);
                    const monthKey = date.toLocaleDateString('id-ID', { month: 'short' });
                    monthlyStats[monthKey] = { events: 0, participants: 0, revenue: 0 };
                }
                console.log('Initialized months:', Object.keys(monthlyStats));

                // Count events by month
                events.forEach(event => {
                    const eventDate = new Date(event.date); // Backend returns 'date' not 'tanggal'
                    const monthKey = eventDate.toLocaleDateString('id-ID', { month: 'short' });
                    console.log(`Event: ${event.title}, Date: ${event.date}, Month: ${monthKey}, Participants: ${event.registeredCount}`);
                    if (monthlyStats[monthKey]) {
                        monthlyStats[monthKey].events++;
                        monthlyStats[monthKey].participants += event.registeredCount || 0; // Backend returns 'registeredCount'
                        monthlyStats[monthKey].revenue += (event.biaya || 0) * (event.registeredCount || 0);
                    } else {
                        console.log(`⚠️ Event ${event.title} in ${monthKey} not included in chart range`);
                    }
                });

                console.log('Monthly Stats:', monthlyStats);
                const monthlyDataArray = Object.entries(monthlyStats).map(([month, data]) => ({
                    month,
                    events: data.events,
                    participants: data.participants,
                    revenue: data.revenue
                }));
                console.log('Monthly Data Array:', monthlyDataArray);
                setMonthlyData(monthlyDataArray);

                // Generate event categories from real data
                const categories = {};
                events.forEach(event => {
                    const category = event.kategori || 'Other';
                    categories[category] = (categories[category] || 0) + 1;
                });

                const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316'];
                setCategoryData(Object.entries(categories).map(([name, value], index) => ({
                    name,
                    value,
                    color: colors[index % colors.length]
                })));

                // Recent events (last 5 events)
                const recentEvents = events
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 5)
                    .map(event => ({
                        id: event.id,
                        title: event.title, // Backend returns 'title' not 'judul'
                        participants: event.registeredCount || 0, // Backend returns 'registeredCount'
                        date: event.date, // Backend returns 'date' not 'tanggal'
                        status: new Date(event.date) > now ? 'active' : 'completed'
                    }));
                setRecentEvents(recentEvents);

                // Top performing events (by participant count, no rating stars)
                const topEvents = events
                    .filter(event => event.registeredCount && event.registeredCount > 0)
                    .sort((a, b) => (b.registeredCount || 0) - (a.registeredCount || 0))
                    .slice(0, 5)
                    .map(event => ({
                        name: event.title, // Backend returns 'title' not 'judul'
                        participants: event.registeredCount || 0,
                        // Remove rating - no stars
                    }));
                setTopEvents(topEvents);
            }

            // Fallback to mock data if no real data
            if (!eventsData || !eventsData.success) {
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
                setMonthlyData(months.map(month => ({
                    month,
                    events: Math.floor(Math.random() * 20) + 10,
                    participants: Math.floor(Math.random() * 400) + 200,
                    revenue: Math.floor(Math.random() * 5000000) + 2000000
                })));

                setCategoryData([
                    { name: 'Workshop', value: 45, color: '#3B82F6' },
                    { name: 'Seminar', value: 30, color: '#10B981' },
                    { name: 'Training', value: 15, color: '#F59E0B' },
                    { name: 'Conference', value: 10, color: '#EF4444' }
                ]);

                setRecentEvents([
                    { id: 1, title: 'Workshop React Advanced', participants: 85, date: '2024-12-01', status: 'active' },
                    { id: 2, title: 'Digital Marketing Seminar', participants: 120, date: '2024-11-28', status: 'completed' },
                    { id: 3, title: 'UI/UX Design Training', participants: 65, date: '2024-11-25', status: 'completed' }
                ]);

                setTopEvents([
                    { name: 'Web Development Bootcamp', participants: 250 },
                    { name: 'Data Science Workshop', participants: 220 },
                    { name: 'Mobile App Development', participants: 195 }
                ]);
            }

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const exportData = (type) => {
        let data = [];
        let filename = '';

        switch (type) {
            case 'monthly':
                data = monthlyData;
                filename = 'monthly-statistics.xlsx';
                break;
            case 'revenue':
                data = revenueData;
                filename = 'revenue-data.xlsx';
                break;
            default:
                return;
        }

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, filename);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-slate-600">Loading dashboard...</p>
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
                            <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                            <p className="mt-2 text-slate-600">Welcome back, Admin. Here's what's happening with your events.</p>
                        </div>
                        <div className="flex space-x-3">
                            <button
                                onClick={() => exportData('monthly')}
                                className="inline-flex items-center px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                            >
                                <Download className="h-4 w-4 mr-2" />
                                Export Data
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Events */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Total Events</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalEvents}</p>
                                <div className="flex items-center mt-2">
                                    <ArrowUpRight className="h-4 w-4 text-green-500" />
                                    <span className="text-sm text-green-600 ml-1">+12% from last month</span>
                                </div>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <Calendar className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    {/* Total Participants */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Total Participants</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalParticipants.toLocaleString()}</p>
                                <div className="flex items-center mt-2">
                                    <ArrowUpRight className="h-4 w-4 text-green-500" />
                                    <span className="text-sm text-green-600 ml-1">+8% from last month</span>
                                </div>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <Users className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </div>

                    {/* Revenue */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Total Revenue</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">Rp {(stats.totalRevenue / 1000000).toFixed(1)}M</p>
                                <div className="flex items-center mt-2">
                                    <ArrowUpRight className="h-4 w-4 text-green-500" />
                                    <span className="text-sm text-green-600 ml-1">+15% from last month</span>
                                </div>
                            </div>
                            <div className="p-3 bg-emerald-50 rounded-lg">
                                <DollarSign className="h-6 w-6 text-emerald-600" />
                            </div>
                        </div>
                    </div>

                    {/* Certificates */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Certificates Issued</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">{stats.certificatesIssued}</p>
                                <div className="flex items-center mt-2">
                                    <ArrowUpRight className="h-4 w-4 text-green-500" />
                                    <span className="text-sm text-green-600 ml-1">+22% from last month</span>
                                </div>
                            </div>
                            <div className="p-3 bg-amber-50 rounded-lg">
                                <Award className="h-6 w-6 text-amber-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Secondary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-blue-50 rounded-lg">
                                <Activity className="h-5 w-5 text-blue-600" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-slate-600">Active Events</p>
                                <p className="text-xl font-semibold text-slate-900">{stats.activeEvents}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-50 rounded-lg">
                                <UserCheck className="h-5 w-5 text-green-600" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-slate-600">Event Organizers</p>
                                <p className="text-xl font-semibold text-slate-900">{stats.eventOrganizers}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-50 rounded-lg">
                                <Eye className="h-5 w-5 text-purple-600" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-slate-600">Website Visitors</p>
                                <p className="text-xl font-semibold text-slate-900">{stats.websiteVisitors.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-slate-50 rounded-lg">
                                <TrendingUp className="h-5 w-5 text-slate-600" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-slate-600">Completed Events</p>
                                <p className="text-xl font-semibold text-slate-900">{stats.completedEvents}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Monthly Performance */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold text-slate-900">Monthly Performance</h3>
                            <button
                                onClick={() => exportData('monthly')}
                                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                            >
                                <FileSpreadsheet className="h-4 w-4" />
                            </button>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis dataKey="month" stroke="#64748b" />
                                <YAxis stroke="#64748b" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="participants"
                                    stroke="#3b82f6"
                                    fill="#3b82f6"
                                    fillOpacity={0.1}
                                    name="Participants"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Event Categories */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200">
                        <h3 className="text-lg font-semibold text-slate-900 mb-6">Event Categories</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <RechartsPieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </RechartsPieChart>
                        </ResponsiveContainer>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                            {categoryData.map((item, index) => (
                                <div key={index} className="flex items-center">
                                    <div
                                        className="w-3 h-3 rounded-full mr-2"
                                        style={{ backgroundColor: item.color }}
                                    ></div>
                                    <span className="text-sm text-slate-600">{item.name} ({item.value}%)</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Events */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200">
                        <h3 className="text-lg font-semibold text-slate-900 mb-6">Recent Events</h3>
                        <div className="space-y-4">
                            {recentEvents.map((event) => (
                                <div key={event.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <Calendar className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="font-medium text-slate-900">{event.title}</p>
                                            <p className="text-sm text-slate-600">{event.participants} participants</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${event.status === 'active'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-slate-100 text-slate-800'
                                            }`}>
                                            {event.status}
                                        </span>
                                        <p className="text-sm text-slate-600 mt-1">{event.date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Top Events */}
                    <div className="bg-white rounded-xl p-6 border border-slate-200">
                        <h3 className="text-lg font-semibold text-slate-900 mb-6">Top Performing Events</h3>
                        <div className="space-y-4">
                            {topEvents.map((event, index) => (
                                <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <TrendingUp className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="font-medium text-slate-900">{event.name}</p>
                                            <p className="text-sm text-slate-600">{event.participants} participants</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="flex items-center">
                                            <Users className="h-4 w-4 text-slate-400 mr-1" />
                                            <span className="font-medium text-slate-900">{event.participants}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboardNew;
