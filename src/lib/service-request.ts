import { z } from 'zod';

export const BUSINESS_NAME = 'Van Etten Plumbing & Heating';
export const PHONE_DISPLAY = '(203) 734-4259';
export const TEL_HREF = 'tel:+12037344259';
export const ADDRESS_LINE = '15 Colony St, Ansonia, CT 06401';
export const DIRECTIONS_URL =
  'https://www.google.com/maps/search/?api=1&query=Van+Etten+Plumbing+%26+Heating+15+Colony+St+Ansonia+CT';
export const MAP_EMBED_URL =
  'https://www.google.com/maps?q=15+Colony+St,+Ansonia,+CT+06401&z=11&output=embed';

export const TOWNS = [
  'Ansonia',
  'Derby',
  'Shelton',
  'Seymour',
  'Oxford',
  'Beacon Falls',
  'Naugatuck',
  'Woodbridge',
  'Orange',
  'Bethany',
] as const;

export const SERVICES = [
  'Water heater repair & replacement',
  'Pipe repair & replacement',
  'Shutoff valves & fixtures',
  'Heating service',
  'Emergency plumbing or no heat',
  'Upfront quote / estimate',
] as const;

export const URGENCY = [
  'Emergency — Right now',
  'Soon — Next day or two',
  'Flexible — Quote or checkup',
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
