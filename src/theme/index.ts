import { useColorScheme } from 'react-native';

export type Colors = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  line: string;
  accent: string;
  onAccent: string;
  /** Highlighter behind generated text. */
  marker: string;
  danger: string;
};

const light: Colors = {
  background: '#F1F4F1',
  surface: '#FFFFFF',
  text: '#16211C',
  muted: '#55635B',
  line: '#D3DBD5',
  accent: '#0B5D3F',
  onAccent: '#FFFFFF',
  marker: '#E6F36B',
  danger: '#B3261E',
};

const dark: Colors = {
  background: '#101613',
  surface: '#19211D',
  text: '#EAF0EC',
  muted: '#9DABA3',
  line: '#2F3B35',
  accent: '#D9E85A',
  onAccent: '#16211C',
  marker: '#435012',
  danger: '#FF9A90',
};

export const HEADING_FONT = 'BricolageGrotesque_700Bold';
export const MAX_WIDTH = 680;
/** Enough for the five columns of the board. */
export const WIDE_WIDTH = 1230;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}
