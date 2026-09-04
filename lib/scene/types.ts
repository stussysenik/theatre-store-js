/**
 * Scene data model.
 * A scene is fully described by an immutable config — rendering is a pure
 * function of (config, time). No hidden state, no mutation of the source.
 */

export type SceneKind
  = | 'flowfield'
    | 'particles'
    | 'waves'
    | 'tiling'
    | 'orbit'
    | 'noise'

export type B2BUseCase
  = | 'saas-hero'
    | 'fintech-telemetry'
    | 'ai-compute'
    | 'enterprise-dash'
    | 'brand-stage'

export interface B2BUseCaseInfo {
  id: B2BUseCase
  label: string
  tagline: string
  description: string
  icon: string
}

export const B2B_USE_CASES: B2BUseCaseInfo[] = [
  {
    id: 'saas-hero',
    label: 'SaaS Hero & Landing',
    tagline: 'High-converting ambient hero canvases',
    description: 'Subtle, high-contrast motion for developer tools, SaaS headers, and landing page backdrops.',
    icon: '⚡',
  },
  {
    id: 'fintech-telemetry',
    label: 'Fintech & Telemetry',
    tagline: 'Realtime transaction & signal flows',
    description: 'Dynamic waveforms and particle streams for high-frequency trading, banking, and real-time metric monitors.',
    icon: '📈',
  },
  {
    id: 'ai-compute',
    label: 'AI & Cloud Infrastructure',
    tagline: 'Neural swarms & distributed cluster meshes',
    description: 'Connected node systems and tensor wave simulations for AI labs, GPU cloud, and agent orchestration.',
    icon: '🧠',
  },
  {
    id: 'enterprise-dash',
    label: 'Enterprise Dashboards',
    tagline: 'Pipeline visualizers & waiting states',
    description: 'Hypnotic geometric grids and processing state canvases for data pipelines and executive dashboards.',
    icon: '📊',
  },
  {
    id: 'brand-stage',
    label: 'Keynotes & Brand Stage',
    tagline: 'High-impact conference screen visuals',
    description: 'Cinematic, ultra-smooth backdrops for keynote presentations, product reveals, and pitch decks.',
    icon: '🎬',
  },
]

export const B2B_USE_CASE_MAP: Record<B2BUseCase, B2BUseCaseInfo> = Object.fromEntries(
  B2B_USE_CASES.map(u => [u.id, u]),
) as Record<B2BUseCase, B2BUseCaseInfo>

export interface SceneConfig {
  id: string
  title: string
  kind: SceneKind
  /** deterministic seed — same seed + same config === same frames */
  seed: number
  /** hex colors, index 0 is typically the darkest / primary */
  palette: string[]
  background: string
  /** kind-specific numeric knobs (counts, speeds, scales, etc.) */
  params: Record<string, number>
  /** the prompt that produced it, if AI-generated */
  prompt?: string
  description?: string
  author?: string
  tags?: string[]
  /** B2B application category */
  useCase?: B2BUseCase
  /** Concrete industry & architectural placement */
  recommendedPlacement?: string
  /** License & commercial delivery metadata */
  price?: number
  bundleKb?: number
  fps?: number
  headlineDemo?: string
}

export const SCENE_KINDS: SceneKind[] = [
  'flowfield',
  'particles',
  'waves',
  'tiling',
  'orbit',
  'noise',
]

export const KIND_LABELS: Record<SceneKind, string> = {
  flowfield: 'flow field',
  particles: 'particle system',
  waves: 'wave interference',
  tiling: 'geometric tiling',
  orbit: 'orbital bodies',
  noise: 'noise terrain',
}

/** Default params per kind, used when generating or filling gaps. */
export const KIND_DEFAULTS: Record<SceneKind, Record<string, number>> = {
  flowfield: { count: 1200, scale: 22, speed: 1.0, curl: 1.0 },
  particles: { count: 600, size: 1.4, speed: 1.0, swirl: 0.6 },
  waves: { layers: 5, amplitude: 40, frequency: 1.0, speed: 1.0 },
  tiling: { divisions: 8, complexity: 3, rotation: 0.25, speed: 0.4 },
  orbit: { bodies: 7, size: 6, speed: 0.7, trails: 0.85 },
  noise: { octaves: 5, scale: 3.0, speed: 0.5, warp: 0.6 },
}
