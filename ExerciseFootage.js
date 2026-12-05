import React, { useState } from 'react';
import { Image, Linking, Platform, Pressable, Text, View } from 'react-native';
import { styles } from './theme';

const clips = {
  'bodyweight squat': ['Squats.gif', 'e/e6'],
  'push-up': ['Pushups.gif', '8/8f'],
  'low step-up': ['Step_up-CDC_strength_training_for_older_adults.gif', 'c/ca', true],
  'supported calf raise': ['Toe_stand-CDC_strength_training_for_older_adults.gif', '1/10', true],
};

export default function ExerciseFootage({ name, children }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const clip = clips[name.toLowerCase()];
  if (!clip) return children;

  const [file, directory, cdc] = clip;
  const source = 'https://commons.wikimedia.org/wiki/File:' + file;
  const uri = 'https://upload.wikimedia.org/wikipedia/commons/' + directory + '/' + file;
  const open = url => Linking.openURL(url).catch(() => setFailed(true));
  const showingFootage = playing && !failed;

  return (
    <View style={{ gap: 10 }}>
      {showingFootage ? (
        <Image source={{ uri }} accessibilityLabel={name + ' demonstration'}
          style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 14 }}
          resizeMode="contain" onError={() => setFailed(true)} />
      ) : children}
      <Pressable accessibilityRole="button" style={styles.card}
        onPress={() => Platform.OS === 'android' || failed ? open(uri) : setPlaying(value => !value)}>
        <Text style={styles.accent}>{showingFootage ? 'Stop footage' : 'Watch exercise footage'}</Text>
      </Pressable>
      {failed && <Text style={styles.muted}>Footage could not load. You can try opening the original.</Text>}
      <View style={styles.grid}>
        <Text accessibilityRole="link" onPress={() => open(source)} style={styles.accent}>{cdc ? 'CDC demonstration' : 'Footage by Wensceslao'}</Text>
        {cdc ? <Text style={styles.muted}>Public domain</Text> : (
          <Text accessibilityRole="link" onPress={() => open('https://creativecommons.org/licenses/by-sa/4.0/')} style={styles.accent}>CC BY-SA 4.0</Text>
        )}
      </View>
    </View>
  );
}
