import { z } from 'zod';

const phoneRegex = /^[0-9+\-().\s]{7,25}$/;

export const quoteSubmissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  businessName: z.string().trim().min(2, 'Please enter your business name.').max(160),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Please enter a valid phone number.')
    .max(30),
  equipmentInterested: z.string().trim().max(500).optional().default(''),
  modelOrItem: z.string().trim().max(200).optional().default(''),
  quantity: z.coerce.number().int().min(1).max(999).optional().default(1),
  requestWarrantyInfo: z.boolean().optional().default(false),
  requestFinancingInfo: z.boolean().optional().default(false),
  items: z
    .array(
      z.object({
        id: z.string().max(120),
        title: z.string().max(240),
        manufacturer: z.string().max(120),
        model: z.string().nullable().optional(),
        itemNumber: z.string().nullable().optional(),
        quantity: z.number().int().min(1).max(999),
      })
    )
    .max(50)
    .optional()
    .default([]),
  message: z.string().trim().max(3000).optional().default(''),
  sourcePage: z.string().trim().max(300).optional().default('/request-a-quote'),
  // Honeypot spam trap (must be empty)
  website: z.string().max(200).optional().default(''),
});

export const financingSubmissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  businessName: z.string().trim().min(2, 'Please enter your business name.').max(160),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Please enter a valid phone number.')
    .max(30),
  equipmentInterested: z
    .string()
    .trim()
    .min(2, 'Please specify the equipment you are interested in.')
    .max(500),
  modelOrItem: z.string().trim().max(200).optional().default(''),
  estimatedBudget: z.string().trim().max(120).optional().default(''),
  preferredTermYears: z.string().trim().max(40).optional().default('Up to 5 years'),
  message: z.string().trim().max(3000).optional().default(''),
  sourcePage: z.string().trim().max(300).optional().default('/financing'),
  website: z.string().max(200).optional().default(''),
});

export const contactSubmissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  businessName: z.string().trim().max(160).optional().default(''),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || phoneRegex.test(v), 'Please enter a valid phone number.')
    .optional()
    .default(''),
  topic: z.string().trim().max(120).optional().default('General Inquiry'),
  message: z.string().trim().min(5, 'Please enter your message (at least 5 characters).').max(3000),
  sourcePage: z.string().trim().max(300).optional().default('/contact'),
  website: z.string().max(200).optional().default(''),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  website: z.string().max(200).optional().default(''),
});
