import Button from '../ui/Button.tsx'
import { TAXONOMY_STEP } from './taxonomyStep.ts'

type ShowMoreProps = {
  shown: number
  total: number
  onMore: () => void
  className?: string
}

export default function ShowMore({ shown, total, onMore, className = '' }: ShowMoreProps) {
  const left = total - shown
  if (left <= 0) return null

  return (
    <Button size="sm" icon="expand_more" onClick={onMore} className={className}>
      კიდევ {Math.min(left, TAXONOMY_STEP)} (დარჩა {left})
    </Button>
  )
}
