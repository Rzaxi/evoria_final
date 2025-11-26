import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';

const SessionManager = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const timeoutRef = useRef(null);
    const warningTimeoutRef = useRef(null);
    const lastActivityRef = useRef(Date.now());

    // Check if current user is admin (optimized - no logging in production)
    const isAdmin = () => {
        const adminToken = localStorage.getItem('adminToken');
        const adminUser = localStorage.getItem('adminUser');
        return !!(adminToken && adminUser);
    };

    // ⚠️ SESSION TIMEOUT IS ONLY FOR ADMIN USERS
    // Regular users and Event Organizers do NOT have session timeout
    const SESSION_TIMEOUT = 5 * 60 * 1000; // 5 minutes in milliseconds
    const WARNING_TIME = 1 * 60 * 1000; // Show warning 1 minute before timeout

    // Configuration (PRODUCTION READY)
    const TEST_MODE = false; // false = 5 min timeout (PRODUCTION) | true = 2 min (TESTING)
    const DEBUG_MODE = false; // false = No logs (PRODUCTION) | true = Show logs (DEBUG)
    const ACTUAL_TIMEOUT = TEST_MODE ? 2 * 60 * 1000 : SESSION_TIMEOUT;

    // Debug logger
    const debugLog = (...args) => {
        if (DEBUG_MODE) {
            console.log(...args);
        }
    };

    const clearSession = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        sessionStorage.clear();
    };

    const redirectToLogin = () => {
        clearSession();
        const currentPath = location.pathname;

        if (currentPath.startsWith('/admin')) {
            toast.error('Session expired. Please login again.');
            navigate('/login/admin', { replace: true });
        } else {
            toast.error('Session expired. Please login again.');
            navigate('/login', { replace: true });
        }
    };

    const showSessionWarning = () => {
        toast.warning('Your session will expire in 1 minute. Please save your work.', {
            position: 'top-center',
            autoClose: 10000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
        });
    };

    const resetSessionTimer = () => {
        // Clear existing timers
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        if (warningTimeoutRef.current) {
            clearTimeout(warningTimeoutRef.current);
        }

        // ONLY set timers if user is ADMIN (not regular user or EO)
        if (!isAdmin()) {
            debugLog('⏭️ Skipping session timer - not admin');
            return; // Exit early - no session timeout for regular users and EOs
        }

        lastActivityRef.current = Date.now();

        const warningTime = ACTUAL_TIMEOUT - WARNING_TIME;
        const timeoutMinutes = (ACTUAL_TIMEOUT / 1000 / 60).toFixed(1);

        debugLog(`⏰ Session timer reset - timeout in ${timeoutMinutes} minutes`);

        // Set warning timer (ADMIN ONLY)
        warningTimeoutRef.current = setTimeout(() => {
            debugLog('⚠️ Showing session warning');
            showSessionWarning();
        }, warningTime);

        // Set logout timer (ADMIN ONLY)
        timeoutRef.current = setTimeout(() => {
            debugLog('🚪 Session timeout - logging out');
            redirectToLogin();
        }, ACTUAL_TIMEOUT);
    };

    const handleUserActivity = () => {
        // Only reset timer for admin users
        if (!isAdmin()) {
            return;
        }

        const now = Date.now();
        const timeSinceLastActivity = now - lastActivityRef.current;

        // Reset timer if last activity was more than 10 seconds ago
        // This prevents too frequent timer resets
        if (timeSinceLastActivity > 10000) {
            debugLog('🔄 User activity detected - resetting timer');
            resetSessionTimer();
        }
    };

    useEffect(() => {
        // Check if user is admin on every route change
        const checkAdmin = isAdmin();

        debugLog(`📍 Route changed: ${location.pathname}, Admin: ${checkAdmin}`);

        // ONLY manage session for ADMIN users
        if (!checkAdmin) {
            // Clear any existing timers if user is not admin
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
            if (warningTimeoutRef.current) {
                clearTimeout(warningTimeoutRef.current);
                warningTimeoutRef.current = null;
            }
            debugLog('⏭️ Session management disabled - not admin');
            return; // Skip session management for regular users and EOs
        }

        // Set initial timer for admin
        debugLog('✅ Admin session management enabled');
        resetSessionTimer();

        // Activity events to track (ADMIN ONLY)
        const events = [
            'mousedown',
            'mousemove',
            'keypress',
            'scroll',
            'touchstart',
            'click'
        ];

        // Add event listeners
        debugLog('👂 Adding event listeners for activity tracking');
        events.forEach(event => {
            document.addEventListener(event, handleUserActivity, true);
        });

        // Cleanup function
        return () => {
            debugLog('🧹 Cleaning up session timers and event listeners');
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            if (warningTimeoutRef.current) {
                clearTimeout(warningTimeoutRef.current);
            }

            events.forEach(event => {
                document.removeEventListener(event, handleUserActivity, true);
            });
        };
    }, [location.pathname]); // Re-run when route changes

    // Listen for storage changes (logout in another tab) and session expired events
    // This applies to ALL users (admin, regular users, EOs) for multi-tab logout sync
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === 'token' || e.key === 'adminToken') {
                if (!e.newValue) {
                    // Token was removed in another tab
                    redirectToLogin();
                }
            }
        };

        const handleSessionExpired = (e) => {
            // Handle session expired event from API interceptor
            toast.error(e.detail?.message || 'Session expired. Please login again.');
            setTimeout(() => {
                redirectToLogin();
            }, 1000); // Small delay to show the toast
        };

        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('sessionExpired', handleSessionExpired);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('sessionExpired', handleSessionExpired);
        };
    }, []);

    // This component doesn't render anything
    return null;
};

export default SessionManager;
