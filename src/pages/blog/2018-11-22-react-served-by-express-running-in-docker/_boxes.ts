/**
 * Canonical logic for the "how env vars reach the front-end" walkthrough.
 * No React imports: the reducer and the data are shared by the demo and its tests.
 */

export type FlowBox = {
  label: string;
  description: string;
};

export type BoxesState =
  | { view: 'overview' }
  | { view: 'detail'; box: FlowBox };

export type BoxesAction =
  | { type: 'select'; box: FlowBox }
  | { type: 'reset' };

export const flowBoxes: readonly FlowBox[] = [
  {
    label: 'ENV_VARS',
    description:
      'The environment variables that are passed into the docker container',
  },
  {
    label: 'Docker container',
    description:
      'The docker container receives the environment variables and injects them into the express server when starting it up',
  },
  {
    label: 'Express server',
    description:
      'The express server now receives the environment variables which it can send to the front-end',
  },
  {
    label: 'Front-end',
    description:
      'The front-end can now request the environment variables before rendering the rest of the app',
  },
];

export const initialBoxesState: BoxesState = { view: 'overview' };

export const boxesReducer = (
  state: BoxesState,
  action: BoxesAction,
): BoxesState => {
  switch (action.type) {
    case 'select':
      return { view: 'detail', box: action.box };
    case 'reset':
      return initialBoxesState;
  }
};
