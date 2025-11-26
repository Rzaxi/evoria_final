import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { eventsAPI } from '../../services/api';
import { toast } from 'react-toastify';
import TicketCard from '../../components/ticket/TicketCard';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const EventTicket = () => {
  const { id, registrationId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [registration, setRegistration] = useState(null);
  const [attendanceToken, setAttendanceToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const ticketRef = useRef(null);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      navigate('/login');
      return;
    }
    fetchTicketData();
  }, [id, registrationId]);

  const fetchTicketData = async () => {
    try {
      setIsLoading(true);

      const token = localStorage.getItem('token');

      // Fetch event data and attendance token
      const [eventResponse, tokenResponse] = await Promise.all([
        eventsAPI.getById(id),
        fetch(`/api/events/${id}/attendance-token`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }).then(res => res.json())
      ]);

      setEvent(eventResponse.data);

      if (tokenResponse.success) {
        setAttendanceToken(tokenResponse.attendance_token);
      } else {
        // Set fallback attendance token for demo
        setAttendanceToken('1918148152');
      }

      // Generate consistent nomor_faktur based on registrationId and eventId
      const consistentHash = btoa(`${registrationId}-${id}-${user.id}`).replace(/[^a-zA-Z0-9]/g, '').substr(0, 9);

      setRegistration({
        id: registrationId,
        nomor_faktur: `yp-${registrationId.replace(/[^0-9]/g, '').substr(-8)}-${consistentHash}`,
        tanggal_transaksi: '2025-10-22T08:28:00Z',
        status: 'Payment Success',
        jumlah: 1
      });
    } catch (error) {
      console.error('Error fetching ticket data:', error);

      // Generate consistent data for demo
      const consistentHash = btoa(`${registrationId}-${id}-${user.id}`).replace(/[^a-zA-Z0-9]/g, '').substr(0, 9);

      // Create mock data for demo
      setEvent({
        judul: 'PANGGUNG GEMBIRA 2025',
        tanggal: '2025-10-29',
        waktu: '08:28',
        lokasi: 'PONDOK PESANTREN DARUL AMANAH',
        biaya: 0
      });
      setRegistration({
        id: registrationId || 'demo',
        nomor_faktur: `yp-${registrationId ? registrationId.replace(/[^0-9]/g, '').substr(-8) : '17611377'}-${consistentHash}`,
        tanggal_transaksi: '2025-10-22T08:28:00Z',
        status: 'Payment Success',
        jumlah: 1
      });

      // Set fallback attendance token for demo
      if (!attendanceToken) {
        setAttendanceToken('1918148152');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadTicket = async () => {
    if (!ticketRef.current) {
      toast.error('Tiket tidak ditemukan');
      return;
    }

    try {
      setIsDownloading(true);
      toast.info('Sedang memproses download...');

      // Wait for QR code to render completely
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Capture the ticket element as canvas
      const canvas = await html2canvas(ticketRef.current, {
        scale: 2, // Higher quality
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: ticketRef.current.scrollWidth,
        height: ticketRef.current.scrollHeight,
        onclone: (clonedDoc) => {
          // Ensure all elements are visible in clone
          const clonedElement = clonedDoc.querySelector('[data-ticket-card]') || clonedDoc.body;
          if (clonedElement) {
            clonedElement.style.transform = 'none';
            clonedElement.style.animation = 'none';
          }
        }
      });

      // Create PDF
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Calculate dimensions to fit A4
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min((pdfWidth - 20) / imgWidth, (pdfHeight - 20) / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 10; // Small margin from top

      // Add image to PDF
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);

      // Generate filename
      const eventTitle = event?.judul?.replace(/[^a-zA-Z0-9]/g, '_') || 'Event';
      const fileName = `E-Ticket_${eventTitle}_${registration?.id || 'ticket'}.pdf`;

      // Download PDF
      pdf.save(fileName);

      toast.success('E-Tiket berhasil didownload!');
    } catch (error) {
      console.error('Error downloading ticket:', error);
      toast.error('Gagal mendownload tiket. Silakan coba lagi.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <button
              onClick={() => navigate('/profile/settings?tab=my-events')}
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
      {event && registration && (
        <div ref={ticketRef}>
          <TicketCard
            event={event}
            registration={registration}
            user={user}
            attendanceToken={attendanceToken}
            invoiceNumber={registration?.nomor_faktur}
            onDownload={handleDownloadTicket}
            showDownloadButton={true}
            isDownloading={isDownloading}
          />
        </div>
      )}
    </div>
  );
};

export default EventTicket;
