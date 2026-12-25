import { Link, type Href } from 'expo-router'
import { Pressable, StyleSheet } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { IconText, type IconName } from './Icon'

export type NavLinkProps = {
  href: string
  /** Its ← or → (from the shared text) is drawn as an arrow icon. */
  label: string
  /** An icon before the label, for a label without its own arrow (`arrowLeft` for back). */
  icon?: IconName
}

/** A bold link to another screen ("Back to the lesson", "Next: …"), with its arrows as icons. */
export function NavLink({ href, label, icon }: NavLinkProps) {
  return (
    <Link href={href as Href} asChild>
      <Pressable role="link" accessibilityLabel={label} style={styles.target}>
        <IconText text={label} icon={icon} style={styles.label} />
      </Pressable>
    </Link>
  )
}

const styles = StyleSheet.create({
  target: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', paddingVertical: tokens.space[3] },
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
})
