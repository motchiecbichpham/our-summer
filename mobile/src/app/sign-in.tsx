import { Redirect, useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useSession } from '../auth/useSession'
import { AgeChips } from '../components/signIn/AgeChips'
import { AuthField, type SecretToggle } from '../components/signIn/AuthField'
import { SceneSheet } from '../components/brand/SceneSheet'
import { PinHero } from '../components/signIn/PinHero'
import { signInModeView } from '../components/signIn/signInModes'
import { useSignInForm } from '../components/signIn/useSignInForm'
import { TextLink } from '../components/ui'
import { useI18n } from '../i18n/useI18n'
import { safeNext, type AgeGroup, type MessageKey, type SignInMode } from '../shared'
import { fontFamily } from '../theme/fonts'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../theme/tokens'

// Sign-in and create account on one screen (docs/specs/mobile-splash-login-home.md): Pin with a speech bubble, then
// a raised sheet with the form. The bottom link switches mode; the form's rules are accounts-sign-in.md's.

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

export default function SignInScreen() {
  const session = useSession()
  const params = useLocalSearchParams<{ mode?: string; next?: string }>()
  const next = safeNext(first(params.next), '/')
  const initialMode: SignInMode = first(params.mode) === 'sign-up' ? 'sign-up' : 'sign-in'
  const form = useSignInForm(initialMode, next)

  if (session.status === 'signed-in' && !form.pending) return <Redirect href={next as Href} />
  return <SignInLayout form={form} />
}

type Form = ReturnType<typeof useSignInForm>

function SignInLayout({ form }: { form: Form }) {
  const { t } = useI18n()
  const router = useRouter()
  const view = signInModeView(form.mode)
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'))

  return (
    // The scene runs under the status bar; the back button keeps below it (PinHero). Left and right stay in the safe area.
    <SafeAreaView style={styles.screen} edges={['left', 'right']} testID="signin-screen">
      {/* iOS moves the focused field and the button above the keyboard; Pin may scroll away (spec E-2). */}
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets bounces={false}>
        <PinHero scene={view.scene} size={view.hero} bubble={t(view.bubbleKey)} onBack={back} />
        <SceneSheet>
          <Text role="heading" style={styles.title}>
            {t(view.titleKey)}
          </Text>
          <Text style={styles.subtitle}>{t(view.subtitleKey)}</Text>
          <SignInFields form={form} />
          <Submit form={form} />
          {view.asksProfile ? <Text style={styles.hint}>{t('signin.privacy')}</Text> : null}
          <View style={styles.switchRow}>
            <Text style={styles.subtitle}>{t(view.switchLeadKey)}</Text>
            <TextLink label={t(view.switchActionKey)} disabled={form.pending} onPress={() => form.switchMode(view.switchTo)} />
          </View>
        </SceneSheet>
      </ScrollView>
    </SafeAreaView>
  )
}

function SignInFields({ form }: { form: Form }) {
  const { t } = useI18n()
  const [showPassword, setShowPassword] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const view = signInModeView(form.mode)
  const errorText = (name: Parameters<Form['errorOf']>[0]) => {
    const key = form.errorOf(name)
    return key ? t(key) : undefined
  }
  const secret: SecretToggle = {
    shown: showPassword,
    onToggle: () => setShowPassword(!showPassword),
    showLabel: t('signin.show'),
    hideLabel: t('signin.hide'),
  }
  const editable = !form.pending

  return (
    <>
      {view.asksProfile ? (
        <>
          <AuthField name="nickname" label={t('signin.nickname')} icon="person-outline" value={form.values.nickname} onChangeText={(v) => form.update('nickname', v)} editable={editable} error={errorText('nickname')} hint={t('signin.nicknameHint')} autoComplete="nickname" autoCapitalize="words" />
          <AgeChips value={form.values.ageGroup} onChange={(v: AgeGroup) => form.update('ageGroup', v)} disabled={form.pending} error={errorText('ageGroup')} />
        </>
      ) : null}
      <AuthField name="email" label={t('signin.email')} icon="mail-outline" value={form.values.email} onChangeText={(v) => form.update('email', v)} editable={editable} error={errorText('email')} keyboardType="email-address" autoComplete="email">
        {form.errorOf('email') === 'signin.errEmailTaken' ? (
          <TextLink label={t('signin.signInInstead')} onPress={() => form.switchMode('sign-in')} style={styles.start} />
        ) : null}
      </AuthField>
      <AuthField
        name="password"
        label={t('signin.password')}
        icon="lock-closed-outline"
        value={form.values.password}
        onChangeText={(v) => form.update('password', v)}
        editable={editable}
        error={errorText('password')}
        hint={view.asksProfile ? t('signin.passwordHint') : undefined}
        secret={secret}
        autoComplete={view.asksProfile ? 'new-password' : 'current-password'}
      />
      {view.showsForgot ? (
        // Password reset isn't built yet: the link says so, as on the web (accounts-sign-in.md).
        <View style={styles.forgot}>
          <TextLink label={t('signin.forgot')} onPress={() => setForgotOpen(true)} />
          {forgotOpen ? (
            <Text role="status" accessibilityLiveRegion="polite" style={styles.hint}>
              {t('nav.comingSoon')}
            </Text>
          ) : null}
        </View>
      ) : null}
    </>
  )
}

function Submit({ form }: { form: Form }) {
  const { t } = useI18n()
  const signUp = form.mode === 'sign-up'
  const submitKey: MessageKey = signUp ? (form.pending ? 'signin.pendingUp' : 'signin.submitUp') : form.pending ? 'signin.pendingIn' : 'signin.submitIn'
  return (
    <>
      {form.notice ? (
        <View style={styles.notice} accessibilityLiveRegion="polite">
          <Text style={styles.noticeTitle}>{t(signUp ? 'signin.errTitleUp' : 'signin.errTitleIn')}</Text>
          <Text style={styles.noticeBody}>{t(form.notice)}</Text>
        </View>
      ) : null}
      <Pressable role="button" onPress={() => void form.submit()} disabled={form.pending} style={[styles.submit, form.pending ? styles.submitOff : null]}>
        <Text style={styles.submitText}>{t(submitKey)}</Text>
      </Pressable>
    </>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.sheet },
  content: { flexGrow: 1 },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink, textAlign: 'center' },
  subtitle: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'], textAlign: 'center' },
  hint: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
  forgot: { alignItems: 'flex-end' },
  start: { alignSelf: 'flex-start' },
  switchRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: tokens.space[2] },
  notice: { padding: tokens.space[3], gap: tokens.space[1], borderRadius: tokens.radius.default, borderWidth: 1, borderColor: tokens.color['red-tile-line'], backgroundColor: tokens.color['red-tile'] },
  noticeTitle: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color['red-ink'] },
  noticeBody: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['red-ink'] },
  submit: { minHeight: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.default, borderWidth: 1.5, borderColor: tokens.color.ink, backgroundColor: tokens.color.green },
  submitOff: { opacity: DISABLED_OPACITY },
  submitText: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
})
