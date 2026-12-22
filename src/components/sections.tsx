import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Chip, Row } from './ui';

type Section<Name extends string> = { name: Name; label: string; content: ReactNode };

type Props<Name extends string> = {
  sections: Section<Name>[];
  active: Name;
  onChange: (name: Name) => void;
};

/** Switches between the parts of a tab. Hidden parts stay mounted, so no text or answer is lost. */
export function Sections<Name extends string>({ sections, active, onChange }: Props<Name>) {
  return (
    <>
      <Row>
        {sections.map(({ name, label }) => (
          <Chip key={name} label={label} selected={name === active} onPress={() => onChange(name)} />
        ))}
      </Row>
      {sections.map(({ name, content }) => (
        <View key={name} style={{ display: name === active ? 'flex' : 'none', gap: 20 }}>
          {content}
        </View>
      ))}
    </>
  );
}
