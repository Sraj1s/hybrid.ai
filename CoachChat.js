import React, { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './theme';

export default function CoachChat({ history, question, onChange, onSend, suggestions, asking, error, personalize, onPersonalize, onRecovery }) {
  const { colors, styles } = useTheme();
  const [showSettings, setShowSettings] = useState(false);
  const feed = useRef(null);
  const input = useRef(null);
  const canSend = !asking && Boolean(question.trim());

  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, minHeight: 48 }}>
      <Text style={styles.text}>Coach</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Coach settings" accessibilityState={{ expanded: showSettings }}
        onPress={() => setShowSettings(value => !value)} hitSlop={10}>
        <Ionicons name="options-outline" size={24} color={colors.accent}/>
      </Pressable>
    </View>
      {showSettings && <View style={styles.card}>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: personalize, disabled: asking }} disabled={asking}
          onPress={onPersonalize} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46 }}>
          <Ionicons name={personalize?'checkbox-outline':'square-outline'} color={colors.accent} size={24}/>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.text}>Use my training data</Text>
            <Text style={styles.muted}>Share goals and recent training, recovery and nutrition summaries with Gemini.</Text>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onRecovery} style={[styles.chip, { alignSelf:'flex-start', minWidth:0 }]}>
          <Ionicons name="pulse-outline" size={18} color={colors.accent}/>
          <Text style={styles.text}>Open recovery check-in</Text>
        </Pressable>
      </View>}
    <ScrollView ref={feed} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive"
      contentContainerStyle={[styles.content, { flexGrow: 1, paddingTop: 12 }]}
      onContentSizeChange={() => { if (history.length || asking) feed.current?.scrollToEnd({ animated: true }); }}>
      {!history.length && !asking && <View style={{ flex: 1, justifyContent: 'center', gap: 18, paddingVertical: 18 }}>
        <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="sparkles-outline" size={27} color={colors.accent}/>
        </View>
        <Text style={styles.title}>What are we working on?</Text>
        <View style={{ gap: 8 }}>{suggestions.map(([icon, label, prompt])=>
          <Pressable key={prompt} accessibilityRole="button" accessibilityLabel={prompt}
            onPress={()=>{onChange(prompt);input.current?.focus();}} style={[styles.card,{flexDirection:'row',alignItems:'center',gap:12}]}>
            <Ionicons name={icon} size={20} color={colors.accent}/>
            <Text style={[styles.text,{flex:1}]}>{label}</Text>
            <Ionicons name="arrow-up-outline" size={17} color={colors.muted}/>
          </Pressable>
        )}</View>
      </View>}
      {history.map((item,index)=><View key={index} style={{ gap: 13 }}>
        <View style={{ alignSelf: 'flex-end', maxWidth: '86%', padding: 13, borderRadius: 17, backgroundColor: colors.panel }}>
          <Text style={styles.text}>{item.question}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <Ionicons name="sparkles-outline" size={20} color={colors.accent}/>
          <View style={{ flex: 1, gap: 5 }}>
            {item.personalized && <Text style={styles.label}>Uses your training data</Text>}
            <Text selectable style={[styles.text,{fontWeight:'400',lineHeight:23}]}>{item.answer}</Text>
          </View>
        </View>
      </View>)}
      {asking && <View accessibilityLiveRegion="polite" style={{ gap: 12 }}>
        <View style={{ alignSelf:'flex-end', maxWidth:'86%', padding:13, borderRadius:17, backgroundColor:colors.panel }}>
          <Text style={styles.text}>{question.trim()}</Text>
        </View>
        <View style={{ flexDirection:'row', alignItems:'center', gap:8 }}>
          <ActivityIndicator size="small" color={colors.accent}/><Text style={styles.muted}>Coach is thinking…</Text>
        </View>
      </View>}
    </ScrollView>
    <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8, backgroundColor: colors.background, borderTopWidth: 1, borderColor: colors.border, gap: 5 }}>
      {error?<Text accessibilityLiveRegion="polite" style={styles.muted}>{error}</Text>:null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 5, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
        <TextInput ref={input} accessibilityLabel="Message Coach" multiline editable={!asking} maxLength={1000}
          value={question} onChangeText={onChange} placeholder="Message Coach" placeholderTextColor={colors.muted}
          style={{ flex: 1, paddingHorizontal: 11, paddingVertical: 10, color: colors.text, fontSize: 16, minHeight: 44, maxHeight: 122 }}/>
        <Pressable accessibilityRole="button" accessibilityLabel={error?'Retry question':'Send question'}
          disabled={!canSend} onPress={onSend} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent,
            opacity:canSend?1:0.45, alignItems:'center', justifyContent:'center' }}>
          <Ionicons name={error?'refresh-outline':'arrow-up'} size={22} color={colors.ink}/>
        </Pressable>
      </View>
      <Text style={[styles.label,{textAlign:'center',marginBottom:0}]}>Questions are sent to Gemini.</Text>
    </View>
  </KeyboardAvoidingView>;
}
