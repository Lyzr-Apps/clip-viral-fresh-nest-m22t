'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { FiChevronDown, FiChevronUp, FiCopy, FiArrowLeft, FiDownload, FiHash, FiUsers, FiAlertTriangle } from 'react-icons/fi'
import { BsTiktok, BsYoutube, BsInstagram } from 'react-icons/bs'

interface ClipData {
  rank?: number
  segment_id?: string
  start_time?: string
  end_time?: string
  duration_seconds?: number
  key_quote?: string
  description?: string
  viral_score?: number
  hook_strength?: number
  emotional_resonance?: number
  shareability?: number
  trend_alignment?: number
  score_reasoning?: string
  best_platform?: string
  tiktok_caption?: string
  youtube_shorts_caption?: string
  instagram_reels_caption?: string
  subtitle_text?: string
  hook_line?: string
  hashtags?: string[]
  call_to_action?: string
  content_type?: string
  risk_factors?: string
  audience_demographic?: string
}

interface AnalysisResult {
  video_title?: string
  video_url?: string
  total_clips_found?: number
  average_viral_score?: number
  clips?: ClipData[]
  top_recommendations?: string
  analysis_summary?: string
}

interface ClipReviewProps {
  analysisResult: AnalysisResult | null
  selectedClips: string[]
  setSelectedClips: (clips: string[]) => void
  targetPlatforms: string[]
  setTargetPlatforms: (platforms: string[]) => void
  onExport: () => void
  onBack: () => void
  isExporting: boolean
  sampleMode: boolean
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'bg-accent text-accent-foreground'
  if (score >= 60) return 'bg-primary text-primary-foreground'
  if (score >= 40) return 'bg-orange-500 text-white'
  return 'bg-destructive text-destructive-foreground'
}

