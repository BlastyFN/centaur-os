import { ResponsiveBar } from '@nivo/bar'
import { useNivoTheme, prefersReducedMotion } from './nivoTheme'

function HabitRanking({ data, indexBy = 'habit' }) {
  const { theme, chartColors } = useNivoTheme()
  const animate = !prefersReducedMotion()

  return (
    <ResponsiveBar
      data={data}
      keys={['cumplimientos']}
      indexBy={indexBy}
      theme={theme}
      margin={{ top: 8, right: 24, bottom: 48, left: 120 }}
      padding={0.35}
      layout="horizontal"
      colors={chartColors}
      borderRadius={3}
      axisBottom={{
        legend: 'Cumplimientos',
        legendOffset: 36,
        legendPosition: 'middle',
      }}
      axisLeft={{
        tickSize: 0,
        tickPadding: 8,
      }}
      enableGridY={false}
      labelSkipWidth={12}
      labelSkipHeight={12}
      labelTextColor={{ from: 'color', modifiers: [['darker', 2.2]] }}
      animate={animate}
      tooltip={({ indexValue, value, color }) => (
        <div
          style={{
            background: theme.tooltip?.container?.background,
            border: theme.tooltip?.container?.border,
            borderRadius: 8,
            padding: '8px 12px',
            fontSize: 12,
          }}
        >
          <strong>{indexValue}</strong>
          <br />
          {value} cumplimiento{value === 1 ? '' : 's'}
          <span
            style={{
              display: 'inline-block',
              width: 10,
              height: 10,
              borderRadius: 2,
              background: color,
              marginLeft: 8,
              verticalAlign: 'middle',
            }}
          />
        </div>
      )}
    />
  )
}

export default HabitRanking
