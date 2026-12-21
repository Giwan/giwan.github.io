import {
  filterApplicants,
  sortApplicants,
  summarize,
  type Applicant,
  type ApplicantStatus,
  type SortKey,
  type Summary,
} from '../_applicants';
import type { DemoState, SortState } from './_simulation';

export type ApplicantRow = {
  id: number;
  name: string;
  email: string;
  age: number;
  experience: number;
  position: string;
  dateOfApplication: string;
  status: ApplicantStatus;
};

export type DemoView = {
  rows: ApplicantRow[];
  summary: Summary;
  resultCount: number;
};

const toRow = (applicant: Applicant): ApplicantRow => ({
  id: applicant.id,
  name: `${applicant.firstName} ${applicant.lastName}`,
  email: applicant.email,
  age: applicant.age,
  experience: applicant.experience,
  position: applicant.position,
  dateOfApplication: applicant.dateOfApplication,
  status: applicant.statusOfApplication,
});

// One selector derives the table, the counts, and the hidden summary from the
// same filtered and sorted list, so they can never disagree.
export const selectDemoView = (state: DemoState): DemoView => {
  const filtered = filterApplicants(state.applicants, state.filters);
  const sorted = sortApplicants(filtered, state.sort.key, state.sort.direction);
  return {
    rows: sorted.map(toRow),
    summary: summarize(sorted),
    resultCount: sorted.length,
  };
};

export const parseSortKey = (value: string): SortKey | undefined =>
  value === 'experience' || value === 'position' || value === 'dateOfApplication'
    ? value
    : undefined;

export type AriaSort = 'ascending' | 'descending' | 'none';

export const ariaSortFor = (sort: SortState, key: SortKey): AriaSort =>
  sort.key === key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none';
