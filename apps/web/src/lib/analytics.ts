/** Без аналітики сайт не ставить необов'язкових cookie, тому банер і вибір згоди не потрібні. */
export const hasAnalytics = Boolean(process.env.NEXT_PUBLIC_GA_ID);
