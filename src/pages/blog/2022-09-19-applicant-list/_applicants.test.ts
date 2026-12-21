import {
  applicants,
  createApplicantApi,
  filterApplicants,
  SERVER_ERROR_MESSAGE,
  sortApplicants,
  summarize,
  type Applicant,
  type Filters,
  type Scheduler,
  type SortDirection,
  type SortKey,
} from './_applicants';

const ids = (list: Applicant[]): number[] => list.map((applicant) => applicant.id);

type FilterCase = [string, Partial<Filters>, number[]];

const filterCases: FilterCase[] = [
  ['no filters returns everyone', {}, [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['first name is a case-insensitive match', { name: 'ada' }, [1]],
  ['last name is a case-insensitive match', { name: 'LOVE' }, [1]],
  ['name matches either field', { name: 'hopper' }, [2]],
  ['position is a partial match', { position: 'engineer' }, [1, 2, 3, 4]],
  ['status is an exact match', { status: 'waiting' }, [2, 5, 7]],
  ['the all keyword skips the status filter', { status: 'all' }, [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['filters are combined', { position: 'designer', status: 'approved' }, [9]],
  ['unmatched values produce an empty list', { name: 'nobody' }, []],
];

describe('filterApplicants', () => {
  test.each(filterCases)('%s', (_name, filters, expected) => {
    expect(ids(filterApplicants(applicants, filters))).toEqual(expected);
  });

  it('does not mutate its input', () => {
    const before = ids(applicants);
    filterApplicants(applicants, { name: 'ada' });
    expect(ids(applicants)).toEqual(before);
  });
});

type SortCase = [string, SortKey | undefined, SortDirection | undefined, number[]];

const sortCases: SortCase[] = [
  ['no key keeps the original order', undefined, undefined, [1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['experience ascending', 'experience', 'asc', [5, 1, 9, 3, 7, 2, 4, 6, 8]],
  ['experience descending', 'experience', 'desc', [6, 8, 2, 4, 3, 7, 9, 1, 5]],
  ['position ascending', 'position', 'asc', [6, 8, 5, 7, 9, 1, 2, 3, 4]],
  ['position descending', 'position', 'desc', [1, 2, 3, 4, 5, 7, 9, 6, 8]],
  ['application date ascending', 'dateOfApplication', 'asc', [6, 8, 2, 4, 1, 5, 9, 3, 7]],
  ['application date descending', 'dateOfApplication', 'desc', [3, 7, 9, 5, 1, 4, 2, 8, 6]],
];

describe('sortApplicants', () => {
  test.each(sortCases)('%s', (_name, key, direction, expected) => {
    expect(ids(sortApplicants(applicants, key, direction))).toEqual(expected);
  });

  it('keeps equal keys in their original order in both directions', () => {
    const engineers = (direction: SortDirection): number[] =>
      ids(sortApplicants(applicants, 'position', direction))
        .filter((id) => applicants.find((applicant) => applicant.id === id)?.position === 'Engineer');

    expect(engineers('asc')).toEqual([1, 2, 3, 4]);
    expect(engineers('desc')).toEqual([1, 2, 3, 4]);
  });

  it('returns a new array and leaves the source untouched', () => {
    const sorted = sortApplicants(applicants, 'experience', 'desc');
    expect(ids(sorted)).not.toEqual(ids(applicants));
    expect(ids(applicants)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
});

describe('empty results', () => {
  it('sorts and summarises an empty subset to empty values', () => {
    const empty = filterApplicants(applicants, { name: 'nobody' });
    expect(empty).toEqual([]);
    expect(sortApplicants(empty, 'experience', 'asc')).toEqual([]);
    expect(summarize(empty)).toEqual({ total: 0, approved: 0, rejected: 0, waiting: 0 });
  });
});

describe('summarize', () => {
  it('counts each status once', () => {
    expect(summarize(applicants)).toEqual({ total: 9, approved: 4, rejected: 2, waiting: 3 });
  });

  it('summarises the filtered subset', () => {
    const engineers = filterApplicants(applicants, { position: 'engineer' });
    expect(summarize(engineers)).toEqual({ total: 4, approved: 2, rejected: 1, waiting: 1 });
  });
});

// A scheduler that records callbacks instead of using real timers.
const createFakeScheduler = () => {
  const pending = new Map<number, () => void>();
  const delays: number[] = [];
  let nextHandle = 1;

  const scheduler: Scheduler<number> = {
    schedule: (fn, ms) => {
      const handle = nextHandle++;
      pending.set(handle, fn);
      delays.push(ms);
      return handle;
    },
    cancel: (handle) => { pending.delete(handle); },
  };

  return {
    scheduler,
    delays,
    pendingCount: () => pending.size,
    flush: () => {
      const callbacks = [...pending.values()];
      pending.clear();
      callbacks.forEach((fn) => fn());
    },
  };
};

describe('createApplicantApi', () => {
  const data = applicants.slice(0, 2);

  it('resolves with the injected data after the injected delay', async () => {
    const fake = createFakeScheduler();
    const api = createApplicantApi({ data, delay: 250, scheduler: fake.scheduler });

    const promise = api.fetchApplicants();
    expect(fake.delays).toEqual([250]);
    fake.flush();

    await expect(promise).resolves.toEqual(data);
  });

  it('returns a copy so callers cannot mutate the fixture', async () => {
    const fake = createFakeScheduler();
    const api = createApplicantApi({ data, scheduler: fake.scheduler });

    const promise = api.fetchApplicants();
    fake.flush();
    const received = await promise;
    received[0].firstName = 'changed';

    expect(data[0].firstName).toBe('Ada');
  });

  it('rejects once when the next request is set to fail', async () => {
    const fake = createFakeScheduler();
    const onFailConsumed = jest.fn();
    const api = createApplicantApi({ data, scheduler: fake.scheduler, onFailConsumed });

    api.setFailNext(true);
    const failing = api.fetchApplicants();
    fake.flush();

    await expect(failing).rejects.toThrow(SERVER_ERROR_MESSAGE);
    expect(onFailConsumed).toHaveBeenCalledTimes(1);

    const succeeding = api.fetchApplicants();
    fake.flush();
    await expect(succeeding).resolves.toEqual(data);
    expect(onFailConsumed).toHaveBeenCalledTimes(1);
  });

  it('drops pending work when cancelled', async () => {
    const fake = createFakeScheduler();
    const api = createApplicantApi({ data, scheduler: fake.scheduler });

    const promise = api.fetchApplicants();
    expect(fake.pendingCount()).toBe(1);
    api.cancelAll();
    expect(fake.pendingCount()).toBe(0);

    fake.flush();
    const settled = await Promise.race([promise.then(() => 'resolved'), Promise.resolve('pending')]);
    expect(settled).toBe('pending');
  });
});
