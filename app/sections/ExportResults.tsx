'use client'

import React, { useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiArrowLeft, FiDownload, FiPackage, FiMonitor, FiFilm, FiType, FiInfo, FiCheck } from 'react-icons/fi'
import { BsTiktok, BsYoutube, BsInstagram } from 'react-icons/bs'

interface ExportItem {
  segment_id?: string
  clip_title?: string
  platform?: string
  resolution?: string
  aspect_ratio?: string
  frame_rate?: string
  codec?: string
  bitrate?: string
  estimated_file_size?: string
  watermark_position?: string
  watermark_opacity?: string
  subtitle_font?: string
  subtitle_position?: string
  subtitle_style?: string
  safe_zone_notes?: string
  file_name?: string
  quality_notes?: string
  platform_requirements?: string
}

interface ExportData {
  exports?: ExportItem[]
  total_exports?: number
  total_estimated_size?: string
  export_summary?: string
}

interface ExportResultsProps {
  exportResult: ExportData | null
  onBack: () => void
  onBackToDashboard: () => void
  sampleMode: boolean
}

const SAMPLE_EXPORTS: ExportData = {
  total_exports: 4,
  total_estimated_size: '248 MB',
  export_summary: 'Successfully configured 4 export packages across TikTok and YouTube Shorts. All clips optimized for maximum engagement with platform-specific aspect ratios and safe zones.',
  exports: [
    { segment_id: 'seg_001', clip_title: 'Mindset Shift Moment', platform: 'TikTok', resolution: '1080x1920', aspect_ratio: '9:16', frame_rate: '30fps', codec: 'H.264', bitrate: '8 Mbps', estimated_file_size: '42 MB', watermark_position: 'bottom-right', watermark_opacity: '70%', subtitle_font: 'Montserrat Bold', subtitle_position: 'center-bottom', subtitle_style: 'Word-by-word highlight', safe_zone_notes: 'Keep text 15% from edges for TikTok UI elements', file_name: 'mindset_shift_tiktok_1080x1920.mp4', quality_notes: 'High quality encode for maximum clarity on mobile', platform_requirements: 'Max 10 min, 287.6 MB limit, MP4/MOV format' },
    { segment_id: 'seg_001', clip_title: 'Mindset Shift Moment', platform: 'YouTube Shorts', resolution: '1080x1920', aspect_ratio: '9:16', frame_rate: '30fps', codec: 'H.264', bitrate: '10 Mbps', estimated_file_size: '52 MB', watermark_position: 'bottom-right', watermark_opacity: '70%', subtitle_font: 'Roboto Bold', subtitle_position: 'center-bottom', subtitle_style: 'Full sentence with highlight', safe_zone_notes: 'Avoid bottom 20% for Shorts player controls', file_name: 'mindset_shift_shorts_1080x1920.mp4', quality_notes: 'Higher bitrate for YouTube quality standards', platform_requirements: 'Max 60 seconds, standard YouTube upload limits' },
    { segment_id: 'seg_002', clip_title: 'Team Optimization Take', platform: 'TikTok', resolution: '1080x1920', aspect_ratio: '9:16', frame_rate: '30fps', codec: 'H.264', bitrate: '8 Mbps', estimated_file_size: '38 MB', watermark_position: 'bottom-right', watermark_opacity: '70%', subtitle_font: 'Montserrat Bold', subtitle_position: 'center-bottom', subtitle_style: 'Word-by-word highlight', safe_zone_notes: 'Keep text 15% from edges for TikTok UI elements', file_name: 'team_optimization_tiktok_1080x1920.mp4', quality_notes: 'Optimized for mobile viewing', platform_requirements: 'Max 10 min, 287.6 MB limit, MP4/MOV format' },
    { segment_id: 'seg_002', clip_title: 'Team Optimization Take', platform: 'YouTube Shorts', resolution: '1080x1920', aspect_ratio: '9:16', frame_rate: '30fps', codec: 'H.264', bitrate: '10 Mbps', estimated_file_size: '48 MB', watermark_position: 'bottom-right', watermark_opacity: '70%', subtitle_font: 'Roboto Bold', subtitle_position: 'center-bottom', subtitle_style: 'Full sentence with highlight', safe_zone_notes: 'Avoid bottom 20% for Shorts player controls', file_name: 'team_optimization_shorts_1080x1920.mp4', quality_notes: 'Higher bitrate for YouTube quality standards', platform_requirements: 'Max 60 seconds, standard YouTube upload limits' },
  ],
}

