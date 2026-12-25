/** A local illustration of SELECT visibility, never an authorization check. */
export const users = ['Alice', 'Sam'] as const;
export const tasks = [
  { title: 'Design homepage', owner: 'Alice' },
  { title: 'Review schema', owner: 'Sam' },
  { title: 'Publish docs', owner: 'Alice' },
  { title: 'Test sign-in', owner: 'Sam' },
] as const;

export function visibleTasks(user: string, ownerOnly: boolean) {
  return tasks.filter((task) => !ownerOnly || task.owner === user);
}
