const API_BASE = '/api';

async function fetchDoctors() {
    try {
        const res = await fetch(`${API_BASE}/doctors`);
        if (!res.ok) throw new Error('Failed to fetch doctors');
        return await res.json();
    } catch (error) {
        console.error(error);
        return [];
    }
}

async function bookAppointment(data) {
    try {
        const res = await fetch(`${API_BASE}/appointments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return await res.json();
    } catch (error) {
        console.error(error);
        return { error: 'Network error occurred' };
    }
}

async function fetchAppointments(email) {
    try {
        const res = await fetch(`${API_BASE}/appointments/${encodeURIComponent(email)}`);
         if (!res.ok) throw new Error('Failed to fetch appointments');
        return await res.json();
    } catch (error) {
        console.error(error);
        return [];
    }
}

async function fetchAdminAppointments() {
    try {
        const res = await fetch(`${API_BASE}/admin/appointments`);
        if (!res.ok) throw new Error('Failed to fetch admin appointments');
        return await res.json();
    } catch (error) {
        console.error(error);
        return [];
    }
}

async function updateAppointmentStatus(id, status) {
    try {
        const res = await fetch(`${API_BASE}/admin/appointments/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        return await res.json();
    } catch (error) {
        console.error(error);
        return { error: 'Network error occurred' };
    }
}

window.api = { fetchDoctors, bookAppointment, fetchAppointments, fetchAdminAppointments, updateAppointmentStatus };
