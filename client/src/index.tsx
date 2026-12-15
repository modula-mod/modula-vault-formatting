/**
 * Vault Formatting — React Native client (iOS / Android / web via
 * react-native-web, one tree). Replaces the declarative product-ui
 * host-contribution buttons with real RN controls that call this package's
 * own pure core (src/index.ts) directly: word count, reading time,
 * copy-as-Markdown, heading / quote / checklist. Nothing is reimplemented
 * here and no server round-trip is needed for pure text work.
 *
 * The host supplies the note/selection and owns the editor and clipboard:
 * this component never sees a URL, a bearer token or a native module.
 * Contribution placement (editor command, note actions, inspector) is a
 * host-bridge gate — see client/README.md.
 */
import React, {useMemo, useState} from 'react';
import {View} from 'react-native';
import {copyAsMarkdown, formatSelection, readingTimeMinutes, wordCount, type FormattingOperation} from '../../src/index';
import {ActionButton, Note, Section} from './ui';

export interface VaultFormattingHost {
  /** Replace the editor selection with formatted text (host owns the editor). */
  replaceSelection(text: string): void;
  /** Host clipboard / share sheet. Resolves false when unavailable. */
  copyText(text: string): Promise<boolean>;
}

const OPERATIONS: readonly {id: FormattingOperation; label: string}[] = [
  {id: 'heading', label: 'Format heading'},
  {id: 'quote', label: 'Format quote'},
  {id: 'checklist', label: 'Format checklist'},
];

export function VaultFormattingToolbar({title, body, selection, host}: {
  title: string; body: string; selection: string; host: VaultFormattingHost;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const words = useMemo(() => wordCount(body), [body]);
  const minutes = useMemo(() => readingTimeMinutes(body), [body]);
  const hasSelection = selection.trim().length > 0;
  return (
    <Section title="Formatting">
      <Note>
        {words === 0 ? 'This note is empty.' : `${words} ${words === 1 ? 'word' : 'words'} · about ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} to read`}
      </Note>
      <View style={{gap: 8}}>
        {OPERATIONS.map(op => (
          <ActionButton key={op.id} label={op.label} disabled={!hasSelection}
            onPress={() => { host.replaceSelection(formatSelection(op.id, selection)); setStatus(null); }} />
        ))}
        <ActionButton label="Copy as Markdown" disabled={!title.trim() && !body.trim()}
          onPress={() => {
            void host.copyText(copyAsMarkdown(title, body))
              .then(ok => setStatus(ok ? 'Copied as Markdown.' : 'Copying is not available here.'))
              .catch(() => setStatus('Copying failed. Your note is unchanged.'));
          }} />
      </View>
      {!hasSelection ? <Note>Select some text to format it.</Note> : null}
      {status ? <Note>{status}</Note> : null}
    </Section>
  );
}
