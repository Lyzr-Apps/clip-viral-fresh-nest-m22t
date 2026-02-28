'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FiHome, FiList, FiSettings, FiMenu, FiX, FiZap } from 'react-icons/fi'

import Dashboard from './sections/Dashboard'
import ClipReview from './sections/ClipReview'
import ExportResults from './sections/ExportResults'
import BrandSettings from './sections/BrandSettings'

// --- Agent IDs ---
const AGENT_DISCOVERY = '69a26bb4e558069e826f03b0'
const AGENT_EXPORT = '69a26bb5e558069e826f03b2'

// --- Types ---
type ScreenType = 'dashboard' | 'review' | 'export' | 'brand-settings'

interface RecentProject {
  id: string
  videoTitle: string
  videoUrl: string
  clipCount: number
  topViralScore: number
  timestamp: string
}

interface BrandingConfig {
  watermarkPosition: string
  watermarkOpacity: number
  brandColor: string
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-none text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Sidebar Nav ---
const NAV_ITEMS: { id: ScreenType; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-4 h-4" /> },
  { id: 'review', label: 'Clip Review', icon: <FiList className="w-4 h-4" /> },
  { id: 'brand-settings', label: 'Brand Settings', icon: <FiSettings className="w-4 h-4" /> },
]

// --- Main Page ---
export default function Page() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sampleMode, setSampleMode] = useState(false)

  // Agent state
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [analysisResult, setAnalysisResult] = useState<Record<string, any> | null>(null)
  const [exportResult, setExportResult] = useState<Record<string, any> | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [videoUrl, setVideoUrl] = useState('')
  const [selectedClips, setSelectedClips] = useState<string[]>([])
  const [targetPlatforms, setTargetPlatforms] = useState<string[]>(['tiktok'])
  const [brandingConfig, setBrandingConfig] = useState<BrandingConfig>({
    watermarkPosition: 'bottom-right',
    watermarkOpacity: 70,
    brandColor: '#E6DB74',
  })

  // Recent projects from localStorage
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('viralclip_recent')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setRecentProjects(parsed)
      }
    } catch {
      // ignore
    }
  }, [])

  const saveRecentProject = useCallback((data: Record<string, any>, url: string) => {
    const clips = Array.isArray(data?.clips) ? data.clips : []
    const scores = clips.map((c: any) => c?.viral_score ?? 0)
    const topScore = scores.length > 0 ? Math.max(...scores) : 0

    const project: RecentProject = {
      id: `proj_${Date.now()}`,
      videoTitle: data?.video_title ?? 'Untitled Video',
      videoUrl: url,
      clipCount: clips.length,
      topViralScore: topScore,
      timestamp: 'Just now',
    }
    const updated = [project, ...recentProjects].slice(0, 20)
    setRecentProjects(updated)
    try {
      localStorage.setItem('viralclip_recent', JSON.stringify(updated))
    } catch {
      // ignore
    }
  }, [recentProjects])

  const handleAnalyze = useCallback(async () => {
    const url = videoUrl.trim()
    if (!url) return

    setIsAnalyzing(true)
    setError(null)
    setActiveAgentId(AGENT_DISCOVERY)
    setAnalysisResult(null)
    setSelectedClips([])

    try {
      const prompt = `Analyze this YouTube video for viral clip opportunities. Video URL: ${url}. Identify the most viral-worthy moments, generate platform-optimized captions, and predict virality scores for each clip.`
      const result = await callAIAgent(prompt, AGENT_DISCOVERY)

      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          data = parseLLMJson(data)
        }
        if (!data || (typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 0)) {
          if (result.raw_response) {
            data = parseLLMJson(result.raw_response)
          }
        }
        if (data) {
          setAnalysisResult(data)
          saveRecentProject(data, url)
          setCurrentScreen('review')
        } else {
          setError('Could not parse analysis results. Please try again.')
        }
      } else {
        setError(result?.error ?? 'Analysis failed. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsAnalyzing(false)
      setActiveAgentId(null)
    }
  }, [videoUrl, saveRecentProject])

  const handleExport = useCallback(async () => {
    if (selectedClips.length === 0 || targetPlatforms.length === 0) return

    setIsExporting(true)
    setError(null)
    setActiveAgentId(AGENT_EXPORT)

    try {
      const clips = Array.isArray(analysisResult?.clips) ? analysisResult.clips : []
      const selectedData = clips.filter((c: any) => selectedClips.includes(c?.segment_id ?? ''))

      const clipDetails = selectedData.map((c: any) => ({
        segment_id: c?.segment_id,
        start_time: c?.start_time,
        end_time: c?.end_time,
        duration_seconds: c?.duration_seconds,
        description: c?.description,
      }))

      const prompt = `Export the following clips for ${targetPlatforms.join(', ')}. Clips: ${JSON.stringify(clipDetails)}. Branding config: watermark position ${brandingConfig.watermarkPosition}, opacity ${brandingConfig.watermarkOpacity}%, brand color ${brandingConfig.brandColor}. Generate platform-specific export configurations with resolution, codec, subtitle, and safe zone details.`

      const result = await callAIAgent(prompt, AGENT_EXPORT)

      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          data = parseLLMJson(data)
        }
        if (!data || (typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 0)) {
          if (result.raw_response) {
            data = parseLLMJson(result.raw_response)
          }
        }
        if (data) {
          setExportResult(data)
          setCurrentScreen('export')
        } else {
          setError('Could not parse export results. Please try again.')
        }
      } else {
        setError(result?.error ?? 'Export failed. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsExporting(false)
      setActiveAgentId(null)
    }
  }, [selectedClips, targetPlatforms, analysisResult, brandingConfig])

  const handleLoadProject = useCallback((_project: RecentProject) => {
    // When loading a recent project, we would re-analyze or restore cached data
    // For now, navigate to dashboard with the URL pre-filled
    setVideoUrl(_project.videoUrl)
  }, [])

  const handleDeleteProject = useCallback((id: string) => {
    const updated = recentProjects.filter((p) => p.id !== id)
    setRecentProjects(updated)
    try {
      localStorage.setItem('viralclip_recent', JSON.stringify(updated))
    } catch {
      // ignore
    }
  }, [recentProjects])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <aside
          className={`${sidebarOpen ? 'w-56' : 'w-0 overflow-hidden'} transition-all duration-200 border-r border-sidebar-border bg-sidebar-background flex flex-col shrink-0`}
          style={{ backgroundColor: 'hsl(var(--sidebar-background))' }}
        >
          <div className="p-4 flex items-center gap-2 border-b border-sidebar-border">
            <FiZap className="w-5 h-5 text-primary" />
            <span className="font-bold text-sm tracking-tight">ViralClip AI</span>
          </div>

          <nav className="flex-1 p-2 space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentScreen(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors rounded-none ${currentScreen === item.id ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50'}`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          {/* Agent Status */}
          <div className="p-3 border-t border-sidebar-border">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2 font-semibold">Agents</p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${activeAgentId === AGENT_DISCOVERY ? 'bg-accent animate-pulse' : 'bg-muted-foreground/40'}`} />
                <span className="text-xs text-sidebar-foreground/70">Clip Discovery</span>
                {activeAgentId === AGENT_DISCOVERY && <Badge variant="outline" className="rounded-none text-[10px] h-4 px-1 ml-auto animate-pulse">Active</Badge>}
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${activeAgentId === AGENT_EXPORT ? 'bg-accent animate-pulse' : 'bg-muted-foreground/40'}`} />
                <span className="text-xs text-sidebar-foreground/70">Clip Export</span>
                {activeAgentId === AGENT_EXPORT && <Badge variant="outline" className="rounded-none text-[10px] h-4 px-1 ml-auto animate-pulse">Active</Badge>}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Top Bar */}
          <header className="h-11 border-b border-border flex items-center justify-between px-4 shrink-0 bg-card">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="rounded-none h-7 w-7 p-0" onClick={() => setSidebarOpen(!sidebarOpen)}>
                {sidebarOpen ? <FiX className="w-4 h-4" /> : <FiMenu className="w-4 h-4" />}
              </Button>
              <Separator orientation="vertical" className="h-4" />
              <span className="text-xs text-muted-foreground font-mono capitalize">{currentScreen.replace('-', ' ')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={sampleMode}
                onCheckedChange={setSampleMode}
                className="rounded-none"
              />
            </div>
          </header>

          {/* Screen Content */}
          <div className="flex-1 overflow-y-auto">
            {currentScreen === 'dashboard' && (
              <Dashboard
                videoUrl={videoUrl}
                setVideoUrl={setVideoUrl}
                isAnalyzing={isAnalyzing}
                onAnalyze={handleAnalyze}
                recentProjects={recentProjects}
                onLoadProject={handleLoadProject}
                onDeleteProject={handleDeleteProject}
                error={error}
                sampleMode={sampleMode}
              />
            )}

            {currentScreen === 'review' && (
              <ClipReview
                analysisResult={analysisResult}
                selectedClips={selectedClips}
                setSelectedClips={setSelectedClips}
                targetPlatforms={targetPlatforms}
                setTargetPlatforms={setTargetPlatforms}
                onExport={handleExport}
                onBack={() => setCurrentScreen('dashboard')}
                isExporting={isExporting}
                sampleMode={sampleMode}
              />
            )}

            {currentScreen === 'export' && (
              <ExportResults
                exportResult={exportResult}
                onBack={() => setCurrentScreen('review')}
                onBackToDashboard={() => {
                  setCurrentScreen('dashboard')
                  setAnalysisResult(null)
                  setExportResult(null)
                  setSelectedClips([])
                  setVideoUrl('')
                }}
                sampleMode={sampleMode}
              />
            )}

            {currentScreen === 'brand-settings' && (
              <BrandSettings
                brandingConfig={brandingConfig}
                setBrandingConfig={setBrandingConfig}
                sampleMode={sampleMode}
              />
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
