// Centralized error messages — keep all user-facing error text here, never inline.

import { APPOINTMENT_DURATION_MINUTES } from './schedule.constants';

export enum Entity {
  Appointment = 'Appointment',
  Lead = 'Lead',
  ScheduleBlock = 'Schedule block',
  ExtraSlot = 'Extra slot',
  Client = 'Client',
}

export const notFoundMessage = (entity: Entity, id: string): string => `${entity} ${id} not found`;

export const ERRORS = {
  // formats
  INVALID_DATE_FORMAT: 'תאריך לא תקין — נדרש פורמט YYYY-MM-DD',
  INVALID_TIME_FORMAT: 'שעה לא תקינה — נדרש פורמט HH:MM',
  INVALID_WEEKDAY: 'יום בשבוע לא תקין',
  SETTINGS_EMPTY_PATCH: 'יש לציין לפחות שדה אחד לעדכון',
  invalidBookingAheadDays: (min: number, max: number) =>
    `מספר הימים לפתיחת יומן ההזמנות חייב להיות בין ${min} ל-${max}`,
  invalidReminderHour: (min: number, max: number) =>
    `שעת התזכורת חייבת להיות בין ${min} ל-${max}`,
  INVALID_PHONE: 'מספר טלפון לא תקין — אנא הזינו מספר ישראלי תקין (05X-XXXXXXX)',
  INVALID_EMAIL: 'כתובת אימייל לא תקינה',
  INVALID_STATUS: 'סטטוס לא תקין',
  OTP_DIGITS_ONLY: 'קוד האימות חייב להכיל ספרות בלבד',

  // required fields
  REQUIRED_DATE: 'תאריך הוא שדה חובה',
  REQUIRED_TIME: 'שעה היא שדה חובה',
  REQUIRED_START_DATE: 'תאריך התחלה הוא שדה חובה',
  REQUIRED_NAME: 'שם הוא שדה חובה',
  REQUIRED_PHONE: 'טלפון הוא שדה חובה',
  REQUIRED_PASSWORD: 'סיסמה היא שדה חובה',
  REQUIRED_OTP: 'קוד אימות הוא שדה חובה',
  REQUIRED_CONCERN: 'תיאור הבעיה הוא שדה חובה',

  // lengths
  nameMinLength: (min: number) => `שם חייב להכיל לפחות ${min} תווים`,
  nameMaxLength: (max: number) => `שם לא יכול לעלות על ${max} תווים`,
  concernMinLength: (min: number) => `אנא תארו את הבעיה ב-${min} תווים לפחות`,
  concernMaxLength: (max: number) => `תיאור הבעיה לא יכול לעלות על ${max} תווים`,
  otpLength: (len: number) => `קוד האימות חייב להכיל ${len} ספרות`,

  // ranges
  INVALID_DATE_RANGE: 'טווח תאריכים לא תקין',
  END_DATE_BEFORE_START: 'תאריך סיום חייב להיות אחרי תאריך התחלה',
  END_TIME_BEFORE_START: 'שעת סיום חייבת להיות אחרי שעת התחלה',
  TIMES_REQUIRE_BOTH: 'יש לציין גם שעת התחלה וגם שעת סיום',
  dateRangeTooLarge: (maxDays: number) => `טווח התאריכים מוגבל ל-${maxDays} ימים`,

  // domain
  SLOT_BLOCKED: 'המועד שנבחר אינו זמין — הקליניקה סגורה בשעות אלו',
  SLOT_NOT_AVAILABLE: 'המועד שנבחר אינו זמין יותר. אנא בחרו מועד אחר.',
  DATE_IN_PAST: 'לא ניתן לקבוע תור לתאריך שעבר',
  TIME_IN_PAST: 'לא ניתן לקבוע תור לשעה שכבר עברה',
  CLOSED_WEEKDAY: 'הקליניקה סגורה ביום זה',
  EXTRA_SLOT_EXISTS: 'השעה כבר פתוחה או תפוסה בתאריך זה',
  EXTRA_SLOT_OVERLAPS: `לא ניתן לפתוח שעה נוספת קרובה מדי לשעה קיימת (נדרש הפרש של ${APPOINTMENT_DURATION_MINUTES} דקות לפחות)`,
  SCHEDULE_TIMES_TOO_CLOSE: `שעות ביום חייבות להיות מרוחקות לפחות ${APPOINTMENT_DURATION_MINUTES} דקות זו מזו`,
  CLIENT_ALREADY_EXISTS: 'לקוח עם מספר טלפון זה כבר קיים',
  CLIENT_ARCHIVE_NOT_FOUND: 'המטופל לא נמצא ברשימה.',
  CLIENT_ARCHIVE_INVALID_REVISION: 'אישור הביטול לא תקין. יש לפתוח מחדש את רשימת התורים.',
  CLIENT_ARCHIVE_PREVIEW_CHANGED: 'רשימת התורים השתנתה. יש לבדוק אותה ולאשר מחדש.',
  CLIENT_ARCHIVE_CALENDAR_RETRY: 'יש להשלים את הסרת התור מיומן הקליניקה.',
  CANNOT_RESCHEDULE_STATUS: 'לא ניתן לשנות מועד עבור תור במצב זה',
  CANNOT_REJECT_STATUS: 'ניתן לדחות רק בקשת תור שממתינה לאישור',
  CANNOT_CHANGE_TERMINAL_STATUS: 'התור כבר נסגר ולא ניתן לשנות את הסטטוס שלו',
  INVALID_STATUS_TRANSITION: 'מעבר סטטוס לא חוקי עבור התור',
  REMINDER_SEND_FAILED: 'שליחת התזכורת נכשלה. נסו שוב.',
  rescheduleTooLate: (hours: number) =>
    `לא ניתן לשנות מועד פחות מ-${hours} שעות לפני התור. ניתן לבטל את התור.`,

  // rate limiting
  OTP_COOLDOWN: 'כבר נשלח קוד למספר זה. המתינו רגע לפני בקשת קוד חדש.',
  OTP_DAILY_LIMIT: 'נשלחו יותר מדי קודים למספר זה. נסו שוב מאוחר יותר או צרו קשר טלפוני.',

  // auth
  WRONG_PASSWORD: 'סיסמה שגויה',
  INVALID_OR_EXPIRED_OTP: 'Invalid or expired OTP',
  ADMIN_ACCESS_REQUIRED: 'Admin access required',
} as const;
