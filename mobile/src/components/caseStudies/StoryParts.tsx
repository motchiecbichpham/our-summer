import { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { paragraphs, type CaseStudyCharacter } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

/** A story text, one `Text` per paragraph (blank lines split them). */
export function StoryText({ text }: { text: string }) {
  return (
    <>
      {paragraphs(text).map((p, i) => (
        <Text key={i} style={styles.text}>
          {p}
        </Text>
      ))}
    </>
  )
}

/** A titled part of the story (the place, the people, the problem...). */
export function StorySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text role="heading" style={styles.heading}>
        {title}
      </Text>
      {children}
    </View>
  )
}

/** A character: an initial avatar (or none), name, role and description. */
export function CharacterCard({ character }: { character: CaseStudyCharacter }) {
  return (
    <View role="listitem" style={styles.character}>
      <View aria-hidden style={styles.avatar}>
        <Text style={styles.initial}>{character.name.charAt(0)}</Text>
      </View>
      <View style={styles.characterText}>
        <Text style={styles.name}>{character.name}</Text>
        <Text style={styles.role}>{character.role}</Text>
        {character.description ? <Text style={styles.text}>{character.description}</Text> : null}
      </View>
    </View>
  )
}

const AVATAR_SIZE = 40

const styles = StyleSheet.create({
  section: { gap: tokens.space[2] },
  heading: { fontFamily: fontFamily.bold, fontSize: tokens.font.lg, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  character: { flexDirection: 'row', gap: tokens.space[3], padding: tokens.space[3], borderRadius: tokens.radius.lg, borderWidth: 1, borderColor: tokens.color['line-strong'], backgroundColor: tokens.color.raised },
  avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.color['bg-2'] },
  initial: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  characterText: { flex: 1, gap: tokens.space[1] },
  name: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  role: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
})
