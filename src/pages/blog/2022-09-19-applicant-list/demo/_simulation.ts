import {
  emptyFilters,
  type Applicant,
  type Filters,
  type SortDirection,
  type SortKey,
} from '../_applicants';

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export type SortState = {
  key: SortKey | undefined;
  direction: SortDirection;
};

export type DemoState = {
  applicants: Applicant[];
  status: RequestStatus;
  error: string | null;
  filters: Filters;
  sort: SortState;
  failNext: boolean;
  latestRequestId: number;
};

export type DemoAction =
  | { type: 'loading'; requestId: number }
  | { type: 'success'; requestId: number; applicants: Applicant[] }
  | { type: 'error'; requestId: number; message: string }
  | { type: 'name'; value: string }
  | { type: 'position'; value: string }
  | { type: 'status'; value: string }
  | { type: 'clear-filters' }
  | { type: 'sort-key'; key: SortKey | undefined }
  | { type: 'sort-direction'; direction: SortDirection }
  | { type: 'fail-next'; value: boolean }
  | { type: 'fail-consumed' };

export const initialDemoState = (): DemoState => ({
  applicants: [],
  status: 'idle',
  error: null,
  filters: emptyFilters,
  sort: { key: undefined, direction: 'asc' },
  failNext: false,
  latestRequestId: 0,
});

// Timestamps and request ids arrive as action payloads; the reducer stays pure.
// A stale response is ignored so overlapping loads cannot overwrite newer data.
export const demoReducer = (state: DemoState, action: DemoAction): DemoState => {
  switch (action.type) {
    case 'loading':
      return { ...state, status: 'loading', error: null, latestRequestId: action.requestId };
    case 'success':
      return action.requestId !== state.latestRequestId
        ? state
        : { ...state, status: 'success', applicants: action.applicants, error: null };
    case 'error':
      return action.requestId !== state.latestRequestId
        ? state
        : { ...state, status: 'error', error: action.message };
    case 'name':
      return { ...state, filters: { ...state.filters, name: action.value } };
    case 'position':
      return { ...state, filters: { ...state.filters, position: action.value } };
    case 'status':
      return { ...state, filters: { ...state.filters, status: action.value } };
    case 'clear-filters':
      return { ...state, filters: emptyFilters };
    case 'sort-key':
      return { ...state, sort: { ...state.sort, key: action.key } };
    case 'sort-direction':
      return { ...state, sort: { ...state.sort, direction: action.direction } };
    case 'fail-next':
      return { ...state, failNext: action.value };
    case 'fail-consumed':
      return { ...state, failNext: false };
    default:
      return state;
  }
};
