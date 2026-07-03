import {
  renderFingeringSvg,
  type FingeringState,
  type FingeringVisualSpec
} from '@/lib/fingering'

export type FingeringDiagramProps = {
  state: FingeringState
  visualSpec: FingeringVisualSpec
  className?: string
  title?: string
  desc?: string
}

export function FingeringDiagram({
  state,
  visualSpec,
  className,
  title,
  desc
}: FingeringDiagramProps) {
  const svg = renderFingeringSvg({
    state,
    visualSpec,
    options: {
      className,
      title,
      desc
    }
  })

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
