// Typed interface definitions matching the C# models exactly
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Customer';
}

export interface Business {
  id: string;
  name: string;
  businessType: number; // Enum: 0=Restaurant, 1=Gym, 2=Salon, 3=Clinic, 4=Coaching, 5=Turf, 6=Other
  businessTypeString?: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  openingTime: string;
  closingTime: string;
  createdAt: string;
}

export interface Offer {
  id: string;
  businessId: string;
  businessName?: string;
  businessType?: number;
  title: string;
  description: string;
  category: string;
  originalPrice: number;
  offerPrice: number;
  discountPercentage: number;
  startDate: string;
  endDate: string;
  termsAndConditions: string;
  status: number; // Enum: 0=Draft, 1=Active, 2=Paused, 3=Expired, 4=Cancelled
  statusString?: string;
  maxBookingPerCustomer: number;
  slotCount?: number;
  createdAt?: string;
}

export interface OfferSlot {
  id: string;
  offerId: string;
  offerTitle?: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  remainingCapacity?: number;
  status: number; // Enum: 0=Available, 1=Full, 2=Closed, 3=Expired, 4=Cancelled
  statusString?: string;
  createdAt?: string;
}

export interface Booking {
  id: string;
  bookingReference: string;
  offerId: string;
  offerTitle?: string;
  businessName?: string;
  slotId: string;
  slotDate?: string;
  startTime?: string;
  endTime?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  peopleCount: number;
  specialNote: string;
  status: number; // Enum: 0=Pending, 1=Confirmed, 2=Cancelled, 3=Completed, 4=NoShow
  statusString?: string;
  createdAt: string;
}

export interface DashboardSummary {
  totalOffers: number;
  activeOffers: number;
  totalBookings: number;
  todayBookings: number;
  totalCapacity: number;
  bookedSeats: number;
  availableSeats: number;
  conversionRate: number;
  recentBookings: Booking[];
  recentOffers: Offer[];
}

const API_BASE_URL = 'http://localhost:5000/api';

// Check if we have network failures. If so, fallback to localStorage database.
let useLocalMock = false;

// Mock database initial structures
const initialBusinesses: Business[] = [
  {
    id: 'b1111111-1111-1111-1111-111111111111',
    name: 'Bistro Delight',
    businessType: 0, // Restaurant
    ownerName: 'Admin Owner',
    phone: '+1 555-0199',
    email: 'bistro@booking.com',
    address: '123 Food Street, Downtown',
    city: 'New York',
    openingTime: '11:00',
    closingTime: '23:00',
    createdAt: new Date().toISOString()
  },
  {
    id: 'b2222222-2222-2222-2222-222222222222',
    name: 'Iron Temple Gym',
    businessType: 1, // Gym
    ownerName: 'Admin Owner',
    phone: '+1 555-0255',
    email: 'irontemple@booking.com',
    address: '456 Power Ave, Brooklyn',
    city: 'New York',
    openingTime: '06:00',
    closingTime: '22:00',
    createdAt: new Date().toISOString()
  }
];

const initialOffers: Offer[] = [
  {
    id: 'o1111111-1111-1111-1111-111111111111',
    businessId: 'b1111111-1111-1111-1111-111111111111',
    title: '50% Off Premium Steak Dinner',
    description: 'Enjoy our signature dry-aged ribeye steak with truffle fries and a dessert of choice at exactly half price.',
    category: 'Dinner',
    originalPrice: 120.00,
    offerPrice: 60.00,
    discountPercentage: 50.00,
    startDate: new Date(Date.now() - 86400000).toISOString().split('T')[0] + 'T00:00:00',
    endDate: new Date(Date.now() + 864000000).toISOString().split('T')[0] + 'T23:59:59',
    termsAndConditions: 'Valid for dine-in only. Maximum of 4 people per booking. Not valid with other promos.',
    status: 1, // Active
    maxBookingPerCustomer: 2,
    createdAt: new Date().toISOString()
  },
  {
    id: 'o2222222-2222-2222-2222-222222222222',
    businessId: 'b2222222-2222-2222-2222-222222222222',
    title: 'Weekend Pass Unlimited Access',
    description: 'Get complete access to all gym equipment, steam bath, and swimming pool for a single weekend day.',
    category: 'Passes',
    originalPrice: 50.00,
    offerPrice: 20.00,
    discountPercentage: 60.00,
    startDate: new Date(Date.now() - 86400000).toISOString().split('T')[0] + 'T00:00:00',
    endDate: new Date(Date.now() + 500000000).toISOString().split('T')[0] + 'T23:59:59',
    termsAndConditions: 'Valid only on Saturday or Sunday. Bring active wear and indoor shoes.',
    status: 1, // Active
    maxBookingPerCustomer: 1,
    createdAt: new Date().toISOString()
  }
];

