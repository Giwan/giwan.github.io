import { createApplicantApi, type SortDirection, type SortKey } from '../_applicants';
import type { DemoAction } from './_simulation';

type ApplicantApi = ReturnType<typeof createApplicantApi>;

type ActionsOptions = {
  api: ApplicantApi;
  dispatch: (action: DemoAction) => void;
  load: () => void;
};

// Handlers are a factory: the top-level component just forwards them as props.
export const createDemoActions = ({ api, dispatch, load }: ActionsOptions) => ({
  setName: (name: string) => dispatch({ type: 'name', value: name }),
  setPosition: (position: string) => dispatch({ type: 'position', value: position }),
  setStatus: (status: string) => dispatch({ type: 'status', value: status }),
  clearFilters: () => dispatch({ type: 'clear-filters' }),
  setSortKey: (key: SortKey | undefined) => dispatch({ type: 'sort-key', key }),
  setSortDirection: (direction: SortDirection) => dispatch({ type: 'sort-direction', direction }),
  setFailNext: (value: boolean) => {
    api.setFailNext(value);
    dispatch({ type: 'fail-next', value });
  },
  reload: () => load(),
});
