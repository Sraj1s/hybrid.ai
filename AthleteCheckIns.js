import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Picker from 'expo-image-picker';

export function useHydration(userId, day) {
  const key = 'hybrid-water-' + userId + '-' + day;
  const [hydration, setHydration] = useState({ key: '', ml: 0 });
  const [error, setError] = useState('');
  const writing = useRef(false);

  useEffect(() => {
    let active = true;
    setError('');
    AsyncStorage.getItem(key).then(value => {
      if (active) setHydration({ key, ml: Math.max(0, Number(value) || 0) });
    }).catch(() => { if (active) setError('Could not load water log.'); });
    return () => { active = false; };
  }, [key]);

  async function add(amount) {
    if (hydration.key !== key || writing.current) return;
    writing.current = true;
    setError('');
    try {
      const ml = Math.max(0, hydration.ml + amount);
      await AsyncStorage.setItem(key, String(ml));
      setHydration(current => current.key === key ? { key, ml } : current);
    } catch {
      setError('Could not save water log.');
    } finally {
      writing.current = false;
    }
  }
  return { ml: hydration.key === key ? hydration.ml : 0, ready: hydration.key === key, add, error };
}

export function ProgressPhotos({ userId, styles }) {
  const key = 'hybrid-photos-' + userId;
  const [ids, setIds] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [compare, setCompare] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const stored = JSON.parse(await AsyncStorage.getItem(key) || '[]');
        const values = stored.length ? await AsyncStorage.multiGet(stored.map(id => key + '-' + id)) : [];
        if (active) {
          setIds(stored);
          setPhotos(values.flatMap(([photoKey, data]) => data ? [{ id: photoKey.slice(key.length + 1), data }] : []));
          setReady(true);
        }
      } catch {
        if (active) setMessage('Could not load progress photos.');
      }
    })();
    return () => { active = false; };
  }, [key]);

  async function addPhoto() {
    if (busy || !ready || photos.length >= 12) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await Picker.launchImageLibraryAsync({ mediaTypes: ['images'], base64: true, quality: 0.25 });
      if (result.canceled) return;
      const data = result.assets[0]?.base64;
      if (!data || data.length > 360000) {
        setMessage('Choose a smaller photo or crop it before adding.');
        return;
      }
      const id = String(Date.now());
      await AsyncStorage.multiSet([[key + '-' + id, data], [key, JSON.stringify([id, ...ids])]]);
      setIds([id, ...ids]);
      setPhotos([{ id, data }, ...photos]);
    } catch {
      setMessage('Could not save the photo.');
    } finally {
      setBusy(false);
    }
  }

  function removePhoto(id) {
    Alert.alert('Remove progress photo?', 'This removes the copy held by Hybrid.ai.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        try {
          const remaining = ids.filter(item => item !== id);
          await AsyncStorage.removeItem(key + '-' + id);
          await AsyncStorage.setItem(key, JSON.stringify(remaining));
          setIds(remaining);
          setPhotos(current => current.filter(photo => photo.id !== id));
        } catch {
          setMessage('Could not remove the photo.');
        }
      } },
    ]);
  }

  const shown = compare && photos.length > 1 ? [photos.at(-1), photos[0]] : photos.slice(0, 1);
  return <View style={styles.card}>
    <Text style={styles.text}>Progress photos</Text>
    <Text style={styles.muted}>Saved on this device. You can compare your first and latest photos.</Text>
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {shown.map(photo => <View key={photo.id} style={{ flex: 1, gap: 5 }}>
        <Image source={{ uri: 'data:image/jpeg;base64,' + photo.data }}
          accessibilityLabel="Progress photo" style={{ width: '100%', height: 165, borderRadius: 12 }} resizeMode="contain"/>
        <Text style={styles.muted}>{new Date(Number(photo.id)).toLocaleDateString()}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Remove progress photo" onPress={() => removePhoto(photo.id)}>
          <Text style={styles.accent}>Remove</Text>
        </Pressable>
      </View>)}
    </View>
    {photos.length > 1 && <Pressable accessibilityRole="button" style={styles.chip} onPress={() => setCompare(value => !value)}>
      <Text style={styles.text}>{compare ? 'Show latest photo' : 'Compare first and latest'}</Text>
    </Pressable>}
    <Pressable accessibilityRole="button" disabled={busy || !ready || photos.length >= 12} onPress={addPhoto}
      style={[styles.button, { margin: 0, opacity: busy || !ready || photos.length >= 12 ? 0.5 : 1 }]}>
      <Text style={styles.buttonText}>{busy ? 'Saving…' : photos.length >= 12 ? 'Photo limit reached' : 'Add progress photo'}</Text>
    </Pressable>
    {message ? <Text style={styles.muted}>{message}</Text> : null}
  </View>;
}
