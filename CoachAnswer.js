import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from './theme';

const { parseCoachAnswer, coachTextRuns } = require('./coachFormatting');

export default function CoachAnswer({ answer }) {
  const { styles, colors } = useTheme();
  return <View style={{ gap: 8 }}>
    {parseCoachAnswer(answer).map((block, index) => {
      const heading = block.type === 'heading';
      const content = <Text selectable accessibilityRole={heading ? 'header' : undefined}
        style={[styles.text, { flexShrink: 1, lineHeight: heading ? 25 : 23, fontWeight: heading ? '800' : '400',
          fontSize: heading ? 18 : 15, marginTop: heading && index > 0 ? 8 : 0 }]}>
        {coachTextRuns(block.text).map((run, position) =>
          <Text key={position} style={run.bold ? { fontWeight: '800' } : undefined}>{run.text}</Text>)}
      </Text>;
      return block.type === 'bullet'
        ? <View key={index} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9 }}>
          <Text style={{ color: colors.accent, lineHeight: 23, fontWeight: '800', minWidth: 11 }}>{block.marker}</Text>
          {content}
        </View>
        : <View key={index}>{content}</View>;
    })}
  </View>;
}
