import { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import api, { errMsg } from '../api.js';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bookings/my')
      .then((r) => setBookings(r.data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, []);

  const downloadPdf = async (b) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('DarshanEase - Booking Confirmation', 20, 22);
    doc.setFontSize(12);
    const lines = [
      `Booking ID: ${b._id}`,
      `Temple: ${b.temple?.name} (${b.temple?.location})`,
      `Devotee: ${b.devoteeName}`,
      `Phone: ${b.phone}`,
      `Visit date: ${new Date(b.visitDate).toLocaleDateString()}`,
      `Darshan: ${b.category} x ${b.quantity} ticket(s) at Rs. ${b.pricePerTicket}`,
      `Convenience charge: Rs. ${b.convenienceCharge}`,
      `Total paid: Rs. ${b.totalAmount}`,
    ];
    lines.forEach((l, i) => doc.text(l, 20, 42 + i * 10));
    const qr = await QRCode.toDataURL(`DarshanEase|${b._id}|${b.temple?.name}|${b.category}|${b.quantity}|${b.visitDate}`);
    doc.addImage(qr, 'PNG', 20, 42 + lines.length * 10 + 6, 50, 50);
    doc.setFontSize(10);
    doc.text('Show this QR code at the temple entrance.', 20, 42 + lines.length * 10 + 64);
    doc.save(`booking-${b._id}.pdf`);
  };

  return (
    <div className="container py-4">
      <h2 className="mb-3">My bookings</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <p>Loading...</p>}
      {!loading && !bookings.length && <p>You have no bookings yet. Pick a temple from the Temples page to book your first darshan.</p>}
      <div className="table-responsive">
        {bookings.length > 0 && (
          <table className="table table-hover bg-white align-middle">
            <thead><tr><th>Temple</th><th>Visit date</th><th>Darshan</th><th>Tickets</th><th>Total</th><th></th></tr></thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.temple?.name}<br /><small className="text-muted">{b.temple?.location}</small></td>
                  <td>{new Date(b.visitDate).toLocaleDateString()}</td>
                  <td>{b.category}</td>
                  <td>{b.quantity}</td>
                  <td>₹{b.totalAmount}</td>
                  <td><button className="btn btn-sm btn-saffron" onClick={() => downloadPdf(b)}>Download PDF</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
