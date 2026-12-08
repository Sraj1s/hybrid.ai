import React, { useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Picker from 'expo-image-picker';
import { useTheme } from './theme';

export default function ProfilePhoto({ userId }) {
  const { colors, styles } = useTheme();
  const key = 'hybrid-avatar-' + userId;
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState('');
  const [ready, setReady] = useState(false);
  const pending = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key).then(value => {
      if (active) setPhoto(value);
    }).catch(() => {
      if (active) setMessage('Could not load your profile photo.');
    }).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, [key]);

  async function update(remove) {
    if (!ready || pending.current) return;
    pending.current = true;
    setMessage('');
    try {
      if (remove) {
        await AsyncStorage.removeItem(key);
        setPhoto(null);
        return;
      }
      const result = await Picker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.25, base64: true,
      });
      if (result.canceled) return;
      const data = result.assets[0]?.base64;
      if (!data || data.length > 360000) {
        setMessage('Choose a smaller photo or crop it more tightly.');
        return;
      }
      const uri = 'data:image/jpeg;base64,' + data;
      await AsyncStorage.setItem(key, uri);
      setPhoto(uri);
    } catch {
      setMessage('Could not update your profile photo.');
    } finally {
      pending.current = false;
    }
  }

  return <View style={{ alignItems: 'center', gap: 10, width: '100%' }}>
    <Pressable accessibilityRole="button" accessibilityLabel={photo ? 'Change profile photo' : 'Add profile photo'}
      disabled={!ready} onPress={() => update(false)}
      style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: colors.background, borderWidth: 2,
        borderColor: colors.accent, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {photo ? <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} accessible={false}/>
        : <Ionicons name="person-outline" size={44} color={colors.accent}/>}
    </Pressable>
    <View style={styles.grid}>
      <Pressable accessibilityRole="button" hitSlop={8} disabled={!ready} onPress={() => update(false)}>
        <Text style={styles.accent}>{photo ? 'Change photo' : 'Add photo'}</Text>
      </Pressable>
      {photo ? <Pressable accessibilityRole="button" hitSlop={8} onPress={() => update(true)}>
        <Text style={styles.muted}>Remove photo</Text>
      </Pressable> : null}
    </View>
    <Text style={styles.label}>Profile photo stays on this device.</Text>
    {message ? <Text style={styles.muted}>{message}</Text> : null}
  </View>;
}
