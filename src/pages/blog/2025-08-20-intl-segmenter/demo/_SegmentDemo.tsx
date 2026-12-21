import React, { useMemo, useReducer } from 'react';
import { describeSegments, segmentBySentence } from '../_segment';
import { createDemoActions } from './_actions';
import { Controls } from './_Controls';
import { Results } from './_Results';
import { demoReducer, initialState } from './_state';
import { isEmptyInput, runSegmentation, toSentenceRows } from './_view';

export function Demo() {
  const [state, dispatch] = useReducer(demoReducer, undefined, initialState);
  const actions = useMemo(() => createDemoActions(dispatch), [dispatch]);

  const segment = useMemo(
    () => segmentBySentence(state.locale, { protectAbbreviations: state.protectAbbreviations }),
    [state.locale, state.protectAbbreviations],
  );
  const { segments, error } = useMemo(() => runSegmentation(segment, state.text), [segment, state.text]);
  const stats = useMemo(() => describeSegments(segments), [segments]);
  const rows = useMemo(() => toSentenceRows(segments), [segments]);

  return (
    <div className="not-prose my-8 space-y-4 font-sans">
      <p className="text-sm text-muted-foreground">
        Every row below comes from the same pure module the Jest suite imports. React only holds the input, the
        locale, and one toggle; the factory is configured once per locale and reused for the text.
      </p>

      <Controls
        text={state.text}
        locale={state.locale}
        protectAbbreviations={state.protectAbbreviations}
        onTextChange={actions.setText}
        onLocaleChange={actions.setLocale}
        onProtectAbbreviationsChange={actions.setProtectAbbreviations}
        onReset={actions.reset}
      />

      <Results
        rows={rows}
        stats={stats}
        error={error}
        isEmpty={isEmptyInput(state.text)}
      />
    </div>
  );
}

export default Demo;
