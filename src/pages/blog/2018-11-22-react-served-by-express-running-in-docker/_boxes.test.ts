import { boxesReducer, flowBoxes, initialBoxesState } from './_boxes';

describe('flow boxes', () => {
  it('starts on the overview with every step present', () => {
    expect(initialBoxesState).toEqual({ view: 'overview' });
    expect(flowBoxes.map((box) => box.label)).toEqual([
      'ENV_VARS',
      'Docker container',
      'Express server',
      'Front-end',
    ]);
  });

  it('shows the selected step and its description', () => {
    const box = flowBoxes[1];
    const state = boxesReducer(initialBoxesState, { type: 'select', box });

    expect(state).toEqual({ view: 'detail', box });
    expect(box.description).toContain('express server');
  });

  it('replaces the detail when another step is selected from the detail view', () => {
    const first = boxesReducer(initialBoxesState, {
      type: 'select',
      box: flowBoxes[0],
    });
    const second = boxesReducer(first, { type: 'select', box: flowBoxes[3] });

    expect(second).toEqual({ view: 'detail', box: flowBoxes[3] });
  });

  it('returns to the overview on reset', () => {
    const detail = boxesReducer(initialBoxesState, {
      type: 'select',
      box: flowBoxes[2],
    });

    expect(boxesReducer(detail, { type: 'reset' })).toEqual({
      view: 'overview',
    });
  });

  it('leaves the overview unchanged on reset', () => {
    expect(boxesReducer(initialBoxesState, { type: 'reset' })).toBe(
      initialBoxesState,
    );
  });

  it('returns a new state instead of mutating the previous one', () => {
    const state = { view: 'overview' } as const;
    const next = boxesReducer(state, { type: 'select', box: flowBoxes[0] });

    expect(state).toEqual({ view: 'overview' });
    expect(next).not.toBe(state);
  });
});
