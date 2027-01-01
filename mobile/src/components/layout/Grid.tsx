import { Children, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { tokens } from '../../theme/tokens'

/** The items in rows of `columns`; the last row is filled up with empty cells, so every card keeps its column's width. */
export function inRows<T>(items: readonly T[], columns: number): T[][] {
  const rows = Math.ceil(items.length / columns)
  return Array.from({ length: rows }, (_, row) => items.slice(row * columns, (row + 1) * columns))
}

/** Cards in equal columns; the cards of a row are as high as each other. */
export function Grid({ columns, children, testID }: { columns: number; children: ReactNode; testID?: string }) {
  return (
    <View testID={testID} style={styles.grid}>
      {inRows(Children.toArray(children), columns).map((row, index) => (
        <View key={index} style={styles.row}>
          {Array.from({ length: columns }, (_, column) => (
            <View key={column} style={styles.cell}>
              {row[column]}
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: { gap: tokens.space[3] },
  row: { flexDirection: 'row', gap: tokens.space[3] },
  cell: { flex: 1 },
})
