import { z } from 'zod';

export const BUSINESS_NAME = 'Van Etten Plumbing & Heating, LLC';
export const PHONE_DISPLAY = '203-734-4259';
export const TEL_HREF = 'tel:+12037344259';
export const EMAIL_ADDRESS = 'veplumbing@gmail.com';
export const MAILTO_HREF = 'mailto:veplumbing@gmail.com';
export const SERVICE_REGION = 'Seymour & the Naugatuck Valley, CT';
export const DIRECTIONS_URL =
  'https://www.google.com/maps/search/?api=1&query=Van+Etten+Plumbing+%26+Heating+Seymour+CT';
export const MAP_EMBED_URL =
  'https://www.google.com/maps?q=Seymour,+CT+06483&z=11&output=embed';
// Replace these two URLs with the business owner's Appointment Schedule link when handing off.
export const BOOKING_SHARE_URL = 'https://calendar.app.google/544Ndwpy8S6xSJQu5';
export const BOOKING_EMBED_URL =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ0Bhwh0Ekl6zNoNQxsMx_iQ12dbjmqWZkbqnq2WbLy8bkE40HGHQSRyoSaD7hPVPPmoHXz5Uz9N?gv=true';

export const PAGE_IDS = ['home', 'services', 'area', 'reviews', 'request'] as const;
export type PageId = (typeof PAGE_IDS)[number];

export const TOWNS = [
  'Seymour',
  'Ansonia',
  'Derby',
  'Shelton',
  'Oxford',
  'Beacon Falls',
  'Naugatuck',
  'Woodbridge',
  'Bethany',
  'Waterbury',
] as const;

export const SERVICES = [
  'Water Heaters',
  'Plumbing Service',
  'Renovation Plumbing',
  'New Construction Plumbing',
  'Heating Service',
  '24-Hour Emergency Service',
] as const;

export const URGENCY = [
  'Emergency — Right now',
  'Soon — Next day or two',
  'Flexible — Quote or project',
] as const;

export const serviceRequestSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.'),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val.replace(/\D/g, '').length >= 7,
      'Please enter a valid phone number so we can call you back.',
    ),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address or leave this blank.')
    .or(z.literal('')),
  town: z.string().trim().min(1, 'Please select your town.'),
  service: z.string().trim().min(1, 'Please choose what you need help with.'),
  urgency: z.string().trim().min(1, 'Please select a timeframe.').max(100),
  message: z.string().trim().max(2000, 'Please keep details under 2,000 characters.'),
});

export type ServiceRequest = z.infer<typeof serviceRequestSchema>;

export interface ServiceRequestResponse {
  ok: boolean;
  referenceCode?: string;
  receivedAt?: string;
  error?: string;
  fieldErrors?: Partial<Record<keyof ServiceRequest, string>>;
}

export interface ChatMessageDTO {
  role: 'user' | 'assistant';
  text: string;
}

export interface ChatNavigationAction {
  page: PageId;
  service?: string;
  town?: string;
}

export interface ChatResponsePayload {
  ok: boolean;
  reply?: string;
  navigation?: ChatNavigationAction;
  showBookingLink?: boolean;
  error?: string;
}
