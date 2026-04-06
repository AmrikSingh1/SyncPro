import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Provider {
  id: string;
  name: string;
  category: string;
  specialty?: string;
  rating: number;
  review_count?: number;
  image_url: string;
  description?: string;
  price_range?: string;
  location?: string;
  experience_years?: number;
  available?: boolean;
}

export interface Appointment {
  id: string;
  provider_id: string;
  user_id: string;
  appointment_date: string; // ISO 8601
  status: 'upcoming' | 'past' | 'cancelled';
  provider?: Provider;
  notes?: string;
}

interface BookingState {
  appointments: Appointment[];
  providers: Provider[];
  isLoading: boolean;
  error: string | null;
}

const initialState: BookingState = {
  appointments: [],
  providers: [],
  isLoading: false,
  error: null,
};

const bookingSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    setAppointments: (state, action: PayloadAction<Appointment[]>) => {
      state.appointments = action.payload;
    },
    addAppointment: (state, action: PayloadAction<Appointment>) => {
      state.appointments.push(action.payload);
    },
    updateAppointment: (state, action: PayloadAction<Partial<Appointment> & { id: string }>) => {
      const idx = state.appointments.findIndex(a => a.id === action.payload.id);
      if (idx !== -1) {
        state.appointments[idx] = { ...state.appointments[idx], ...action.payload };
      }
    },
    removeAppointment: (state, action: PayloadAction<string>) => {
      state.appointments = state.appointments.filter(appt => appt.id !== action.payload);
    },
    setProviders: (state, action: PayloadAction<Provider[]>) => {
      state.providers = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setAppointments, addAppointment, updateAppointment, removeAppointment, setProviders, setLoading, setError } = bookingSlice.actions;
export default bookingSlice.reducer;