function getScoreBorderColor(score: number): string {
  if (score >= 80) return 'border-l-green-500'
  if (score >= 60) return 'border-l-yellow-400'
  if (score >= 40) return 'border-l-orange-500'
  return 'border-l-red-500'
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

const SAMPLE_DATA: AnalysisResult = {
  video_title: 'How I Built a $1M Business in 90 Days',
  video_url: 'https://youtube.com/watch?v=abc123',
  total_clips_found: 5,
  average_viral_score: 82,
  clips: [
    { rank: 1, segment_id: 'seg_001', start_time: '02:15', end_time: '02:58', duration_seconds: 43, key_quote: 'The moment I realized money was just a side effect of solving real problems...', description: 'Founder shares pivotal mindset shift about value creation', viral_score: 94, hook_strength: 92, emotional_resonance: 88, shareability: 96, trend_alignment: 90, score_reasoning: 'Strong emotional hook combined with relatable entrepreneurial narrative. High shareability due to aspirational content.', best_platform: 'TikTok', tiktok_caption: 'The mindset shift that changed everything', youtube_shorts_caption: 'How I stopped chasing money and started creating value', instagram_reels_caption: 'This is what they don\'t teach you in business school', subtitle_text: 'The moment I realized money was just a side effect...', hook_line: 'Nobody told me this about building a business...', hashtags: ['#entrepreneur', '#mindset', '#startup', '#business', '#success'], call_to_action: 'Follow for more startup insights', content_type: 'Inspirational/Motivational', risk_factors: 'None - universally appealing content', audience_demographic: '25-40, aspiring entrepreneurs' },
    { rank: 2, segment_id: 'seg_002', start_time: '08:42', end_time: '09:15', duration_seconds: 33, key_quote: 'I fired my entire team and rehired only 3 people. Revenue went up 400%.', description: 'Controversial take on team optimization and lean operations', viral_score: 89, hook_strength: 95, emotional_resonance: 72, shareability: 93, trend_alignment: 85, score_reasoning: 'Highly provocative statement drives engagement through controversy. Strong debate potential.', best_platform: 'YouTube Shorts', tiktok_caption: 'Why I fired everyone (and what happened next)', youtube_shorts_caption: 'I fired my team. Revenue went UP.', instagram_reels_caption: 'The hardest business decision I ever made', subtitle_text: 'I fired my entire team...', hook_line: 'What happened when I fired everyone...', hashtags: ['#business', '#entrepreneur', '#leadership', '#controversy', '#growthhack'], call_to_action: 'Subscribe for brutal business truths', content_type: 'Controversial/Debate', risk_factors: 'May receive backlash for seeming callous toward employees', audience_demographic: '22-35, business-minded professionals' },
    { rank: 3, segment_id: 'seg_003', start_time: '14:30', end_time: '15:12', duration_seconds: 42, key_quote: 'Here is my exact morning routine that generates $30K per day.', description: 'Actionable daily routine breakdown with specific revenue claims', viral_score: 85, hook_strength: 88, emotional_resonance: 65, shareability: 90, trend_alignment: 92, score_reasoning: 'High trend alignment with productivity content. Specific numbers add credibility.', best_platform: 'TikTok', tiktok_caption: 'My $30K/day morning routine', youtube_shorts_caption: 'This routine makes me $30K every single day', instagram_reels_caption: 'Copy this morning routine for max productivity', subtitle_text: 'Here is my exact morning routine...', hook_line: 'This 5-step morning routine makes me $30K per day', hashtags: ['#morningroutine', '#productivity', '#success', '#hustle', '#routine'], call_to_action: 'Save this for later', content_type: 'How-To/Tutorial', risk_factors: 'Revenue claims may seem exaggerated', audience_demographic: '18-30, productivity enthusiasts' },
  ],
  top_recommendations: 'Focus on clips seg_001 and seg_002 for maximum virality. The emotional hook in seg_001 performs well across all platforms. Consider posting seg_002 as a debate-starter on Twitter/X alongside TikTok.',
  analysis_summary: 'This video contains strong viral potential with 3 high-scoring clips (85+). The content mixes emotional storytelling with controversial takes, a proven formula for engagement.',
}

function PlatformToggle({ platforms, setPlatforms }: { platforms: string[]; setPlatforms: (p: string[]) => void }) {
  const togglePlatform = (platform: string) => {
    if (platforms.includes(platform)) {
      setPlatforms(platforms.filter((p) => p !== platform))
    } else {
      setPlatforms([...platforms, platform])
    }
  }
  return (
    <div className="flex gap-2">
      {[
        { id: 'tiktok', label: 'TikTok', icon: <BsTiktok className="w-3.5 h-3.5" /> },
        { id: 'youtube_shorts', label: 'Shorts', icon: <BsYoutube className="w-3.5 h-3.5" /> },
        { id: 'instagram_reels', label: 'Reels', icon: <BsInstagram className="w-3.5 h-3.5" /> },
      ].map((p) => (
        <Button
          key={p.id}
          variant={platforms.includes(p.id) ? 'default' : 'secondary'}
          size="sm"
          className="rounded-none text-xs gap-1.5"
          onClick={() => togglePlatform(p.id)}
        >
          {p.icon} {p.label}
        </Button>
      ))}
    </div>
  )
}

export default function ClipReview({
  analysisResult,
  selectedClips,
  setSelectedClips,
  targetPlatforms,
  setTargetPlatforms,
  onExport,
  onBack,
  isExporting,
  sampleMode,
}: ClipReviewProps) {
  const [expandedClips, setExpandedClips] = useState<string[]>([])
  const data = sampleMode ? SAMPLE_DATA : analysisResult
  const clips = Array.isArray(data?.clips) ? data.clips : []

  const toggleClipSelection = (segId: string) => {
    if (selectedClips.includes(segId)) {
      setSelectedClips(selectedClips.filter((s) => s !== segId))
    } else {
      setSelectedClips([...selectedClips, segId])
    }
  }

  const toggleExpanded = (segId: string) => {
    if (expandedClips.includes(segId)) {
      setExpandedClips(expandedClips.filter((s) => s !== segId))
    } else {
      setExpandedClips([...expandedClips, segId])
    }
  }

  const selectAll = () => {
    const allIds = clips.map((c) => c.segment_id ?? '').filter(Boolean)
    setSelectedClips(allIds)
  }

  return (
    <div className="flex flex-col gap-4 p-6 w-full max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="rounded-none" onClick={onBack}>
          <FiArrowLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        <Separator orientation="vertical" className="h-5" />
        <h1 className="text-lg font-bold truncate">{data?.video_title ?? 'Video Analysis'}</h1>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="rounded-none border-border">
          <CardContent className="py-3 px-4 text-center">
            <p className="text-2xl font-bold font-mono text-primary">{data?.total_clips_found ?? clips.length}</p>
            <p className="text-xs text-muted-foreground">Clips Found</p>
          </CardContent>
        </Card>
        <Card className="rounded-none border-border">
          <CardContent className="py-3 px-4 text-center">
            <p className="text-2xl font-bold font-mono text-accent">{data?.average_viral_score ?? 0}</p>
            <p className="text-xs text-muted-foreground">Avg Viral Score</p>
          </CardContent>
        </Card>
        <Card className="rounded-none border-border">
          <CardContent className="py-3 px-4 text-center">
            <p className="text-2xl font-bold font-mono text-foreground">{selectedClips.length}</p>
            <p className="text-xs text-muted-foreground">Selected</p>
          </CardContent>
        </Card>
      </div>

      {(data?.analysis_summary || data?.top_recommendations) && (
        <Card className="rounded-none border-border">
          <CardContent className="py-3 px-4 space-y-2">
            {data?.analysis_summary && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Summary</p>
                {renderMarkdown(data.analysis_summary)}
              </div>
            )}
            {data?.top_recommendations && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Recommendations</p>
                {renderMarkdown(data.top_recommendations)}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold">Clip Candidates</h2>
          <Button variant="outline" size="sm" className="rounded-none text-xs" onClick={selectAll}>Select All</Button>
        </div>
        <PlatformToggle platforms={targetPlatforms} setPlatforms={setTargetPlatforms} />
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-3">
          {clips.map((clip) => {
            const segId = clip.segment_id ?? `clip-${clip.rank ?? 0}`
            const isSelected = selectedClips.includes(segId)
            const isExpanded = expandedClips.includes(segId)
            const score = clip.viral_score ?? 0

            return (
              <Collapsible key={segId} open={isExpanded} onOpenChange={() => toggleExpanded(segId)}>
                <Card className={`rounded-none border-border border-l-4 ${getScoreBorderColor(score)} transition-colors ${isSelected ? 'bg-secondary/50' : ''}`}>
                  <CardContent className="py-3 px-4">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleClipSelection(segId)}
                        className="mt-1 rounded-none"
                      />
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-muted-foreground">#{clip.rank ?? '-'}</span>
                            <span className="text-xs font-mono text-accent">{clip.start_time ?? '0:00'} - {clip.end_time ?? '0:00'}</span>
                            <span className="text-xs font-mono text-muted-foreground">({clip.duration_seconds ?? 0}s)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`rounded-none font-mono text-xs ${getScoreColor(score)}`}>{score}</Badge>
                            {clip.best_platform && <Badge variant="outline" className="rounded-none text-xs">{clip.best_platform}</Badge>}
                          </div>
                        </div>

                        {clip.key_quote && (
                          <p className="text-sm italic text-foreground/80 border-l-2 border-primary/40 pl-3">
                            &ldquo;{clip.key_quote}&rdquo;
                          </p>
                        )}

                        {clip.description && <p className="text-xs text-muted-foreground">{clip.description}</p>}

                        <div className="flex items-center gap-2 flex-wrap">
                          {clip.content_type && <Badge variant="secondary" className="rounded-none text-xs">{clip.content_type}</Badge>}
                          {Array.isArray(clip.hashtags) && clip.hashtags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="text-xs font-mono text-accent">{tag}</span>
                          ))}
                        </div>

                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="rounded-none text-xs h-6 px-2 text-muted-foreground">
                            {isExpanded ? <FiChevronUp className="w-3 h-3 mr-1" /> : <FiChevronDown className="w-3 h-3 mr-1" />}
                            {isExpanded ? 'Less' : 'More Details'}
                          </Button>
                        </CollapsibleTrigger>
                      </div>
                    </div>

                    <CollapsibleContent>
                      <Separator className="my-3" />
                      <div className="space-y-4 pl-8">
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Score Breakdown</p>
                          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                            {[
                              { label: 'Hook Strength', value: clip.hook_strength ?? 0 },
                              { label: 'Emotional Resonance', value: clip.emotional_resonance ?? 0 },
                              { label: 'Shareability', value: clip.shareability ?? 0 },
                              { label: 'Trend Alignment', value: clip.trend_alignment ?? 0 },
                            ].map((metric) => (
                              <div key={metric.label} className="space-y-1">
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">{metric.label}</span>
                                  <span className="font-mono">{metric.value}</span>
                                </div>
                                <Progress value={metric.value} className="h-1.5 rounded-none" />
                              </div>
                            ))}
                          </div>
                        </div>

                        {clip.score_reasoning && (
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Score Reasoning</p>
                            <p className="text-sm text-foreground/80">{clip.score_reasoning}</p>
                          </div>
                        )}

                        <div className="space-y-2">
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Platform Captions</p>
                          {clip.tiktok_caption && (
                            <div className="flex items-start gap-2 p-2 bg-secondary/50">
                              <BsTiktok className="w-3.5 h-3.5 mt-0.5 text-muted-foreground shrink-0" />
                              <p className="text-xs flex-1">{clip.tiktok_caption}</p>
                              <FiCopy className="w-3 h-3 text-muted-foreground shrink-0 cursor-pointer hover:text-foreground" />
                            </div>
                          )}
                          {clip.youtube_shorts_caption && (
                            <div className="flex items-start gap-2 p-2 bg-secondary/50">
                              <BsYoutube className="w-3.5 h-3.5 mt-0.5 text-muted-foreground shrink-0" />
                              <p className="text-xs flex-1">{clip.youtube_shorts_caption}</p>
                              <FiCopy className="w-3 h-3 text-muted-foreground shrink-0 cursor-pointer hover:text-foreground" />
                            </div>
                          )}
                          {clip.instagram_reels_caption && (
                            <div className="flex items-start gap-2 p-2 bg-secondary/50">
                              <BsInstagram className="w-3.5 h-3.5 mt-0.5 text-muted-foreground shrink-0" />
                              <p className="text-xs flex-1">{clip.instagram_reels_caption}</p>
                              <FiCopy className="w-3 h-3 text-muted-foreground shrink-0 cursor-pointer hover:text-foreground" />
                            </div>
                          )}
                        </div>

                        {clip.hook_line && (
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Hook Line</p>
                            <p className="text-sm font-medium text-primary">{clip.hook_line}</p>
                          </div>
                        )}

                        {clip.call_to_action && (
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Call to Action</p>
                            <p className="text-sm">{clip.call_to_action}</p>
                          </div>
                        )}

                        <div className="flex gap-6">
                          {clip.audience_demographic && (
                            <div className="flex items-start gap-1.5">
                              <FiUsers className="w-3.5 h-3.5 mt-0.5 text-muted-foreground" />
                              <div>
                                <p className="text-xs text-muted-foreground">Audience</p>
                                <p className="text-xs">{clip.audience_demographic}</p>
                              </div>
                            </div>
                          )}
                          {clip.risk_factors && (
                            <div className="flex items-start gap-1.5">
                              <FiAlertTriangle className="w-3.5 h-3.5 mt-0.5 text-muted-foreground" />
                              <div>
                                <p className="text-xs text-muted-foreground">Risk Factors</p>
                                <p className="text-xs">{clip.risk_factors}</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {Array.isArray(clip.hashtags) && clip.hashtags.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 flex items-center gap-1">
                              <FiHash className="w-3 h-3" /> Hashtags
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {clip.hashtags.map((tag, i) => (
                                <Badge key={i} variant="outline" className="rounded-none text-xs font-mono">{tag}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CollapsibleContent>
                  </CardContent>
                </Card>
              </Collapsible>
            )
          })}
        </div>
      </ScrollArea>

      {clips.length > 0 && (
        <div className="sticky bottom-0 bg-background border-t border-border py-3 px-4 flex items-center justify-between -mx-6 px-6">
          <p className="text-sm text-muted-foreground">
            <span className="font-mono font-bold text-foreground">{selectedClips.length}</span> clip{selectedClips.length !== 1 ? 's' : ''} selected
            {targetPlatforms.length > 0 && <span className="ml-2">for {targetPlatforms.length} platform{targetPlatforms.length !== 1 ? 's' : ''}</span>}
          </p>
          <Button
            onClick={onExport}
            disabled={selectedClips.length === 0 || targetPlatforms.length === 0 || isExporting}
            className="rounded-none px-6 font-semibold"
          >
            {isExporting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Exporting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <FiDownload className="w-4 h-4" />
                Export Clips
              </span>
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
