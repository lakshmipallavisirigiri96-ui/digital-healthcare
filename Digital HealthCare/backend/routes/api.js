const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all doctors
router.get('/doctors', (req, res) => {
    db.all(`
        SELECT d.*, ROUND(AVG(r.rating), 1) as rating 
        FROM Doctors d
        LEFT JOIN Reviews r ON d.id = r.doctorId
        GROUP BY d.id
    `, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Book an appointment (simplified: creates patient if not exists)
router.post('/appointments', (req, res) => {
    const { patientName, patientEmail, doctorId, date, time } = req.body;

    if (!patientName || !patientEmail || !doctorId || !date || !time) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    // Insert or get patient
    db.get("SELECT id FROM Patients WHERE email = ?", [patientEmail], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (row) {
            createAppointment(row.id);
        } else {
            db.run("INSERT INTO Patients (name, email, password) VALUES (?, ?, 'defaultpass')", [patientName, patientEmail], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                createAppointment(this.lastID);
            });
        }
    });

    function createAppointment(patientId) {
        const meetLink = "https://meet.healthcare.com/vroom-" + Math.random().toString(36).substring(2, 10);
        db.run(
            "INSERT INTO Appointments (patientId, doctorId, date, time, meetLink) VALUES (?, ?, ?, ?, ?)",
            [patientId, doctorId, date, time, meetLink],
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, appointmentId: this.lastID, message: "Appointment booked successfully!" });
            }
        );
    }
});

// Get appointments for a user/email
router.get('/appointments/:email', (req, res) => {
    const email = req.params.email;
    db.all(`
        SELECT a.id, a.date, a.time, a.status, a.meetLink, d.name as doctorName, d.specialty 
        FROM Appointments a 
        JOIN Patients p ON a.patientId = p.id
        JOIN Doctors d ON a.doctorId = d.id
        WHERE p.email = ?
        ORDER BY a.date, a.time
    `, [email], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Admin: Get all appointments
router.get('/admin/appointments', (req, res) => {
    db.all(`
        SELECT a.id, p.name as patientName, p.email as patientEmail, d.name as doctorName, a.date, a.time, a.status 
        FROM Appointments a 
        JOIN Patients p ON a.patientId = p.id
        JOIN Doctors d ON a.doctorId = d.id
        ORDER BY a.date DESC
    `, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Admin: Update appointment status
router.put('/admin/appointments/:id/status', (req, res) => {
    const { status } = req.body;
    const { id } = req.params;
    if (!status) return res.status(400).json({ error: "Missing status" });
    
    db.run("UPDATE Appointments SET status = ? WHERE id = ?", [status, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: "Status updated" });
    });
});

// Auth: Register
router.post('/auth/register', (req, res) => {
    const { name, email, password, phone, address } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: "Name, email, password required" });

    db.run("INSERT INTO Patients (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)",
        [name, email, password, phone || '', address || ''], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, user: { id: this.lastID, name, email } });
        });
});

// Auth: Login
router.post('/auth/login', (req, res) => {
    const { email, password } = req.body;
    db.get("SELECT id, name, email FROM Patients WHERE email = ? AND password = ?", [email, password], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(401).json({ error: "Invalid credentials" });
        res.json({ success: true, user: row });
    });
});

// Get user profile
router.get('/patients/:id', (req, res) => {
    db.get("SELECT id, name, email, phone, address FROM Patients WHERE id = ?", [req.params.id], (err, row) => {
        if (err || !row) return res.status(404).json({ error: "Not found" });
        res.json(row);
    });
});

// Update user profile
router.put('/patients/:id', (req, res) => {
    const { phone, address } = req.body;
    db.run("UPDATE Patients SET phone = ?, address = ? WHERE id = ?", [phone, address, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Get Medical Records
router.get('/records/:patientId', (req, res) => {
    db.all("SELECT * FROM MedicalRecords WHERE patientId = ? ORDER BY date DESC", [req.params.patientId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Get Prescriptions
router.get('/prescriptions/:patientId', (req, res) => {
    db.all(`
        SELECT p.*, d.name as doctorName 
        FROM Prescriptions p JOIN Doctors d ON p.doctorId = d.id 
        WHERE p.patientId = ? ORDER BY p.date DESC
    `, [req.params.patientId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

module.exports = router;
