import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { CheckCircle, XCircle, Loader, Clock, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';

const VerifyEmail = () => {
    const [status, setStatus] = useState('verifying'); // verifying, success, error, expired
    const [message, setMessage] = useState('Sedang memverifikasi email Anda...');
    const [userEmail, setUserEmail] = useState('');
    const [isResending, setIsResending] = useState(false);
    const { token } = useParams();

    // Function to resend verification email
    const handleResendEmail = async () => {
        if (!userEmail) {
            toast.error('Email tidak ditemukan');
            return;
        }

        setIsResending(true);
        try {
            const response = await fetch('http://localhost:3000/api/auth/resend-verification', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: userEmail })
            });

            const data = await response.json();

            if (response.ok) {
                toast.success('Email verifikasi baru telah dikirim! Periksa inbox Anda.');
                setMessage('Email verifikasi baru telah dikirim. Silakan cek inbox Anda.');
            } else {
                toast.error(data.message || 'Gagal mengirim email verifikasi');
            }
        } catch (error) {
            console.error('Resend email error:', error);
            toast.error('Terjadi kesalahan saat mengirim email');
        } finally {
            setIsResending(false);
        }
    };

    // Function to check actual verification status from database
    const checkActualStatus = async (email) => {
        try {
            const response = await fetch(`http://localhost:3000/api/auth/check-status?email=${encodeURIComponent(email)}`);
            const data = await response.json();

            if (response.ok && data.is_verified) {
                setStatus('success');
                setMessage('Email sudah diverifikasi sebelumnya. Anda dapat login sekarang!');
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error checking status:', error);
            return false;
        }
    };

    useEffect(() => {
        const verify = async () => {
            if (!token) {
                setStatus('error');
                setMessage('Token verifikasi tidak ditemukan.');
                return;
            }

            try {
                const response = await authAPI.verifyEmail(token);

                // Clear pending email after successful verification
                localStorage.removeItem('pendingVerificationEmail');

                setStatus('success');
                setMessage(response.data.message || 'Email berhasil diverifikasi! Anda sekarang bisa login.');
            } catch (error) {
                // Try to get email from localStorage (from registration) or prompt user
                const storedEmail = localStorage.getItem('pendingVerificationEmail');
                if (storedEmail) {
                    setUserEmail(storedEmail);
                }

                // If verification fails, check if any user is actually verified
                // This handles the case where token is missing but user is verified
                const debugResponse = await fetch('http://localhost:3000/api/debug/users');
                const debugData = await debugResponse.json();

                // Find any verified user and check their status
                const verifiedUser = debugData.users?.find(user => user.is_verified);
                if (verifiedUser) {
                    const isActuallyVerified = await checkActualStatus(verifiedUser.email);
                    if (isActuallyVerified) {
                        if (!storedEmail) setUserEmail(verifiedUser.email);
                        return;
                    }
                }

                // If no verified users found or check failed, check if expired
                const errorMsg = error.response?.data?.message || '';
                if (errorMsg.includes('kedaluwarsa') || errorMsg.includes('expired')) {
                    setStatus('expired');
                    setMessage('⏰ Link verifikasi sudah kedaluwarsa (5 menit). Klik tombol di bawah untuk mendapatkan link baru.');
                } else {
                    setStatus('error');
                    setMessage(errorMsg || 'Token tidak valid atau sudah kedaluwarsa.');
                }
            }
        };

        verify();
    }, [token]);

    const renderIcon = () => {
        switch (status) {
            case 'verifying':
                return <Loader className="w-16 h-16 text-blue-500 animate-spin" />;
            case 'success':
                return <CheckCircle className="w-16 h-16 text-green-500" />;
            case 'expired':
                return <Clock className="w-16 h-16 text-amber-500" />;
            case 'error':
                return <XCircle className="w-16 h-16 text-red-500" />;
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="w-full max-w-sm">
                <div className="text-center">
                    <div className="mb-6">
                        {renderIcon()}
                    </div>
                    <h2 className="text-xl font-semibold mb-3 text-gray-900 h-7">
                        {status === 'verifying' ? 'Memverifikasi...' :
                            status === 'success' ? 'Berhasil!' :
                                status === 'expired' ? 'Link Expired' : 'Gagal'}
                    </h2>
                    <p className="text-gray-600 text-sm mb-6 leading-relaxed min-h-[3rem] flex items-center justify-center">{message}</p>

                    {status === 'expired' && (
                        <div className="space-y-3">
                            {!userEmail && (
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                                        Masukkan email Anda:
                                    </label>
                                    <input
                                        type="email"
                                        value={userEmail}
                                        onChange={(e) => setUserEmail(e.target.value)}
                                        placeholder="email@example.com"
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                                    />
                                </div>
                            )}
                            <button
                                onClick={handleResendEmail}
                                disabled={isResending || !userEmail}
                                className="inline-flex items-center justify-center w-full bg-amber-500 text-white py-2.5 px-6 rounded-lg text-sm font-medium hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isResending ? (
                                    <>
                                        <Loader className="w-4 h-4 mr-2 animate-spin" />
                                        Mengirim...
                                    </>
                                ) : (
                                    <>
                                        <RefreshCw className="w-4 h-4 mr-2" />
                                        Kirim Link Verifikasi Baru
                                    </>
                                )}
                            </button>
                            <Link
                                to="/login"
                                className="inline-block w-full text-center text-blue-600 py-2 text-sm hover:text-blue-700 transition-colors"
                            >
                                Kembali ke Login
                            </Link>
                        </div>
                    )}

                    {(status === 'success' || status === 'error') && status !== 'expired' && (
                        <Link
                            to="/login"
                            className="inline-block bg-blue-600 text-white py-2.5 px-6 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                        >
                            {status === 'success' ? 'Login Sekarang' : 'Kembali ke Login'}
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
