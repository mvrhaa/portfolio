import { strings } from '@/strings'
import { DemoUnavailable } from './DemoHost'
import { components, type DemoComponents } from './demoComponents'
import type { DemoProps } from './types'

type ComponentDemoHostProps = DemoProps<'component'> & {
  /** the components by entry: tests pass their own */
  from?: DemoComponents
}

/**
 * A small interactive piece of a project, written as a React component in
 * src/demos/components/<entry>.tsx and run inside the site.
 */
export default function ComponentDemo({
  demo,
  active,
  from = components,
}: ComponentDemoHostProps) {
  const Demo = Object.hasOwn(from, demo.entry) ? from[demo.entry] : undefined
  if (!Demo) return <DemoUnavailable reason={strings.demo.reasons.missing} />
  return <Demo active={active} />
}
