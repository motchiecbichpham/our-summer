import { Redirect, useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { authErrorView } from '../auth/authErrors'
import { useAuth, useSession } from '../auth/useSession'
import { useI18n } from '../i18n/useI18n'
import { fontFamily } from '../theme/fonts'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../theme/tokens'
import {
  AGE_GROUPS,
  ageButtonKeys,
  safeNext,
  validateSignIn,
  type MessageKey,
  type SignInErrors,
  type SignInMode,
  type SignInValues,
} from '../shared'

type TextField = Exclude<keyof SignInValues, 'ageGroup'>

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

export default function SignInScreen() {
  const { t, lang } = useI18n()
  const session = useSession()
  const auth = useAuth()
  const router = useRouter()
  const params = useLocalSearchParams<{ mode?: string; next?: string }>()
  const next = safeNext(first(params.next), '/')

  const [mode, setMode] = useState<SignInMode>(first(params.mode) === 'sign-up' ? 'sign-up' : 'sign-in')
  const [values, setValues] = useState<SignInValues>({ nickname: '', email: '', password: '', ageGroup: '' })
  const [errors, setErrors] = useState<SignInErrors>({})
  const [serverErrors, setServerErrors] = useState<SignInErrors>({})
  const [notice, setNotice] = useState<MessageKey | null>(null)
  const [attempted, setAttempted] = useState(false)
  const [pending, setPending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const pendingRef = useRef(false)

  if (session.status === 'signed-in' && !pending) return <Redirect href={next as Href} />

  const switchMode = (to: SignInMode) => {
    setMode(to)
    setErrors({})
    setServerErrors({})
    setAttempted(false)
    setNotice(null)
  }

  const update = (field: keyof SignInValues, value: string) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    if (attempted) setErrors(validateSignIn(mode, nextValues))
    if (serverErrors[field]) setServerErrors({ ...serverErrors, [field]: undefined })
  }

  const submit = async () => {
    if (pendingRef.current) return
    const found = validateSignIn(mode, values)
    setAttempted(true)
    setErrors(found)
    setServerErrors({})
    setNotice(null)
    if (Object.keys(found).length > 0) return

    pendingRef.current = true
    setPending(true)
    try {
      if (mode === 'sign-up' && values.ageGroup) {
        await auth.signUp({
          nickname: values.nickname.trim(),
          email: values.email.trim(),
          password: values.password,
          lang,
          ageGroup: values.ageGroup,
        })
      } else {
        await auth.signIn({ email: values.email.trim(), password: values.password })
      }
      router.replace(next as Href)
    } catch (err) {
      const view = authErrorView(err)
      if (view.kind === 'field') {
        setServerErrors({ [view.field]: view.message })
      } else {
        setNotice(view.message)
        if (view.clearPassword) setValues((v) => ({ ...v, password: '' }))
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  const errorOf = (name: keyof SignInValues) => errors[name] ?? serverErrors[name]

  const fieldError = (name: keyof SignInValues) => {
    const error = errorOf(name)
    return error ? (
      <Text testID={`signin-${name}-error`} style={styles.error}>
        {t(error)}
      </Text>
    ) : null
  }

  const textField = (name: TextField, label: string, hint?: string) => {
    const isPassword = name === 'password'
    const error = errorOf(name)
    return (
      <View style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.controlRow}>
          <TextInput
            accessibilityLabel={label}
            style={[styles.input, error ? styles.inputInvalid : null]}
            value={values[name]}
            onChangeText={(text) => update(name, text)}
            secureTextEntry={isPassword && !showPassword}
            autoCapitalize={name === 'nickname' ? 'words' : 'none'}
            autoCorrect={false}
            keyboardType={name === 'email' ? 'email-address' : 'default'}
            autoComplete={
              name === 'email' ? 'email' : isPassword ? (mode === 'sign-in' ? 'current-password' : 'new-password') : 'nickname'
            }
            editable={!pending}
          />
          {isPassword && (
            <Pressable
              role="button"
              accessibilityLabel={t(showPassword ? 'signin.hide' : 'signin.show')}
              accessibilityState={{ selected: showPassword }}
              onPress={() => setShowPassword(!showPassword)}
              style={styles.toggle}
            >
              <Text style={styles.toggleText}>{t(showPassword ? 'signin.hide' : 'signin.show')}</Text>
            </Pressable>
          )}
        </View>
        {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
        {fieldError(name)}
        {error === 'signin.errEmailTaken' && (
          <Pressable role="button" onPress={() => switchMode('sign-in')}>
            <Text style={styles.link}>{t('signin.signInInstead')}</Text>
          </Pressable>
        )}
      </View>
    )
  }

  const ageField = () => (
    <View style={styles.field}>
      <Text style={styles.label}>{t('signin.age')}</Text>
      <View style={styles.ageRow}>
        {AGE_GROUPS.map((ageGroup) => {
          const selected = values.ageGroup === ageGroup
          return (
            <Pressable
              key={ageGroup}
              role="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => update('ageGroup', ageGroup)}
              style={[styles.ageChoice, selected ? styles.ageChoiceOn : null]}
            >
              <Text style={styles.ageText}>{t(ageButtonKeys[ageGroup])}</Text>
            </Pressable>
          )
        })}
      </View>
      {fieldError('ageGroup')}
    </View>
  )

  const signUp = mode === 'sign-up'
  const submitKey: MessageKey = signUp ? (pending ? 'signin.pendingUp' : 'signin.submitUp') : pending ? 'signin.pendingIn' : 'signin.submitIn'

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']} testID="signin-screen">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.tabs} role="tablist">
          {(['sign-in', 'sign-up'] as const).map((m) => (
            <Pressable
              key={m}
              role="tab"
              accessibilityState={{ selected: mode === m, disabled: pending }}
              disabled={pending}
              onPress={() => switchMode(m)}
              style={[styles.tab, mode === m ? styles.tabOn : null]}
            >
              <Text style={styles.tabText}>{t(m === 'sign-in' ? 'signin.tabSignIn' : 'signin.tabSignUp')}</Text>
            </Pressable>
          ))}
        </View>

        <Text role="heading" style={styles.title}>
          {t(signUp ? 'signin.startTitle' : 'signin.welcome')}
        </Text>
        <Text style={styles.lead}>{t(signUp ? 'signin.startBody' : 'signin.welcomeBody')}</Text>

        {signUp && textField('nickname', t('signin.nickname'), t('signin.nicknameHint'))}
        {signUp && ageField()}
        {textField('email', t('signin.email'))}
        {textField('password', t('signin.password'), signUp ? t('signin.passwordHint') : undefined)}

        {notice && (
          <View style={styles.notice} accessibilityLiveRegion="polite">
            <Text style={styles.noticeTitle}>{t(signUp ? 'signin.errTitleUp' : 'signin.errTitleIn')}</Text>
            <Text style={styles.noticeBody}>{t(notice)}</Text>
          </View>
        )}

        <Pressable role="button" onPress={() => void submit()} disabled={pending} style={[styles.submit, pending ? styles.submitOff : null]}>
          <Text style={styles.submitText}>{t(submitKey)}</Text>
        </Pressable>
        {signUp && <Text style={styles.hint}>{t('signin.privacy')}</Text>}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.bg },
  content: { padding: tokens.space[5], gap: tokens.space[3] },
  tabs: { flexDirection: 'row', gap: tokens.space[3] },
  tab: { flex: 1, minHeight: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.default, borderWidth: 1, borderColor: tokens.color.line },
  tabOn: { backgroundColor: tokens.color.green, borderColor: tokens.color['green-2'] },
  tabText: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  lead: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  field: { gap: tokens.space[2] },
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
  controlRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  input: { flex: 1, minHeight: MIN_TOUCH_TARGET, paddingHorizontal: tokens.space[3], borderRadius: tokens.radius.default, borderWidth: 1, borderColor: tokens.color['line-strong'], backgroundColor: tokens.color.raised, fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
  inputInvalid: { borderColor: tokens.color.danger },
  toggle: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', paddingHorizontal: tokens.space[2] },
  toggleText: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.muted },
  hint: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
  error: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.danger },
  link: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color.ink },
  ageRow: { flexDirection: 'row', gap: tokens.space[3] },
  ageChoice: { flex: 1, minHeight: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.default, borderWidth: 1, borderColor: tokens.color['line-strong'], backgroundColor: tokens.color.raised },
  ageChoiceOn: { backgroundColor: tokens.color.green, borderColor: tokens.color['green-2'] },
  ageText: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
  notice: { padding: tokens.space[3], gap: tokens.space[1], borderRadius: tokens.radius.default, borderWidth: 1, borderColor: tokens.color['red-tile-line'], backgroundColor: tokens.color['red-tile'] },
  noticeTitle: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color['red-ink'] },
  noticeBody: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['red-ink'] },
  submit: { minHeight: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.default, backgroundColor: tokens.color.green },
  submitOff: { opacity: DISABLED_OPACITY },
  submitText: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
})
