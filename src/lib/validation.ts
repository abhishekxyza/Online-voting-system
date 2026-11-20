import { z } from 'zod';

export const voterCategorySchema = z.enum(['domestic_resident', 'service_voter', 'nri', 'domestic_migrant']);

export const identitySchema = z
  .object({
    category: voterCategorySchema,
    fullName: z.string().trim().min(2, 'Enter your full name.'),
    epicNumber: z.string().trim().min(6, 'Enter a valid EPIC/Voter ID number.'),
    constituencyCode: z.string().trim().min(3, 'Select your registered constituency.'),
    aadhaarOrDigiLocker: z.string().trim().optional(),
    passportNumber: z.string().trim().optional(),
    visaOrOci: z.string().trim().optional(),
    form6a: z.string().trim().optional(),
    serviceId: z.string().trim().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.category === 'domestic_resident' || value.category === 'domestic_migrant') {
      if (!value.aadhaarOrDigiLocker || value.aadhaarOrDigiLocker.trim().length < 4) {
        ctx.addIssue({ code: 'custom', path: ['aadhaarOrDigiLocker'], message: 'Provide Aadhaar or DigiLocker reference (demo).' });
      }
    }
    if (value.category === 'nri') {
      if (!value.passportNumber || value.passportNumber.trim().length < 6) {
        ctx.addIssue({ code: 'custom', path: ['passportNumber'], message: 'Enter passport number.' });
      }
      if (!value.visaOrOci || value.visaOrOci.trim().length < 3) {
        ctx.addIssue({ code: 'custom', path: ['visaOrOci'], message: 'Enter visa or OCI details.' });
      }
      if (!value.form6a || value.form6a.trim().length < 3) {
        ctx.addIssue({ code: 'custom', path: ['form6a'], message: 'Enter Form 6A registration reference.' });
      }
    }
    if (value.category === 'service_voter') {
      if (!value.serviceId || value.serviceId.trim().length < 3) {
        ctx.addIssue({ code: 'custom', path: ['serviceId'], message: 'Enter service ID/reference.' });
      }
    }
  });

export const verificationSchema = z.object({
  otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit demo OTP.'),
  livenessConfirmed: z.literal(true, { message: 'Complete the liveness challenge to continue.' }),
  deviceIntegrityConfirmed: z.literal(true, { message: 'Confirm device integrity check to continue.' }),
});

export const electionSchema = z
  .object({
    title: z.string().trim().min(3, 'Election title must be at least 3 characters.'),
    level: z.string().trim().min(2, 'Select an election level.'),
    constituencyLabel: z.string().trim().min(3, 'Enter constituency details.'),
    startsAt: z.string().datetime({ offset: true }),
    endsAt: z.string().datetime({ offset: true }),
    candidates: z
      .array(z.object({ name: z.string().trim().min(2), party: z.string().trim().min(2), manifesto: z.string().trim().min(8) }))
      .min(2, 'Add at least two candidates. NOTA is added automatically.'),
  })
  .refine((value) => new Date(value.endsAt) > new Date(value.startsAt), {
    message: 'The end time must be after the start time.',
    path: ['endsAt'],
  });

export type IdentityInput = z.infer<typeof identitySchema>;
export type VerificationInput = z.infer<typeof verificationSchema>;
export type VoterCategory = z.infer<typeof voterCategorySchema>;