const initialSlots: OfferSlot[] = [
  {
    id: 's1111111-1111-1111-1111-111111111111',
    offerId: 'o1111111-1111-1111-1111-111111111111',
    slotDate: new Date().toISOString().split('T')[0] + 'T00:00:00',
    startTime: '17:00',
    endTime: '19:00',
    capacity: 10,
    bookedCount: 0,
    status: 0, // Available
    createdAt: new Date().toISOString()
  },
  {
    id: 's2222222-2222-2222-2222-222222222222',
    offerId: 'o1111111-1111-1111-1111-111111111111',
    slotDate: new Date().toISOString().split('T')[0] + 'T00:00:00',
    startTime: '19:30',
    endTime: '21:30',
    capacity: 8,
    bookedCount: 8,
    status: 1, // Full
    createdAt: new Date().toISOString()
  },
  {
    id: 's3333333-3333-3333-3333-333333333333',
    offerId: 'o1111111-1111-1111-1111-111111111111',
    slotDate: new Date(Date.now() + 86400000).toISOString().split('T')[0] + 'T00:00:00',
    startTime: '18:00',
    endTime: '20:00',
    capacity: 12,
    bookedCount: 2,
    status: 0, // Available
    createdAt: new Date().toISOString()
  },
  {
    id: 's4444444-4444-4444-4444-444444444444',
    offerId: 'o2222222-2222-2222-2222-222222222222',
    slotDate: new Date(Date.now() + 172800000).toISOString().split('T')[0] + 'T00:00:00',
    startTime: '09:00',
    endTime: '12:00',
    capacity: 15,
    bookedCount: 5,
    status: 0, // Available
    createdAt: new Date().toISOString()
  },
  {
    id: 's5555555-5555-5555-5555-555555555555',
    offerId: 'o2222222-2222-2222-2222-222222222222',
    slotDate: new Date(Date.now() + 172800000).toISOString().split('T')[0] + 'T00:00:00',
    startTime: '14:00',
    endTime: '17:00',
    capacity: 15,
    bookedCount: 0,
    status: 0, // Available
    createdAt: new Date().toISOString()
  }
];

const initialBookings: Booking[] = [
  {
    id: 'bkg11111-1111-1111-1111-111111111111',
    bookingReference: 'REF-8F92-4C10',
    offerId: 'o1111111-1111-1111-1111-111111111111',
    slotId: 's3333333-3333-3333-3333-333333333333',
    customerName: 'Alice Williams',
    customerPhone: '1234567890',
    customerEmail: 'alice@example.com',
    peopleCount: 2,
    specialNote: 'Celebrating wedding anniversary.',
    status: 1, // Confirmed
    createdAt: new Date(Date.now() - 7200000).toISOString()
  }
];

// Initialize localStorage databases if not present
const getStorageItem = <T>(key: string, fallback: T): T => {
  const item = localStorage.getItem(key);
  if (!item) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  return JSON.parse(item);
};

const setStorageItem = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Seed Local Storage
getStorageItem('mock_businesses', initialBusinesses);
getStorageItem('mock_offers', initialOffers);
getStorageItem('mock_slots', initialSlots);
getStorageItem('mock_bookings', initialBookings);

