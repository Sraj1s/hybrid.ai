import React, { useState } from 'react';
import { Image, Linking, Text, View } from 'react-native';
import { useTheme } from './theme';

const file = 'Chicken_%2B_Tofu_%2B_Vegetables_meal_(1).jpg';
const image = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/' + file + '/960px-' + file;
const source = 'https://commons.wikimedia.org/wiki/File:' + file;
const license = 'https://creativecommons.org/licenses/by-sa/4.0/';

export default function FoodPhoto() {
  const { styles } = useTheme();
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <View style={{ gap: 6 }}>
      <Image source={{ uri: image }} onError={() => setFailed(true)}
        accessibilityLabel="Chicken, tofu and vegetable meal"
        style={{ width: '100%', height: 145, borderRadius: 16 }} resizeMode="cover" />
      <View style={styles.grid}>
        <Text accessibilityRole="link" style={styles.label}
          onPress={() => Linking.openURL(source).catch(() => {})}>Photo by Ralff Nestor Nacor</Text>
        <Text accessibilityRole="link" style={styles.label}
          onPress={() => Linking.openURL(license).catch(() => {})}>CC BY-SA 4.0</Text>
      </View>
    </View>
  );
}
