export const isUnsignedIntegerString = (value: string): boolean => /^\d+$/.test(value);

export const formatZodErrors = (issues: { path: PropertyKey[]; message: string }[]): string => {
  return issues
    .map((issue) => {
      return `${issue.path.join('.')}: ${issue.message}`;
    })
    .join('; ');
};