const getAuthHeader = (): Record<string, string> => {
  const token = localStorage.getItem('auth_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// Network Request Helper
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...(options.headers as Record<string, string> || {}),
  };

  if (useLocalMock) {
    return handleMockRequest<T>(path, options);
  }

  try {
    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      const errBody = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(errBody.message || `HTTP error ${response.status}`);
    }
    if (response.status === 204) {
      return {} as T;
    }
    return await response.json();
  } catch (error: any) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      console.warn('Backend server not responding. Falling back to local storage mock database.');
      useLocalMock = true;
      return handleMockRequest<T>(path, options);
    }
    throw error;
  }
}

// Router for local storage operations mimicking Web API behavior
function handleMockRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  return new Promise((resolve, reject) => {
    // Small delay to simulate network latency
    setTimeout(() => {
      try {
        const method = options.method || 'GET';
        const body = options.body ? JSON.parse(options.body as string) : null;

        const businesses = getStorageItem<Business[]>('mock_businesses', initialBusinesses);
        const offers = getStorageItem<Offer[]>('mock_offers', initialOffers);
        const slots = getStorageItem<OfferSlot[]>('mock_slots', initialSlots);
        const bookings = getStorageItem<Booking[]>('mock_bookings', initialBookings);

        // --- AUTH ---
        if (path === '/auth/login' && method === 'POST') {
          const { email, password } = body;
          if (email === 'admin@booking.com' && password === 'Admin@123') {
            resolve({
              token: 'mock-jwt-token-admin',
              name: 'Admin Owner',
              email: 'admin@booking.com',
              role: 'Admin'
            } as unknown as T);
            return;
          }

          // Check registered users in local storage
          const users = getStorageItem<any[]>('mock_users', []);
          const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
          if (user) {
            resolve({
              token: `mock-jwt-token-customer-${user.id}`,
              name: user.name,
              email: user.email,
              role: 'Customer'
            } as unknown as T);
            return;
          }

          reject(new Error('Invalid email or password.'));
          return;
        }

        if (path === '/auth/register' && method === 'POST') {
          const { name, email, password } = body;
          const users = getStorageItem<any[]>('mock_users', []);
          if (users.some(u => u.email.toLowerCase() === email.toLowerCase()) || email === 'admin@booking.com') {
            reject(new Error('Email is already registered.'));
            return;
          }
          const newUser = {
            id: 'u-' + Math.random().toString(36).substr(2, 9),
            name,
            email,
            password
          };
          users.push(newUser);
          setStorageItem('mock_users', users);

          resolve({
            token: `mock-jwt-token-customer-${newUser.id}`,
            name: newUser.name,
            email: newUser.email,
            role: 'Customer'
          } as unknown as T);
          return;
        }

        // --- BUSINESS ---
        if (path === '/business' && method === 'GET') {
          resolve(businesses as unknown as T);
          return;
        }
        if (path === '/business' && method === 'POST') {
          const newBiz: Business = {
            ...body,
            id: 'b-' + Math.random().toString(36).substr(2, 9),
            createdAt: new Date().toISOString()
          };
          businesses.push(newBiz);
          setStorageItem('mock_businesses', businesses);
          resolve(newBiz as unknown as T);
          return;
        }
        if (path.startsWith('/business/') && method === 'PUT') {
          const id = path.split('/')[2];
          const idx = businesses.findIndex(b => b.id === id);
          if (idx !== -1) {
            businesses[idx] = { ...businesses[idx], ...body };
            setStorageItem('mock_businesses', businesses);
            resolve({} as unknown as T);
            return;
          }
          reject(new Error('Business not found.'));
          return;
        }

        // --- OFFERS ---
        if ((path === '/offers' || path.startsWith('/offers?')) && method === 'GET') {
          const isPublic = path.includes('publicView=true');
          let list = [...offers];
          
          if (isPublic) {
            const now = new Date();
            // Status Active=1, Filter Cancelled=4 and Expired (endDate < now)
            list = list.filter(o => o.status === 1 && new Date(o.endDate) >= now);
          }

          const responseList = list.map(o => {
            const biz = businesses.find(b => b.id === o.businessId);
            const oSlots = slots.filter(s => s.offerId === o.id);
            return {
              ...o,
              businessName: biz?.name || 'Unknown Business',
              businessType: biz?.businessType ?? 6,
              slotCount: oSlots.length
            };
          });

          resolve(responseList as unknown as T);
          return;
        }

        if (path.startsWith('/offers/') && !path.endsWith('/slots') && method === 'GET') {
          const id = path.split('/')[2];
          const offer = offers.find(o => o.id === id);
          if (offer) {
            const biz = businesses.find(b => b.id === offer.businessId);
            resolve({
              ...offer,
              businessName: biz?.name || 'Unknown Business',
              businessType: biz?.businessType ?? 6
            } as unknown as T);
            return;
          }
          reject(new Error('Offer not found.'));
          return;
        }

        if (path === '/offers' && method === 'POST') {
          if (body.offerPrice >= body.originalPrice) {
            reject(new Error('Offer price must strictly be less than original price.'));
            return;
          }

          const discount = Math.round(((body.originalPrice - body.offerPrice) / body.originalPrice) * 100 * 100) / 100;
          const newOffer: Offer = {
            ...body,
            id: 'o-' + Math.random().toString(36).substr(2, 9),
            discountPercentage: discount,
            createdAt: new Date().toISOString()
          };

          offers.push(newOffer);
          setStorageItem('mock_offers', offers);

          // Handle nested slots creation if specified
          if (body.slotGenerator) {
            const config = body.slotGenerator;
            let current = new Date(config.startDate);
            const end = new Date(config.endDate);

            while (current <= end) {
              // Use LOCAL date parts to avoid UTC offset shifting the date
              const y = current.getFullYear();
              const m = String(current.getMonth() + 1).padStart(2, '0');
              const d = String(current.getDate()).padStart(2, '0');
              const dateStr = `${y}-${m}-${d}T00:00:00`;

              config.startTimes.forEach((start: string) => {
                const parts = start.split(':');
                const startHour = parseInt(parts[0]);
                const startMin = parseInt(parts[1]);
                
                const endHour = startHour + config.durationHours;
                const endStr = `${endHour.toString().padStart(2, '0')}:${startMin.toString().padStart(2, '0')}`;

                slots.push({
                  id: 's-' + Math.random().toString(36).substr(2, 9),
                  offerId: newOffer.id,
                  slotDate: dateStr,
                  startTime: start,
                  endTime: endStr,
                  capacity: config.capacity,
                  bookedCount: 0,
                  status: 0,
                  createdAt: new Date().toISOString()
                });
              });
              current.setDate(current.getDate() + 1);
            }
            setStorageItem('mock_slots', slots);
          }

          resolve(newOffer as unknown as T);
          return;
        }

        if (path.startsWith('/offers/') && method === 'PUT') {
          const id = path.split('/')[2];
          const idx = offers.findIndex(o => o.id === id);
          if (idx !== -1) {
            if (body.offerPrice >= body.originalPrice) {
              reject(new Error('Offer price must strictly be less than original price.'));
              return;
            }
            const discount = Math.round(((body.originalPrice - body.offerPrice) / body.originalPrice) * 100 * 100) / 100;
            offers[idx] = { ...offers[idx], ...body, discountPercentage: discount };
            setStorageItem('mock_offers', offers);
            resolve({} as unknown as T);
            return;
          }
          reject(new Error('Offer not found.'));
          return;
        }

        if (path.startsWith('/offers/') && method === 'DELETE') {
          const id = path.split('/')[2];
          const idx = offers.findIndex(o => o.id === id);
          if (idx !== -1) {
            offers.splice(idx, 1);
            setStorageItem('mock_offers', offers);
            resolve({} as unknown as T);
            return;
          }
          reject(new Error('Offer not found.'));
          return;
        }

        // --- SLOTS ---
        if (path.includes('/slots') && method === 'GET') {
          if (path.startsWith('/offers/')) {
            // GET /api/offers/{offerId}/slots
            const offerId = path.split('/')[2];
            const filterSlots = slots
              .filter(s => s.offerId === offerId)
              .map(s => {
                const off = offers.find(o => o.id === s.offerId);
                return { ...s, offerTitle: off?.title || 'Unknown Offer' };
              });
            resolve(filterSlots as unknown as T);
            return;
          } else {
            // GET /api/slots
            const responseSlots = slots.map(s => {
              const off = offers.find(o => o.id === s.offerId);
              return { ...s, offerTitle: off?.title || 'Unknown Offer' };
            });
            resolve(responseSlots as unknown as T);
            return;
          }
        }

        if (path === '/slots' && method === 'POST') {
          const newSlot: OfferSlot = {
            ...body,
            id: 's-' + Math.random().toString(36).substr(2, 9),
            bookedCount: 0,
            createdAt: new Date().toISOString()
          };
          slots.push(newSlot);
          setStorageItem('mock_slots', slots);
          resolve(newSlot as unknown as T);
          return;
        }

        if (path.startsWith('/slots/') && method === 'PUT') {
          const id = path.split('/')[2];
          const idx = slots.findIndex(s => s.id === id);
          if (idx !== -1) {
            slots[idx] = { ...slots[idx], ...body };
            setStorageItem('mock_slots', slots);
            resolve({} as unknown as T);
            return;
          }
          reject(new Error('Slot not found.'));
          return;
        }

        if (path.startsWith('/slots/') && method === 'DELETE') {
          const id = path.split('/')[2];
          const idx = slots.findIndex(s => s.id === id);
          if (idx !== -1) {
            slots.splice(idx, 1);
            setStorageItem('mock_slots', slots);
            resolve({} as unknown as T);
            return;
          }
          reject(new Error('Slot not found.'));
          return;
        }

        // --- BOOKINGS ---
        if (path === '/bookings' && method === 'POST') {
          // Booking Logic with Validations
          const offer = offers.find(o => o.id === body.offerId);
          const slot = slots.find(s => s.id === body.slotId);

          if (!offer) {
            reject(new Error('Offer not found.'));
            return;
          }
          if (offer.status !== 1) {
            reject(new Error('This offer is currently not active.'));
            return;
          }
          if (!slot) {
            reject(new Error('Slot not found.'));
            return;
          }
          if (slot.status === 2 || slot.status === 4) { // Closed or Cancelled
            reject(new Error('This slot is closed or cancelled.'));
            return;
          }

          // Expiry validation — only check offer end date, not slot time (slots on same day still valid)
          const now = new Date();
          const offerEndDate = new Date(offer.endDate);
          offerEndDate.setHours(23, 59, 59, 999); // treat as end of day
          if (now > offerEndDate) {
            reject(new Error('The offer has already expired.'));
            return;
          }

          // Slot date check: slot date must be today or in the future
          const slotDatePart = slot.slotDate.split('T')[0];
          const slotDateOnly = new Date(slotDatePart + 'T00:00:00');
          const todayStart = new Date();
          todayStart.setHours(0, 0, 0, 0);
          if (slotDateOnly < todayStart) {
            reject(new Error('This slot date has already passed.'));
            return;
          }

          // Capacity check
          if (slot.bookedCount >= slot.capacity) {
            reject(new Error('The selected slot is fully booked.'));
            return;
          }
          const remaining = slot.capacity - slot.bookedCount;
          if (body.peopleCount > remaining) {
            reject(new Error(`The requested seats (${body.peopleCount}) exceed slot capacity (${remaining}).`));
            return;
          }

          // Fraud limit
          const clientBookings = bookings.filter(b => b.offerId === body.offerId && b.customerEmail.toLowerCase() === body.customerEmail.toLowerCase() && b.status !== 2);
          if (clientBookings.length >= offer.maxBookingPerCustomer) {
            reject(new Error(`Booking failed. You reached the limit of ${offer.maxBookingPerCustomer} bookings for this offer.`));
            return;
          }

          // Generate reference
          const refChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
          let ref = 'REF-';
          for (let i = 0; i < 8; i++) {
            ref += refChars.charAt(Math.floor(Math.random() * refChars.length));
            if (i === 3) ref += '-';
          }

          // Atomically update
          slot.bookedCount += body.peopleCount;
          if (slot.bookedCount === slot.capacity) {
            slot.status = 1; // Full
          }
          setStorageItem('mock_slots', slots);

          const newBooking: Booking = {
            id: 'bkg-' + Math.random().toString(36).substr(2, 9),
            bookingReference: ref,
            offerId: body.offerId,
            slotId: body.slotId,
            customerName: body.customerName,
            customerPhone: body.customerPhone,
            customerEmail: body.customerEmail,
            peopleCount: body.peopleCount,
            specialNote: body.specialNote || '',
            status: 0, // Pending
            createdAt: new Date().toISOString()
          };

          bookings.push(newBooking);
          setStorageItem('mock_bookings', bookings);

          resolve({
            ...newBooking,
            offerTitle: offer.title,
            slotDate: slot.slotDate,
            startTime: slot.startTime,
            endTime: slot.endTime
          } as unknown as T);
          return;
        }

        if (path === '/bookings' && method === 'GET') {
          const resp = bookings.map(b => {
            const off = offers.find(o => o.id === b.offerId);
            const sl = slots.find(s => s.id === b.slotId);
            const biz = businesses.find(bz => bz.id === off?.businessId);
            return {
              ...b,
              offerTitle: off?.title || 'Unknown Offer',
              businessName: biz?.name || 'Unknown Business',
              slotDate: sl?.slotDate,
              startTime: sl?.startTime,
              endTime: sl?.endTime
            };
          });
          resolve(resp as unknown as T);
          return;
        }

        if (path === '/bookings/my-bookings' && method === 'GET') {
          const userSessionStr = localStorage.getItem('auth_user');
          const userSession = userSessionStr ? JSON.parse(userSessionStr) : null;
          const userEmail = userSession?.email || '';

          const myBkgs = bookings
            .filter(b => b.customerEmail.toLowerCase() === userEmail.toLowerCase())
            .map(b => {
              const off = offers.find(o => o.id === b.offerId);
              const sl = slots.find(s => s.id === b.slotId);
              const biz = businesses.find(bz => bz.id === off?.businessId);
              return {
                ...b,
                offerTitle: off?.title || 'Unknown Offer',
                businessName: biz?.name || 'Unknown Business',
                slotDate: sl?.slotDate,
                startTime: sl?.startTime,
                endTime: sl?.endTime
              };
            });
          resolve(myBkgs as unknown as T);
          return;
        }

        if (path.startsWith('/bookings/') && method === 'GET') {
          const id = path.split('/')[2];
          const b = bookings.find(x => x.id === id);
          if (b) {
            const off = offers.find(o => o.id === b.offerId);
            const sl = slots.find(s => s.id === b.slotId);
            resolve({
              ...b,
              offerTitle: off?.title || 'Unknown Offer',
              slotDate: sl?.slotDate,
              startTime: sl?.startTime,
              endTime: sl?.endTime
            } as unknown as T);
            return;
          }
          reject(new Error('Booking not found.'));
          return;
        }

        if (path.startsWith('/bookings/') && path.endsWith('/status') && method === 'PUT') {
          const id = path.split('/')[2];
          const b = bookings.find(x => x.id === id);
          if (b) {
            const oldStatus = b.status;
            const newStatus = body.status;
            
            if (oldStatus !== newStatus) {
              const sl = slots.find(s => s.id === b.slotId);
              if (newStatus === 2 && oldStatus !== 2) { // Changed to Cancelled
                if (sl) {
                  sl.bookedCount = Math.max(0, sl.bookedCount - b.peopleCount);
                  if (sl.status === 1 && sl.bookedCount < sl.capacity) {
                    sl.status = 0; // Available
                  }
                }
              } else if (oldStatus === 2 && newStatus !== 2) { // Restoring from Cancelled
                if (sl) {
                  const rem = sl.capacity - sl.bookedCount;
                  if (b.peopleCount > rem) {
                    reject(new Error('Cannot restore booking. Slot capacity exceeded.'));
                    return;
                  }
                  sl.bookedCount += b.peopleCount;
                  if (sl.bookedCount === sl.capacity) {
                    sl.status = 1; // Full
                  }
                }
              }
              b.status = newStatus;
              setStorageItem('mock_bookings', bookings);
              setStorageItem('mock_slots', slots);
            }
            resolve({} as unknown as T);
            return;
          }
          reject(new Error('Booking not found.'));
          return;
        }

        // --- DASHBOARD SUMMARY ---
        if (path === '/dashboard/summary' && method === 'GET') {
          const totalOffers = offers.length;
          const activeOffers = offers.filter(o => o.status === 1).length;
          const totalBookings = bookings.length;
          
          const today = new Date().toDateString();
          const todayBookings = bookings.filter(b => new Date(b.createdAt).toDateString() === today).length;

          const totalCapacity = slots.reduce((acc, s) => acc + s.capacity, 0);
          const bookedSeats = slots.reduce((acc, s) => acc + s.bookedCount, 0);
          const availableSeats = totalCapacity - bookedSeats;
          const conversionRate = totalCapacity > 0 ? Math.round((bookedSeats / totalCapacity) * 100 * 100) / 100 : 0;

          const recent = bookings
            .sort((x, y) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime())
            .slice(0, 5)
            .map(b => {
              const off = offers.find(o => o.id === b.offerId);
              const sl = slots.find(s => s.id === b.slotId);
              const biz = businesses.find(bz => bz.id === off?.businessId);
              return {
                ...b,
                offerTitle: off?.title || 'Unknown Offer',
                businessName: biz?.name || 'Unknown Business',
                slotDate: sl?.slotDate,
                startTime: sl?.startTime,
                endTime: sl?.endTime
              };
            });

          // Recent 5 offers sorted by creation date
          const recentOffers = [...offers]
            .sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime())
            .slice(0, 5)
            .map(o => {
              const biz = businesses.find(b => b.id === o.businessId);
              const oSlots = slots.filter(s => s.offerId === o.id);
              return {
                ...o,
                businessName: biz?.name || 'Unknown Business',
                businessType: biz?.businessType ?? 6,
                slotCount: oSlots.length
              };
            });

          resolve({
            totalOffers,
            activeOffers,
            totalBookings,
            todayBookings,
            totalCapacity,
            bookedSeats,
            availableSeats,
            conversionRate,
            recentBookings: recent,
            recentOffers
          } as unknown as T);
          return;
        }

        reject(new Error(`Endpoint mock handler not found for path: ${path}`));
      } catch (err) {
        reject(err);
      }
    }, 400);
  });
}

