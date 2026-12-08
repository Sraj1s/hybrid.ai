import React, { useState } from 'react';
import { Image, Linking, Platform, Pressable, Text, View } from 'react-native';
import { useTheme } from './theme';

const clips = {
  'bodyweight squat': ['Squats.gif', 'e/e6'],
  'push-up': ['Pushups.gif', '8/8f'],
  'low step-up': ['Step_up-CDC_strength_training_for_older_adults.gif', 'c/ca', true],
  'supported calf raise': ['Toe_stand-CDC_strength_training_for_older_adults.gif', '1/10', true],
};

const externalVideos = {
  'small squat jump and stick': {
    label: 'Watch squat jump and stick', provider: 'Mike Boyle Strength & Conditioning',
    url: 'https://www.youtube.com/watch?v=Pg4ZtlHkD-A',
  },
  'snap-down to landing stance': {
    label: 'Watch no-jump landing practice', provider: 'Train With Cuz',
    url: 'https://www.youtube.com/watch?v=KyeO5QtGG_k',
  },
  'side plank from knees': {
    label: 'Watch the knees-down side plank', provider: 'Catalyst Physical Therapy',
    url: 'https://www.youtube.com/watch?v=BTNpIg_-QE0',
  },
  'dynamic mobility': { label: 'Watch arm circles', provider: 'DVIDS', url: 'https://www.dvidshub.net/video/551356/arm-circles' },
  'forearm plank': { label: 'Watch the plank demonstration', provider: 'DVIDS', url: 'https://www.dvidshub.net/video/871026/plank-instructional-video' },
};

export default function ExerciseFootage({ name, children }) {
  const { styles } = useTheme();
  const [playing, setPlaying] = useState(Platform.OS !== 'android');
  const [failed, setFailed] = useState(false);
  const clip = clips[name.toLowerCase()];
  const video = externalVideos[name.toLowerCase()];
  if (!clip && !video) return children;
  if (video) return (
    <View style={{ gap: 8 }}>
      {children}
      <Pressable accessibilityRole="link" style={styles.card} onPress={() => Linking.openURL(video.url).catch(() => setFailed(true))}>
        <Text style={styles.accent}>{video.label}<Text style={styles.muted}>{'\n'}{video.provider}</Text></Text>
      </Pressable>
      {failed && <Text style={styles.muted}>Could not open the video.</Text>}
    </View>
  );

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
        <Text style={styles.accent}>{showingFootage ? 'Show illustration' : 'Watch real demonstration'}</Text>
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
