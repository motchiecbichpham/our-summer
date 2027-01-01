import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2/700Bold'
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold'
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold'
import { useFonts } from 'expo-font'

/** Baloo 2 for titles and buttons, Nunito for everything else. Both have the Vietnamese letters. */
export const fontFamily = {
  title: 'Baloo2_700Bold',
  body: 'Nunito_600SemiBold',
  strong: 'Nunito_800ExtraBold',
} as const

/** Loads the font files; `[loaded, error]` as returned by expo-font. */
export function useAppFonts() {
  return useFonts({ Baloo2_700Bold, Nunito_600SemiBold, Nunito_800ExtraBold })
}
