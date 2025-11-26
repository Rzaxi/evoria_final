# 🐛 Bug Fixes - Organizer Issues

## 🔧 Fixed Issues

### 1. ❌ **Delete Event Error 400**
**Problem**: Event tidak bisa dihapus jika sudah ada peserta
```
Error: "Tidak dapat menghapus event yang sudah memiliki peserta"
```

**Solution**: Allow cascade delete
- Delete certificates first
- Delete daily attendances  
- Delete event registrations
- Then delete event

**File**: `backend/controllers/organizerController.js` - `deleteEvent` function

---

### 2. ❌ **Registration Error 403 Forbidden**
**Problem**: Frontend mencoba fetch ticket categories tapi API disabled
```
Error: GET /api/events/175/ticket-categories 403 (Forbidden)
```

**Solution**: Enable simple endpoint that returns empty array
```javascript
router.get('/events/:eventId/ticket-categories', (req, res) => {
  res.json({
    success: true,
    data: [] // Empty array since ticket categories disabled
  });
});
```

**File**: `backend/routes/api.js`

---

## ✅ How to Test

### Test Delete Event
1. Login sebagai organizer
2. Go to Events Management
3. Try delete event yang ada pesertanya
4. Should work now (cascade delete)

### Test Event Registration  
1. Go to event detail page
2. Click "Daftar Event" 
3. Should not get 403 error anymore
4. Registration flow should work

---

## 🚀 Restart Backend

Setelah fix, restart backend server:

```bash
cd backend
npm start
# or
nodemon app.js
```

---

## 📊 Expected Behavior

### Delete Event
- ✅ Can delete events with participants
- ✅ All related data cleaned up properly
- ✅ No foreign key constraint errors

### Event Registration
- ✅ No 403 errors on ticket categories
- ✅ Registration flow works smoothly
- ✅ User can register for events

---

## 🔍 Debug Commands

If still having issues:

```sql
-- Check event registrations
SELECT e.judul, COUNT(er.id) as participants
FROM Events e
LEFT JOIN EventRegistrations er ON e.id = er.event_id
GROUP BY e.id, e.judul;

-- Check certificates
SELECT e.judul, COUNT(ci.id) as certificates
FROM Events e  
LEFT JOIN certificates_issued ci ON e.id = ci.event_id
GROUP BY e.id, e.judul;
```

---

## 📝 Notes

- Ticket categories system is temporarily disabled
- Events can be deleted even with participants (cascade delete)
- Registration works without ticket categories
- All related data properly cleaned up on delete

**Both issues should be resolved now!** 🎉
