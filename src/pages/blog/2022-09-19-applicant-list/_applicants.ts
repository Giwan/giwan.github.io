export type ApplicantStatus = 'approved' | 'rejected' | 'waiting';

export type Applicant = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  experience: number;
  position: string;
  dateOfApplication: string;
  statusOfApplication: ApplicantStatus;
};

export type Filters = {
  name: string;
  position: string;
  status: string;
};

export const emptyFilters: Filters = { name: '', position: '', status: '' };

// A small, fixed fixture set. Several rows intentionally share a position,
// experience, or application date so sort stability is observable.
export const applicants: Applicant[] = [
  { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com', age: 31, experience: 5, position: 'Engineer', dateOfApplication: '2022-09-01', statusOfApplication: 'approved' },
  { id: 2, firstName: 'Grace', lastName: 'Hopper', email: 'grace@example.com', age: 42, experience: 12, position: 'Engineer', dateOfApplication: '2022-08-28', statusOfApplication: 'waiting' },
  { id: 3, firstName: 'Linus', lastName: 'Torvalds', email: 'linus@example.com', age: 33, experience: 8, position: 'Engineer', dateOfApplication: '2022-09-05', statusOfApplication: 'rejected' },
  { id: 4, firstName: 'Margaret', lastName: 'Hamilton', email: 'margaret@example.com', age: 38, experience: 12, position: 'Engineer', dateOfApplication: '2022-08-30', statusOfApplication: 'approved' },
  { id: 5, firstName: 'Alan', lastName: 'Turing', email: 'alan@example.com', age: 29, experience: 4, position: 'Designer', dateOfApplication: '2022-09-03', statusOfApplication: 'waiting' },
  { id: 6, firstName: 'Katherine', lastName: 'Johnson', email: 'katherine@example.com', age: 45, experience: 15, position: 'Analyst', dateOfApplication: '2022-08-25', statusOfApplication: 'approved' },
  { id: 7, firstName: 'Barbara', lastName: 'Liskov', email: 'barbara@example.com', age: 36, experience: 8, position: 'Designer', dateOfApplication: '2022-09-05', statusOfApplication: 'waiting' },
  { id: 8, firstName: 'Donald', lastName: 'Knuth', email: 'donald@example.com', age: 40, experience: 15, position: 'Analyst', dateOfApplication: '2022-08-27', statusOfApplication: 'rejected' },
  { id: 9, firstName: 'Radia', lastName: 'Perlman', email: 'radia@example.com', age: 34, experience: 6, position: 'Designer', dateOfApplication: '2022-09-04', statusOfApplication: 'approved' },
];

const contains = (value: string, query: string): boolean =>
  value.toLowerCase().includes(query);

// Derivation is pure: the same input always produces the same subset.
export const filterApplicants = (
  list: Applicant[],
  filters: Partial<Filters> = {},
): Applicant[] => {
  const name = (filters.name ?? '').trim().toLowerCase();
  const position = (filters.position ?? '').trim().toLowerCase();
  const status = (filters.status ?? '').trim().toLowerCase();

  return list.filter((applicant) => {
    const matchesName = !name
      || contains(applicant.firstName, name)
      || contains(applicant.lastName, name);
    const matchesPosition = !position || contains(applicant.position, position);
    const matchesStatus = !status || status === 'all' || applicant.statusOfApplication === status;
    return matchesName && matchesPosition && matchesStatus;
  });
};

export type SortKey = 'experience' | 'position' | 'dateOfApplication';
export type SortDirection = 'asc' | 'desc';

const sortValue = (applicant: Applicant, key: SortKey): number | string => {
  switch (key) {
    case 'experience':
      return applicant.experience;
    case 'position':
      return applicant.position.toLowerCase();
    case 'dateOfApplication':
      return Date.parse(applicant.dateOfApplication);
  }
};

const compareValues = (a: number | string, b: number | string): number => {
  if (typeof a === 'number' && typeof b === 'number') {
    return a === b ? 0 : a < b ? -1 : 1;
  }
  const left = String(a);
  const right = String(b);
  return left === right ? 0 : left < right ? -1 : 1;
};

// Decorate with the original index so equal keys keep their input order in
// both directions. The input array is never mutated.
export const sortApplicants = (
  list: Applicant[],
  key: SortKey | undefined,
  direction: SortDirection = 'asc',
): Applicant[] => {
  if (!key) return [...list];

  const sign = direction === 'desc' ? -1 : 1;
  return list
    .map((applicant, index) => ({ applicant, index, value: sortValue(applicant, key) }))
    .sort((left, right) => {
      const compared = compareValues(left.value, right.value);
      return compared === 0 ? left.index - right.index : compared * sign;
    })
    .map(({ applicant }) => applicant);
};

export type Summary = {
  total: number;
  approved: number;
  rejected: number;
  waiting: number;
};

export const summarize = (list: Applicant[]): Summary => {
  const summary: Summary = { total: list.length, approved: 0, rejected: 0, waiting: 0 };
  for (const applicant of list) summary[applicant.statusOfApplication] += 1;
  return summary;
};

export const SERVER_ERROR_MESSAGE = 'Could not load applicants. Please try again.';

export type Scheduler<Handle = ReturnType<typeof setTimeout>> = {
  schedule: (fn: () => void, ms: number) => Handle;
  cancel: (handle: Handle) => void;
};

const defaultScheduler: Scheduler = {
  schedule: (fn, ms) => setTimeout(fn, ms),
  cancel: (handle) => clearTimeout(handle),
};

export type ApplicantApiOptions<Handle = ReturnType<typeof setTimeout>> = {
  data?: Applicant[];
  delay?: number;
  scheduler?: Scheduler<Handle>;
  onFailConsumed?: () => void;
};

// Every side effect lives here. The delay, the data, and the scheduler are
// injected, so tests drive the "server" with fakes instead of real timers.
export const createApplicantApi = <Handle = ReturnType<typeof setTimeout>,>(
  options: ApplicantApiOptions<Handle> = {},
) => {
  const { data = applicants, delay = 0, onFailConsumed = () => {} } = options;
  const scheduler = options.scheduler ?? (defaultScheduler as unknown as Scheduler<Handle>);
  const timers = new Set<Handle>();
  let failNext = false;

  return {
    fetchApplicants: () => new Promise<Applicant[]>((resolve, reject) => {
      const handle = scheduler.schedule(() => {
        timers.delete(handle);

        if (failNext) {
          failNext = false;
          onFailConsumed();
          reject(new Error(SERVER_ERROR_MESSAGE));
          return;
        }

        resolve(data.map((applicant) => ({ ...applicant })));
      }, delay);
      timers.add(handle);
    }),
    setFailNext: (value: boolean) => { failNext = value; },
    cancelAll: () => {
      timers.forEach(scheduler.cancel);
      timers.clear();
    },
  };
};

export type ApplicantApi = ReturnType<typeof createApplicantApi>;
