import { ResponsiveCalendar } from '@nivo/calendar'
import { useNivoTheme, prefersReducedMotion } from './nivoTheme'

function CompletionCalendar({ data, from, to }) {
  const { theme, calendarColors, surface, border, textMuted } = useNivoTheme()
  const animate = !prefersReducedMotion()

  return (
    <ResponsiveCalendar
      data={data}
      from={from}
      to={to}
      emptyColor={surface}
      colors={calendarColors}
      margin={{ top: 16, right: 16, bottom: 16, left: 16 }}
      yearSpacing={32}
      monthBorderColor={border}
      monthBorderWidth={1}
      dayBorderWidth={1}
      dayBorderColor={border}
      theme={theme}
      animate={animate}
      legends={[
        {
          anchor: 'bottom-right',
          direction: 'row',
          translateY: 36,
          itemCount: 4,
          itemWidth: 42,
          itemHeight: 36,
          itemsSpacing: 14,
          itemDirection: 'right-to-left',
          itemTextColor: textMuted,
          symbolSize: 14,
        },
      ]}
      tooltip={({ day, value, color }) => (
        <div
          style={{
            background: surface,
            border: `1px solid ${border}`,
            borderRadius: 8,
            padding: '8px 12px',
            fontSize: 12,
          }}
        >
          <strong>{day}</strong>
          <br />
          {value === 0 ? 'Sin cumplimientos' : `${value} cumplimiento${value === 1 ? '' : 's'}`}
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

export default CompletionCalendar
