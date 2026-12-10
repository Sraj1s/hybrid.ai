import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ExerciseDemo from './ExerciseDemo';
import ExerciseFootage from './ExerciseFootage';
import { useTheme } from './theme';

const { searchExercises } = require('./workoutLibrary');

export default function ExerciseLibrary({ profile, onBack }) {
  const { colors, styles } = useTheme();
  const [query, setQuery] = useState('');
  const [matchProfile, setMatchProfile] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const exercises = searchExercises(profile, query, matchProfile);

  function selectFilter(value) {
    setMatchProfile(value);
    setExpanded(null);
  }

  return <View style={{ gap: 12 }}>
    <Pressable accessibilityRole="button" style={[styles.chip,{alignSelf:'flex-start',minWidth:0}]} onPress={onBack}>
      <Ionicons name="chevron-back" size={18} color={colors.accent}/>
      <Text style={styles.text}>Back to training</Text>
    </Pressable>
    <Text style={styles.title}>Exercise library</Text>
    <TextInput accessibilityLabel="Search exercises" value={query} onChangeText={setQuery}
      placeholder="Search name, movement or muscle" placeholderTextColor={colors.muted} style={styles.input}/>
    <View style={styles.grid}>
      {[[true,'My setup'],[false,'All exercises']].map(([value,label])=>
        <Pressable key={label} accessibilityRole="button" accessibilityState={{selected:matchProfile===value}}
          style={[styles.chip,matchProfile===value&&styles.selected]} onPress={()=>selectFilter(value)}>
          <Text style={styles.text}>{label}</Text>
        </Pressable>)}
    </View>
    <Text style={styles.muted}>{exercises.length} exercises</Text>
    {exercises.map(exercise=>{
      const open=expanded===exercise.name;
      return <View key={exercise.name} style={styles.card}>
        <Pressable accessibilityRole="button" accessibilityState={{expanded:open}}
          onPress={()=>setExpanded(open?null:exercise.name)}
          style={{minHeight:44,flexDirection:'row',alignItems:'center',gap:10}}>
          <View style={{flex:1,gap:4}}>
            <Text style={styles.text}>{exercise.name}</Text>
            <Text style={styles.muted}>{exercise.pattern} · {exercise.level}</Text>
          </View>
          <Ionicons name={open?'chevron-up':'chevron-down'} size={18} color={colors.accent}/>
        </Pressable>
        {open?<View style={{gap:9}}>
          <Text style={styles.text}>{exercise.muscles.join(', ')}</Text>
          <Text style={styles.muted}>{exercise.instruction}</Text>
          <Text style={styles.muted}>{exercise.requiresCoach?'Coach supervision recommended.':'Training setups: '+exercise.equipment.map(value=>value==='None'?'bodyweight':value.toLowerCase()).join(', ')}</Text>
          <ExerciseFootage name={exercise.name}><ExerciseDemo name={exercise.name}/></ExerciseFootage>
        </View>:null}
      </View>;
    })}
    {!exercises.length?<Text style={styles.muted}>No exercises match this search.</Text>:null}
  </View>;
}
