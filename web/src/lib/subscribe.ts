/** The subscribe worker's URL; unset keeps the email box out of the live build. */
export const SUBSCRIBE_URL: string | undefined = import.meta.env.PUBLIC_SUBSCRIBE_URL || undefined;

/** In local development the box always shows, and a sign-up only shows its success message without sending anything. */
export const SUBSCRIBE_PREVIEW = !SUBSCRIBE_URL && import.meta.env.DEV;
