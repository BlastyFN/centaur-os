import { ResponsiveLine } from '@nivo/line'
import { useNivoTheme, prefersReducedMotion } from './nivoTheme'

function CompletionTrend({ data }) {
  const { theme, chartColors, accent } = useNivoTheme()
  const animate = !prefersReducedMotion()

  return (
    <ResponsiveLine
      data={data}
      theme={theme}
      margin={{ top: 16, right: 24, bottom: 48, left: 48 }}
      xScale={{ type: 'point' }}
      yScale={{ type: 'linear', min: 0, max: 100, stacked: false }}
      axisBottom={{
        tickRotation: -35,
        legend: 'Semana',
        legendOffset: 40,
        legendPosition: 'middle',
      }}
      axisLeft={{
        legend: '% cumplimiento',
        legendOffset: -40,
        legendPosition: 'middle',
        format: (value) => `${value}%`,
      }}
      colors={chartColors}
      lineWidth={2}
      pointSize={6}
      pointColor={{ theme: 'background' }}
      pointBorderWidth={2}
      pointBorderColor={{ from: 'serieColor' }}
      enableGridX={false}
      useMesh
      animate={animate}
      enableSlices="x"
      sliceTooltip={({ slice }) => (
        <div
          style={{
            background: theme.tooltip?.container?.background,
            border: theme.tooltip?.container?.border,
            borderRadius: 8,
            padding: '8px 12px',
            fontSize: 12,
          }}
        >
          <strong>{slice.points[0]?.data.xFormatted}</strong>
          <br />
          {slice.points[0]?.data.yFormatted}% cumplimiento
        </div>
      )}
      defs={[
        {
          id: 'gradient',
          type: 'linearGradient',
          colors: [
            { offset: 0, color: accent, opacity: 0.35 },
            { offset: 100, color: accent, opacity: 0 },
          ],
        },
      ]}
      fill={[{ match: '*', id: 'gradient' }]}
      enableArea
    />
  )
}

export default CompletionTrend