function getPlatformIcon(platform?: string) {
  const p = (platform ?? '').toLowerCase()
  if (p.includes('tiktok')) return <BsTiktok className="w-4 h-4" />
  if (p.includes('youtube') || p.includes('shorts')) return <BsYoutube className="w-4 h-4" />
  if (p.includes('instagram') || p.includes('reels')) return <BsInstagram className="w-4 h-4" />
  return <FiFilm className="w-4 h-4" />
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export default function ExportResults({ exportResult, onBack, onBackToDashboard, sampleMode }: ExportResultsProps) {
  const data = sampleMode ? SAMPLE_EXPORTS : exportResult
  const exports = Array.isArray(data?.exports) ? data.exports : []

  const [downloadedIds, setDownloadedIds] = React.useState<Set<number>>(new Set())

  const handleDownloadSingle = useCallback((exp: ExportItem, idx: number) => {
    const exportConfig = {
      clip_title: exp.clip_title ?? `Export_${idx + 1}`,
      segment_id: exp.segment_id,
      platform: exp.platform,
      video_specs: {
        resolution: exp.resolution,
        aspect_ratio: exp.aspect_ratio,
        frame_rate: exp.frame_rate,
        codec: exp.codec,
        bitrate: exp.bitrate,
        estimated_file_size: exp.estimated_file_size,
      },
      subtitles: {
        font: exp.subtitle_font,
        position: exp.subtitle_position,
        style: exp.subtitle_style,
      },
      watermark: {
        position: exp.watermark_position,
        opacity: exp.watermark_opacity,
      },
      safe_zone_notes: exp.safe_zone_notes,
      quality_notes: exp.quality_notes,
      platform_requirements: exp.platform_requirements,
      output_file_name: exp.file_name,
    }
    const filename = exp.file_name
      ? exp.file_name.replace(/\.(mp4|mov|avi|mkv)$/i, '.json')
      : `export_${exp.segment_id ?? idx}_${(exp.platform ?? 'unknown').toLowerCase().replace(/\s+/g, '_')}.json`
    triggerDownload(JSON.stringify(exportConfig, null, 2), filename, 'application/json')
    setDownloadedIds(prev => new Set(prev).add(idx))
  }, [])

  const handleDownloadAll = useCallback(() => {
    const allConfigs = exports.map((exp, idx) => ({
      clip_title: exp.clip_title ?? `Export_${idx + 1}`,
      segment_id: exp.segment_id,
      platform: exp.platform,
      video_specs: {
        resolution: exp.resolution,
        aspect_ratio: exp.aspect_ratio,
        frame_rate: exp.frame_rate,
        codec: exp.codec,
        bitrate: exp.bitrate,
        estimated_file_size: exp.estimated_file_size,
      },
      subtitles: {
        font: exp.subtitle_font,
        position: exp.subtitle_position,
        style: exp.subtitle_style,
      },
      watermark: {
        position: exp.watermark_position,
        opacity: exp.watermark_opacity,
      },
      safe_zone_notes: exp.safe_zone_notes,
      quality_notes: exp.quality_notes,
      platform_requirements: exp.platform_requirements,
      output_file_name: exp.file_name,
    }))

    const bundle = {
      export_batch: true,
      total_exports: data?.total_exports ?? exports.length,
      total_estimated_size: data?.total_estimated_size ?? 'N/A',
      export_summary: data?.export_summary ?? '',
      generated_at: new Date().toISOString(),
      configs: allConfigs,
    }

    triggerDownload(
      JSON.stringify(bundle, null, 2),
      `viralclip_export_bundle_${Date.now()}.json`,
      'application/json'
    )
    setDownloadedIds(new Set(exports.map((_, i) => i)))
  }, [exports, data])

  return (
    <div className="flex flex-col gap-4 p-6 w-full max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="rounded-none" onClick={onBack}>
          <FiArrowLeft className="w-4 h-4 mr-1" /> Review
        </Button>
        <Separator orientation="vertical" className="h-5" />
        <h1 className="text-lg font-bold">Export Results</h1>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="rounded-none border-border">
          <CardContent className="py-3 px-4 text-center">
            <p className="text-2xl font-bold font-mono text-primary">{data?.total_exports ?? exports.length}</p>
            <p className="text-xs text-muted-foreground">Total Exports</p>
          </CardContent>
        </Card>
        <Card className="rounded-none border-border">
          <CardContent className="py-3 px-4 text-center">
            <p className="text-2xl font-bold font-mono text-accent">{data?.total_estimated_size ?? 'N/A'}</p>
            <p className="text-xs text-muted-foreground">Total Size</p>
          </CardContent>
        </Card>
        <Card className="rounded-none border-border">
          <CardContent className="py-3 px-4 text-center">
            <Button variant="default" className="rounded-none text-sm font-semibold w-full" disabled={exports.length === 0} onClick={handleDownloadAll}>
              <FiPackage className="w-4 h-4 mr-2" /> Download All ({exports.length})
            </Button>
          </CardContent>
        </Card>
      </div>

      {data?.export_summary && (
        <Card className="rounded-none border-border">
          <CardContent className="py-3 px-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Export Summary</p>
            {renderMarkdown(data.export_summary)}
          </CardContent>
        </Card>
      )}

      <h2 className="text-base font-semibold mt-2">Export Packages</h2>

      <ScrollArea className="flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {exports.map((exp, idx) => (
            <Card key={idx} className="rounded-none border-border">
              <CardHeader className="py-3 px-4 pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getPlatformIcon(exp.platform)}
                    <CardTitle className="text-sm">{exp.clip_title ?? exp.segment_id ?? `Export ${idx + 1}`}</CardTitle>
                  </div>
                  <Badge variant="outline" className="rounded-none text-xs">{exp.platform ?? 'Unknown'}</Badge>
                </div>
              </CardHeader>
              <CardContent className="py-2 px-4 space-y-3">
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <FiMonitor className="w-3 h-3" />
                    <span>Resolution</span>
                  </div>
                  <span className="font-mono text-right">{exp.resolution ?? 'N/A'}</span>

                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <FiFilm className="w-3 h-3" />
                    <span>Aspect</span>
                  </div>
                  <span className="font-mono text-right">{exp.aspect_ratio ?? 'N/A'}</span>

                  <span className="text-muted-foreground">Frame Rate</span>
                  <span className="font-mono text-right">{exp.frame_rate ?? 'N/A'}</span>

                  <span className="text-muted-foreground">Codec</span>
                  <span className="font-mono text-right">{exp.codec ?? 'N/A'}</span>

                  <span className="text-muted-foreground">Bitrate</span>
                  <span className="font-mono text-right">{exp.bitrate ?? 'N/A'}</span>

                  <span className="text-muted-foreground">File Size</span>
                  <span className="font-mono text-right">{exp.estimated_file_size ?? 'N/A'}</span>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <FiType className="w-3 h-3" />
                    <span>Subtitle Font</span>
                  </div>
                  <span className="text-right">{exp.subtitle_font ?? 'N/A'}</span>

                  <span className="text-muted-foreground">Subtitle Pos</span>
                  <span className="text-right">{exp.subtitle_position ?? 'N/A'}</span>

                  <span className="text-muted-foreground">Subtitle Style</span>
                  <span className="text-right">{exp.subtitle_style ?? 'N/A'}</span>

                  <span className="text-muted-foreground">Watermark</span>
                  <span className="text-right">{exp.watermark_position ?? 'N/A'} ({exp.watermark_opacity ?? 'N/A'})</span>
                </div>

                {exp.safe_zone_notes && (
                  <>
                    <Separator />
                    <div className="flex items-start gap-1.5 text-xs">
                      <FiInfo className="w-3 h-3 mt-0.5 text-muted-foreground shrink-0" />
                      <p className="text-muted-foreground">{exp.safe_zone_notes}</p>
                    </div>
                  </>
                )}

                {exp.platform_requirements && (
                  <div className="flex items-start gap-1.5 text-xs">
                    <FiInfo className="w-3 h-3 mt-0.5 text-accent shrink-0" />
                    <p className="text-accent/80">{exp.platform_requirements}</p>
                  </div>
                )}

                {exp.file_name && (
                  <div className="bg-secondary/50 p-2">
                    <p className="text-xs font-mono text-muted-foreground truncate">{exp.file_name}</p>
                  </div>
                )}

                <Button
                  variant={downloadedIds.has(idx) ? 'secondary' : 'outline'}
                  size="sm"
                  className="rounded-none w-full text-xs"
                  onClick={() => handleDownloadSingle(exp, idx)}
                >
                  {downloadedIds.has(idx) ? (
                    <><FiCheck className="w-3 h-3 mr-1.5 text-accent" /> Downloaded</>
                  ) : (
                    <><FiDownload className="w-3 h-3 mr-1.5" /> Download Config</>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {exports.length === 0 && (
        <Card className="rounded-none border-border border-dashed">
          <CardContent className="py-12 text-center">
            <FiPackage className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No export results yet</p>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-center pt-2">
        <Button variant="outline" className="rounded-none" onClick={onBackToDashboard}>
          <FiArrowLeft className="w-4 h-4 mr-1.5" /> New Analysis
        </Button>
      </div>
    </div>
  )
}