// API Service exports matching endpoints
export const api = {
  auth: {
    login: (requestData: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(requestData) }),
    register: (requestData: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(requestData) }),
  },
  business: {
    getAll: () => request<Business[]>('/business'),
    getById: (id: string) => request<Business>(`/business/${id}`),
    create: (data: any) => request<Business>('/business', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<void>(`/business/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  offers: {
    getAll: (publicView = false) => request<Offer[]>(`/offers?publicView=${publicView}`),
    getById: (id: string) => request<Offer>(`/offers/${id}`),
    create: (data: any) => request<Offer>('/offers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<void>(`/offers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<void>(`/offers/${id}`, { method: 'DELETE' }),
  },
  slots: {
    getAll: () => request<OfferSlot[]>('/slots'),
    getByOfferId: (offerId: string) => request<OfferSlot[]>(`/offers/${offerId}/slots`),
    getById: (id: string) => request<OfferSlot>(`/slots/${id}`),
    create: (data: any) => request<OfferSlot>('/slots', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<void>(`/slots/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<void>(`/slots/${id}`, { method: 'DELETE' }),
  },
  bookings: {
    create: (data: any) => request<Booking>('/bookings', { method: 'POST', body: JSON.stringify(data) }),
    getAll: () => request<Booking[]>('/bookings'),
    getMyBookings: () => request<Booking[]>('/bookings/my-bookings'),
    getById: (id: string) => request<Booking>(`/bookings/${id}`),
    updateStatus: (id: string, status: number) => request<void>(`/bookings/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  },
  dashboard: {
    getSummary: () => request<DashboardSummary>('/dashboard/summary'),
  }
};
