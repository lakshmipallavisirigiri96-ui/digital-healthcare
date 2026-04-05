const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'healthcare.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to the database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initializeDB();
    }
});

function initializeDB() {
    db.serialize(() => {
        // Create Doctors Table
        db.run(`
            CREATE TABLE IF NOT EXISTS Doctors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                specialty TEXT NOT NULL,
                availability TEXT,
                image TEXT
            )
        `);

        // Create Patients Table
        db.run(`
            CREATE TABLE IF NOT EXISTS Patients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                phone TEXT,
                address TEXT
            )
        `);

        // Create Appointments Table
        db.run(`
            CREATE TABLE IF NOT EXISTS Appointments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patientId INTEGER,
                doctorId INTEGER,
                date TEXT NOT NULL,
                time TEXT NOT NULL,
                status TEXT DEFAULT 'Scheduled',
                meetLink TEXT,
                FOREIGN KEY (patientId) REFERENCES Patients(id),
                FOREIGN KEY (doctorId) REFERENCES Doctors(id)
            )
        `);

        // Create Reviews Table
        db.run(`
            CREATE TABLE IF NOT EXISTS Reviews (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                doctorId INTEGER,
                rating INTEGER NOT NULL,
                comment TEXT,
                FOREIGN KEY (doctorId) REFERENCES Doctors(id)
            )
        `);

        // Create Medical Records Table
        db.run(`
            CREATE TABLE IF NOT EXISTS MedicalRecords (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patientId INTEGER,
                title TEXT NOT NULL,
                description TEXT,
                fileUrl TEXT,
                date TEXT NOT NULL,
                FOREIGN KEY (patientId) REFERENCES Patients(id)
            )
        `);

        // Create Prescriptions Table
        db.run(`
            CREATE TABLE IF NOT EXISTS Prescriptions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patientId INTEGER,
                doctorId INTEGER,
                medication TEXT NOT NULL,
                dosage TEXT NOT NULL,
                instructions TEXT,
                date TEXT NOT NULL,
                FOREIGN KEY (patientId) REFERENCES Patients(id),
                FOREIGN KEY (doctorId) REFERENCES Doctors(id)
            )
        `);

        // Seed some initial data
        db.get("SELECT COUNT(*) AS count FROM Doctors", (err, row) => {
            if (row && row.count === 0) {
                db.run(`INSERT INTO Doctors (name, specialty, availability, image) VALUES 
                    ('Dr. Sarah Jenkins', 'Cardiologist', 'Mon, Wed, Fri', 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&q=80'),
                    ('Dr. Mark Stevenson', 'Dermatologist', 'Tue, Thu', 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&q=80'),
                    ('Dr. Emily Chen', 'Pediatrician', 'Mon, Tue, Wed, Thu, Fri', 'https://images.unsplash.com/photo-1594824436998-dabc82b5fa36?w=300&q=80')
                `, function(err) {
                    if (!err) {
                        db.run(`INSERT INTO Reviews (doctorId, rating, comment) VALUES 
                            (1, 5, 'Dr. Jenkins is amazing! Very attentive.'),
                            (1, 4, 'Good consultation, straight to the point.'),
                            (2, 5, 'Highly recommend Dr. Stevenson for skin issues.'),
                            (3, 5, 'Great with my kids. Very patient.')
                        `);
                        
                        // Seed Demo Patient
                        db.run("INSERT INTO Patients (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)", 
                            ['Demo Patient', 'demo@example.com', 'password', '555-0199', '123 Health Ave'], function(err) {
                            if(!err) {
                                const patientId = this.lastID;
                                
                                db.run(`INSERT INTO MedicalRecords (patientId, title, description, fileUrl, date) VALUES 
                                    (?, 'Annual Blood Work', 'CBC and lipid panel results. Normal levels.', '#', '2026-03-15'),
                                    (?, 'Chest X-Ray', 'Clear lungs, no abnormalities detected.', '#', '2025-11-02')
                                `, [patientId, patientId]);
                                
                                db.run(`INSERT INTO Prescriptions (patientId, doctorId, medication, dosage, instructions, date) VALUES 
                                    (?, 1, 'Lisinopril', '10mg', 'Take once daily in the morning with water.', '2026-03-20'),
                                    (?, 2, 'Hydrocortisone Cream', '1%', 'Apply to affected area twice daily.', '2026-03-22')
                                `, [patientId, patientId]);
                            }
                        });
                    }
                });
            }
        });
    });
}

module.exports = db;
