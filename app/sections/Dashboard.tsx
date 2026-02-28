'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiPlay, FiClock, FiTrendingUp, FiLink, FiTrash2, FiVideo } from 'react-icons/fi'

interface RecentProject {
  id: string
  videoTitle: string
  videoUrl: string
  clipCount: number
  topViralScore: number
  timestamp: string
}

interface DashboardProps {
  videoUrl: string
  setVideoUrl: (url: string) => void
  isAnalyzing: boolean
  onAnalyze: () => void
  recentProjects: RecentProject[]
  onLoadProject: (project: RecentProject) => void
  onDeleteProject: (id: string) => void
  error: string | null
  sampleMode: boolean
}

const SAMPLE_PROJECTS: RecentProject[] = [
  { id: 's1', videoTitle: 'How I Built a $1M Business in 90 Days', videoUrl: 'https://youtube.com/watch?v=abc123', clipCount: 8, topViralScore: 94, timestamp: '2 hours ago' },
  { id: 's2', videoTitle: 'The Psychology of Viral Content', videoUrl: 'https://youtube.com/watch?v=def456', clipCount: 12, topViralScore: 87, timestamp: '1 day ago' },
  { id: 's3', videoTitle: 'React vs Vue in 2025 - The Real Truth', videoUrl: 'https://youtube.com/watch?v=ghi789', clipCount: 6, topViralScore: 78, timestamp: '3 days ago' },
]

function getScoreColor(score: number): string {
  if (score >= 80) return 'bg-accent text-accent-foreground'
  if (score >= 60) return 'bg-primary text-primary-foreground'
  if (score >= 40) return 'bg-orange-500 text-white'
  return 'bg-destructive text-destructive-foreground'
}

export default function Dashboard({
  videoUrl,
  setVideoUrl,
  isAnalyzing,
  onAnalyze,
  recentProjects,
  onLoadProject,
  onDeleteProject,
  error,
  sampleMode,
}: DashboardProps) {
  const displayProjects = sampleMode ? SAMPLE_PROJECTS : recentProjects

  return (
    <div className="flex flex-col gap-6 p-6 max-w-4xl mx-auto w-full">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Analyze YouTube videos to discover viral clip opportunities</p>
      </div>

      <Card className="border-border rounded-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FiLink className="w-4 h-4 text-primary" />
            Analyze Video
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Paste YouTube URL (e.g. https://youtube.com/watch?v=...)"
              value={sampleMode ? 'https://youtube.com/watch?v=dQw4w9WgXcQ' : videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="flex-1 rounded-none bg-secondary border-border font-mono text-sm"
              disabled={isAnalyzing}
            />
            <Button
              onClick={onAnalyze}
              disabled={isAnalyzing || (!sampleMode && !videoUrl.trim())}
              className="rounded-none px-6 font-semibold"
            >
              {isAnalyzing ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  Analyzing...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <FiPlay className="w-4 h-4" />
                  Analyze
                </span>
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Supports single URLs or comma-separated URLs for batch analysis
          </p>
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-none">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {isAnalyzing && (
        <Card className="border-border rounded-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              Processing Video
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Skeleton className="h-5 w-3/4 rounded-none" />
              <Skeleton className="h-4 w-1/2 rounded-none" />
              <div className="grid grid-cols-3 gap-3 mt-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 rounded-none" />
                ))}
              </div>
              <Skeleton className="h-4 w-2/3 rounded-none" />
            </div>
            <p className="text-xs text-muted-foreground animate-pulse">
              Scanning for viral moments, analyzing engagement patterns, and generating captions...
            </p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
            <FiClock className="w-4 h-4 text-muted-foreground" />
            Recent Projects
          </h2>
          {displayProjects.length > 0 && (
            <Badge variant="secondary" className="rounded-none font-mono text-xs">
              {displayProjects.length}
            </Badge>
          )}
        </div>

        {displayProjects.length === 0 ? (
          <Card className="border-border rounded-none border-dashed">
            <CardContent className="py-12 text-center">
              <FiVideo className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Paste your first YouTube URL to get started</p>
              <p className="text-xs text-muted-foreground mt-1">Your analyzed videos will appear here</p>
            </CardContent>
          </Card>
        ) : (
          <ScrollArea className="max-h-[400px]">
            <div className="space-y-2">
              {displayProjects.map((project) => (
                <Card
                  key={project.id}
                  className="border-border rounded-none cursor-pointer transition-colors hover:bg-secondary/50"
                  onClick={() => onLoadProject(project)}
                >
                  <CardContent className="py-3 px-4 flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{project.videoTitle}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground font-mono">{project.clipCount} clips</span>
                        <span className="text-xs text-muted-foreground">{project.timestamp}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge className={`rounded-none font-mono text-xs ${getScoreColor(project.topViralScore)}`}>
                        <FiTrendingUp className="w-3 h-3 mr-1" />
                        {project.topViralScore}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-none h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                        onClick={(e) => { e.stopPropagation(); onDeleteProject(project.id); }}
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  )
}
