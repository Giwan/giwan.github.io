import { createApplicantApi, SERVER_ERROR_MESSAGE } from '../_applicants';
import type { DemoAction } from './_simulation';

type ApplicantApi = ReturnType<typeof createApplicantApi>;

type LoaderOptions = {
  api: ApplicantApi;
  dispatch: (action: DemoAction) => void;
};

// The async orchestration is a factory too. The component only calls load();
// request sequencing lives here, not in React state or an effect.
export const createApplicantLoader = ({ api, dispatch }: LoaderOptions) => {
  let sequence = 0;

  return {
    load: async (): Promise<void> => {
      const requestId = ++sequence;
      dispatch({ type: 'loading', requestId });

      try {
        const list = await api.fetchApplicants();
        dispatch({ type: 'success', requestId, applicants: list });
      } catch {
        dispatch({ type: 'error', requestId, message: SERVER_ERROR_MESSAGE });
      }
    },
  };
};
