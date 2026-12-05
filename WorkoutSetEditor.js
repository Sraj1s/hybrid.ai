import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Counter } from './VisualControls';
const { readSet } = require('./workoutSets');

export default function WorkoutSetEditor({ entry, update, onRest, styles, disabled }) {
  const sets = entry?.setDetails ?? [];
  const next = readSet(entry?.reps, entry?.kg);
  return (
    <View style={{ gap: 12 }}>
      <Text style={styles.label}>SET {sets.length + 1}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Counter label="Reps" value={entry?.reps} onChange={value => update('reps', value)} />
        </View>
        <View style={{ flex: 1 }}>
          <Counter label="Load (kg)" value={entry?.kg} step={0.5} onChange={value => update('kg', value)} />
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={!next || disabled}
        onPress={() => { update('setDetails', [...sets, next]); onRest(); }}
        style={[styles.button, { margin: 0, opacity: next && !disabled ? 1 : 0.4 }]}
      >
        <Text style={styles.buttonText}>Log set · start rest</Text>
      </Pressable>
      {sets.map((set, index) => (
        <View key={index} style={styles.listRow}>
          <Text style={styles.text}>Set {index + 1} · {set.reps} reps · {set.kg} kg</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'Remove set ' + (index + 1)}
            disabled={disabled}
            onPress={() => update('setDetails', sets.filter((_, i) => i !== index))}
            hitSlop={10}
          >
            <Text style={styles.accent}>Remove</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}
