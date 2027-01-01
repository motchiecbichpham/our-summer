import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { amountText, splitMaterials, type ExperimentDetailMaterial } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Grid } from '../layout'
import { SvgImage } from '../ui'

const COLUMNS = 3
const PICTURE_SIZE = 62

/** "What you need": the ingredients, then the equipment, each with its own picture, name and amount. */
export function MaterialsList({ materials }: { materials: ExperimentDetailMaterial[] }) {
  const { t, lang } = useI18n()
  const { ingredients, equipment } = splitMaterials(materials)
  return (
    <View role="list">
      <Grid columns={COLUMNS}>
        {[...ingredients, ...equipment].map((m) => {
          const amount = amountText(m, t, lang)
          return (
            <View key={m.slug} role="listitem" style={styles.tile}>
              {m.images[0] ? <SvgImage url={m.images[0].url} size={PICTURE_SIZE} /> : null}
              <Text style={styles.name}>{m.name}</Text>
              {amount ? <Text style={styles.amount}>{amount}</Text> : null}
            </View>
          )
        })}
      </Grid>
    </View>
  )
}

const styles = StyleSheet.create({
  tile: { flexGrow: 1, alignItems: 'center', gap: 2, paddingVertical: tokens.space[3], paddingHorizontal: tokens.space[1], borderRadius: tokens.radius.button, backgroundColor: tokens.color.surface },
  name: { ...text.smallStrong, textAlign: 'center' },
  amount: { ...text.small, textAlign: 'center' },
})
