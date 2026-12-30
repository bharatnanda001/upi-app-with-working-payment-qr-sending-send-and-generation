import { z } from 'zod';
import { isValidUpiId } from './upi';

export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const paymentFormSchema = z.object({
  profileName: z.string().trim().max(80, 'Profile name is too long').optional(),
  payeeName: z
    .string()
    .trim()
    .min(2, 'Enter a business or payee name (at least 2 characters)')
    .max(80, 'Name must be under 80 characters'),
  upiId: z
    .string()
    .trim()
    .min(1, 'UPI ID is required')
    .refine(isValidUpiId, 'Enter a valid UPI ID (e.g., merchant@oksbi)'),
  amount: z.string().optional(),
  allowCustomerAmount: z.boolean(),
  note: z.string().trim().max(80, 'Payment note must be under 80 characters').optional(),
  orderRef: z.string().trim().max(40, 'Order reference must be under 40 characters').optional(),
});

export type PaymentFormValues = z.infer<typeof paymentFormSchema>;

export const businessProfileSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name must be at least 2 characters').max(80),
  upiId: z
    .string()
    .trim()
    .min(1, 'UPI ID is required')
    .refine(isValidUpiId, 'Enter a valid UPI ID (e.g., merchant@oksbi)'),
  description: z.string().trim().max(200, 'Description must be under 200 characters').optional(),
  defaultNote: z.string().trim().max(80, 'Default note must be under 80 characters').optional(),
});

export function validateAmount(amount: string, allowCustomerAmount: boolean): string | null {
  if (allowCustomerAmount) return null;
  if (!amount || amount.trim() === '') return null;
  const num = Number(amount);
  if (Number.isNaN(num)) return 'Enter a valid numeric amount';
  if (num <= 0) return 'Amount must be greater than ₹0';
  if (num > 1000000) return 'UPI standard limit is typically ₹1,00,000 per transaction';
  return null;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Unsupported file type. Please upload a PNG, JPG, JPEG, or WEBP image.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'File is too large. Please upload an image under 5 MB.';
  }
  return null;
}
