import { View } from 'react-native';

import { C } from '@/lib/theme';

// Native fallback: a calm flat canvas (the web version draws the moving light).
export function Backdrop() {
  return <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: C.canvas }} />;
}
