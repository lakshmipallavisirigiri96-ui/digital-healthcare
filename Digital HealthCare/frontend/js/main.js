document.addEventListener('DOMContentLoaded', async () => {
    // Load Doctors
    const doctorsContainer = document.getElementById('doctorsContainer');
    const doctorSelect = document.getElementById('doctorId');
    
    const doctors = await window.api.fetchDoctors();
    
    // Render Doctors Grid
    if (doctors.length === 0) {
        doctorsContainer.innerHTML = '<p class="text-muted">No doctors found.</p>';
        doctorSelect.innerHTML = '<option value="">No doctors available</option>';
    } else {
        doctorsContainer.innerHTML = '';
        doctorSelect.innerHTML = '<option value="">Choose a specialist...</option>';
        
        doctors.forEach(doc => {
            // Add to grid
            const card = document.createElement('div');
            card.className = 'doctor-card glass-panel fade-in-up';
            card.innerHTML = `
                <img src="${doc.image || 'https://via.placeholder.com/150'}" alt="${doc.name}" class="doctor-img">
                <h3 class="doctor-name">${doc.name}</h3>
                <p class="doctor-spec">${doc.specialty}</p>
                <div style="color: #fbbf24; margin-bottom: 0.5rem; font-size: 1.1rem; letter-spacing: 2px;">
                    ${'★'.repeat(Math.round(doc.rating || 5))}${'☆'.repeat(5 - Math.round(doc.rating || 5))} 
                    <span style="color: var(--text-muted); font-size: 0.85rem; letter-spacing: 0; margin-left: 5px;">${doc.rating ? doc.rating.toFixed(1) : '5.0'}</span>
                </div>
                <p class="doctor-avail"><small>⏱️ ${doc.availability}</small></p>
            `;
            doctorsContainer.appendChild(card);
            
            // Add to dropdown
            const option = document.createElement('option');
            option.value = doc.id;
            // Removed 'Dr.' to prevent duplication since DB seeded with it
            option.textContent = `${doc.name} - ${doc.specialty}`;
            doctorSelect.appendChild(option);
        });
    }

    // Handle Form Submission
    const bookingForm = document.getElementById('bookingForm');
    const formMessage = document.getElementById('formMessage');

    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btn = bookingForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Booking...';
        
        const data = {
            patientName: document.getElementById('patientName').value,
            patientEmail: document.getElementById('patientEmail').value,
            doctorId: document.getElementById('doctorId').value,
            date: document.getElementById('date').value,
            time: document.getElementById('time').value
        };

        const result = await window.api.bookAppointment(data);
        
        if (result.success) {
            formMessage.innerHTML = `<span style="color: var(--primary);">Success: </span> ${result.message}`;
            bookingForm.reset();
        } else {
            formMessage.innerHTML = `<span style="color: red;">Error: </span> ${result.error || 'Something went wrong.'}`;
        }
        
        btn.disabled = false;
        btn.textContent = 'Confirm Booking';
    });

});
