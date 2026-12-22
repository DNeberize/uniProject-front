type NamedUser = { firstName?: string; lastName?: string; email: string }

export const userName = ({ firstName, lastName, email }: NamedUser) => [firstName, lastName].filter(Boolean).join(' ') || email
