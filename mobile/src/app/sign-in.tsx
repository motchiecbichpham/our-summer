import { Redirect, useLocalSearchParams, type Href } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { useSession } from '../auth/useSession'
import { AgeChips } from '../components/signIn/AgeChips'
import { PinHero } from '../components/brand/PinHero'
import { ScenePage } from '../components/layout'
import { signInModeView } from '../components/signIn/signInModes'
import { useSignInForm } from '../components/signIn/useSignInForm'
import { Button, TextField, TextLink } from '../components/ui'
import { useI18n } from '../i18n/useI18n'
import { safeNext, type AgeGroup, type MessageKey, type SignInMode } from '../shared'
import { text } from '../theme/text'
import { tokens } from '../theme/tokens'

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
  const view = signInModeView(form.mode)

  return (
    <ScenePage testID="signin-screen" scene={view.scene} heroHeight={view.hero.height} body="panel" backFallback="/" hero={<PinHero line={t(view.bubbleKey)} pinWidth={view.hero.pinWidth} />}>
      <View>
        <Text role="heading" style={styles.title}>
          {t(view.titleKey)}
        </Text>
        <Text style={styles.subtitle}>{t(view.subtitleKey)}</Text>
      </View>
      <SignInFields form={form} />
      <Submit form={form} />
      {view.asksProfile ? <Text style={styles.hint}>{t('signin.privacy')}</Text> : null}
      <View style={styles.switchRow}>
        <Text style={styles.subtitle}>{t(view.switchLeadKey)}</Text>
        <TextLink label={t(view.switchActionKey)} disabled={form.pending} onPress={() => form.switchMode(view.switchTo)} />
      </View>
    </ScenePage>
  )
}

function SignInFields({ form }: { form: Form }) {
  const { t } = useI18n()
  const [forgotOpen, setForgotOpen] = useState(false)
  const view = signInModeView(form.mode)
  const errorText = (name: Parameters<Form['errorOf']>[0]) => {
    const key = form.errorOf(name)
    return key ? t(key) : undefined
  }
  const editable = !form.pending

  return (
    <>
      {view.asksProfile ? (
        <>
          <TextField errorTestID="signin-nickname-error" label={t('signin.nickname')} icon="user" value={form.values.nickname} onChangeText={(v) => form.update('nickname', v)} editable={editable} error={errorText('nickname')} hint={t('signin.nicknameHint')} autoComplete="nickname" autoCapitalize="words" />
          <AgeChips value={form.values.ageGroup} onChange={(v: AgeGroup) => form.update('ageGroup', v)} disabled={form.pending} error={errorText('ageGroup')} />
        </>
      ) : null}
      <TextField errorTestID="signin-email-error" label={t('signin.email')} icon="mail" value={form.values.email} onChangeText={(v) => form.update('email', v)} editable={editable} error={errorText('email')} keyboardType="email-address" autoComplete="email">
        {form.errorOf('email') === 'signin.errEmailTaken' ? (
          <TextLink label={t('signin.signInInstead')} onPress={() => form.switchMode('sign-in')} style={styles.start} />
        ) : null}
      </TextField>
      <TextField
        errorTestID="signin-password-error"
        label={t('signin.password')}
        icon="lock"
        value={form.values.password}
        onChangeText={(v) => form.update('password', v)}
        editable={editable}
        error={errorText('password')}
        hint={view.asksProfile ? t('signin.passwordHint') : undefined}
        secure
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
      <Button label={t(submitKey)} onPress={() => void form.submit()} disabled={form.pending} />
    </>
  )
}

const styles = StyleSheet.create({
  title: { ...text.title, textAlign: 'center' },
  subtitle: { ...text.body, textAlign: 'center' },
  hint: text.small,
  forgot: { alignItems: 'flex-end', marginVertical: -tokens.space[2] },
  start: { alignSelf: 'flex-start' },
  switchRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: tokens.space[1] },
  notice: { padding: tokens.space[4], gap: tokens.space[1], borderRadius: tokens.radius.button, backgroundColor: tokens.color['coral-soft'] },
  noticeTitle: { ...text.strong, color: tokens.color['coral-ink'] },
  noticeBody: { ...text.body, color: tokens.color['coral-ink'] },
})
