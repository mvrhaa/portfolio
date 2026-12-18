import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

/** What a demo component in src/demos/components/ is given. */
export type ComponentDemoProps = { active: boolean }

export type DemoComponents = Record<
  string,
  LazyExoticComponent<ComponentType<ComponentDemoProps>>
>

type Modules = Record<
  string,
  () => Promise<{ default: ComponentType<ComponentDemoProps> }>
>

/** Makes every file a lazy component, by its entry: its name without .tsx. */
export function demoComponents(modules: Modules): DemoComponents {
  return Object.fromEntries(
    Object.entries(modules).map(([path, load]) => [
      path.replace(/^.*\//, '').replace(/\.tsx$/, ''),
      lazy(load),
    ]),
  )
}

// every component is its own chunk, loaded only when its demo runs
export const components = demoComponents(
  import.meta.glob<{ default: ComponentType<ComponentDemoProps> }>([
    './components/*.tsx',
    '!./components/*.test.tsx',
  ]),
)
