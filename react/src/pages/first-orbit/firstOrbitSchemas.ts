import { z } from 'zod'

export const preferencesSchema = z.object({
  timeZoneId: z
    .string()
    .trim()
    .min(1, 'Orbit::FirstOrbit:Validation:TimeZoneRequired')
    .max(128, 'Orbit::FirstOrbit:Validation:TimeZoneTooLong')
    .refine((value) => {
      try {
        new Intl.DateTimeFormat('en', { timeZone: value }).format()
        return true
      } catch {
        return false
      }
    }, 'Orbit::FirstOrbit:Validation:TimeZoneInvalid'),
  firstDayOfWeek: z.number().int().min(0).max(6),
})

export type PreferencesFormValues = z.infer<typeof preferencesSchema>

export const focusSchema = z.object({
  lifeAreaName: z
    .string()
    .trim()
    .min(1, 'Orbit::FirstOrbit:Validation:LifeAreaRequired')
    .max(80, 'Orbit::FirstOrbit:Validation:LifeAreaTooLong'),
  outcome: z
    .string()
    .trim()
    .min(1, 'Orbit::FirstOrbit:Validation:OutcomeRequired')
    .max(240, 'Orbit::FirstOrbit:Validation:OutcomeTooLong'),
})

export type FocusFormValues = z.infer<typeof focusSchema>

export const actionSchema = z
  .object({
    habitName: z
      .string()
      .trim()
      .min(1, 'Orbit::FirstOrbit:Validation:HabitRequired')
      .max(120, 'Orbit::FirstOrbit:Validation:ActionTooLong'),
    defaultActionTitle: z
      .string()
      .trim()
      .min(1, 'Orbit::FirstOrbit:Validation:ActionRequired')
      .max(120, 'Orbit::FirstOrbit:Validation:ActionTooLong'),
    defaultTargetMinutes: z
      .number()
      .int()
      .min(1, 'Orbit::FirstOrbit:Validation:MinutesRange')
      .max(1440, 'Orbit::FirstOrbit:Validation:MinutesRange'),
    hasFlexibleVersion: z.boolean(),
    minimumActionTitle: z.string().trim().max(120).nullable(),
    minimumTargetMinutes: z.number().int().min(1).max(1440).nullable(),
  })
  .superRefine((values, context) => {
    if (!values.hasFlexibleVersion) return

    if (!values.minimumActionTitle) {
      context.addIssue({
        code: 'custom',
        path: ['minimumActionTitle'],
        message: 'Orbit::FirstOrbit:Validation:SmallerActionRequired',
      })
    }
    if (!values.minimumTargetMinutes) {
      context.addIssue({
        code: 'custom',
        path: ['minimumTargetMinutes'],
        message: 'Orbit::FirstOrbit:Validation:SmallerMinutesRequired',
      })
    } else if (values.minimumTargetMinutes > values.defaultTargetMinutes) {
      context.addIssue({
        code: 'custom',
        path: ['minimumTargetMinutes'],
        message: 'Orbit::FirstOrbit:Validation:SmallerMinutesOrder',
      })
    }
  })

export type ActionFormValues = z.infer<typeof actionSchema>

export const scheduleSchema = z.object({
  weekdayMask: z.number().int().min(1).max(127),
  preferredTime: z.string(),
  wantsReminder: z.boolean(),
})

export type ScheduleFormValues = z.infer<typeof scheduleSchema>
