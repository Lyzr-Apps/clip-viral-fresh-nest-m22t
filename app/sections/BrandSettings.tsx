'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FiSave, FiTrash2, FiCheck } from 'react-icons/fi'

interface BrandingConfig {
  watermarkPosition: string
  watermarkOpacity: number
  brandColor: string
}

interface BrandPreset {
  id: string
  name: string
  config: BrandingConfig
}

interface BrandSettingsProps {
  brandingConfig: BrandingConfig
  setBrandingConfig: (config: BrandingConfig) => void
  sampleMode: boolean
}

const POSITION_LABELS: Record<string, string> = {
  'top-left': 'TL',
  'top-center': 'TC',
  'top-right': 'TR',
  'center-left': 'CL',
  'center': 'C',
  'center-right': 'CR',
  'bottom-left': 'BL',
  'bottom-center': 'BC',
  'bottom-right': 'BR',
}

const POSITIONS = [
  'top-left', 'top-center', 'top-right',
  'center-left', 'center', 'center-right',
  'bottom-left', 'bottom-center', 'bottom-right',
]

const SAMPLE_PRESETS: BrandPreset[] = [
  { id: 'p1', name: 'Default Brand', config: { watermarkPosition: 'bottom-right', watermarkOpacity: 70, brandColor: '#E6DB74' } },
  { id: 'p2', name: 'Minimal', config: { watermarkPosition: 'bottom-left', watermarkOpacity: 40, brandColor: '#A6E22E' } },
]

function getPositionStyle(position: string): { top?: string; bottom?: string; left?: string; right?: string; transform?: string } {
  const map: Record<string, { top?: string; bottom?: string; left?: string; right?: string; transform?: string }> = {
    'top-left': { top: '8px', left: '8px' },
    'top-center': { top: '8px', left: '50%', transform: 'translateX(-50%)' },
    'top-right': { top: '8px', right: '8px' },
    'center-left': { top: '50%', left: '8px', transform: 'translateY(-50%)' },
    'center': { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
    'center-right': { top: '50%', right: '8px', transform: 'translateY(-50%)' },
    'bottom-left': { bottom: '8px', left: '8px' },
    'bottom-center': { bottom: '8px', left: '50%', transform: 'translateX(-50%)' },
    'bottom-right': { bottom: '8px', right: '8px' },
  }
  return map[position] ?? { bottom: '8px', right: '8px' }
}

export default function BrandSettings({ brandingConfig, setBrandingConfig, sampleMode }: BrandSettingsProps) {
  const [presets, setPresets] = useState<BrandPreset[]>([])
  const [newPresetName, setNewPresetName] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  useEffect(() => {
    try {
      const stored = localStorage.getItem('viralclip_presets')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setPresets(parsed)
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  const displayPresets = sampleMode ? SAMPLE_PRESETS : presets

  const savePreset = () => {
    const name = newPresetName.trim()
    if (!name) return
    const preset: BrandPreset = {
      id: `preset_${Date.now()}`,
      name,
      config: { ...brandingConfig },
    }
    const updated = [...presets, preset]
    setPresets(updated)
    try {
      localStorage.setItem('viralclip_presets', JSON.stringify(updated))
    } catch {
      // localStorage might be full
    }
    setNewPresetName('')
    setStatusMsg('Preset saved')
    setTimeout(() => setStatusMsg(''), 2000)
  }

  const loadPreset = (preset: BrandPreset) => {
    setBrandingConfig({ ...preset.config })
    setStatusMsg(`Loaded: ${preset.name}`)
    setTimeout(() => setStatusMsg(''), 2000)
  }

  const deletePreset = (id: string) => {
    const updated = presets.filter((p) => p.id !== id)
    setPresets(updated)
    try {
      localStorage.setItem('viralclip_presets', JSON.stringify(updated))
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex flex-col gap-6 p-6 max-w-3xl mx-auto w-full">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Brand Settings</h1>
        <p className="text-sm text-muted-foreground">Configure watermark and branding for your clip exports</p>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 p-2 bg-accent/10 border border-accent/30 text-accent text-sm rounded-none">
          <FiCheck className="w-4 h-4" /> {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card className="rounded-none border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Watermark Position</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-1.5 max-w-[200px]">
                {POSITIONS.map((pos) => (
                  <Button
                    key={pos}
                    variant={brandingConfig.watermarkPosition === pos ? 'default' : 'outline'}
                    size="sm"
                    className="rounded-none h-10 text-xs font-mono"
                    onClick={() => setBrandingConfig({ ...brandingConfig, watermarkPosition: pos })}
                  >
                    {POSITION_LABELS[pos]}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Watermark Opacity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Slider
                value={[brandingConfig.watermarkOpacity]}
                onValueChange={(v) => setBrandingConfig({ ...brandingConfig, watermarkOpacity: v[0] })}
                min={10}
                max={100}
                step={5}
                className="rounded-none"
              />
              <p className="text-sm font-mono text-muted-foreground text-right">{brandingConfig.watermarkOpacity}%</p>
            </CardContent>
          </Card>

          <Card className="rounded-none border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Brand Color</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={brandingConfig.brandColor}
                  onChange={(e) => setBrandingConfig({ ...brandingConfig, brandColor: e.target.value })}
                  className="w-10 h-10 border border-border cursor-pointer"
                  style={{ borderRadius: 0 }}
                />
                <Input
                  value={brandingConfig.brandColor}
                  onChange={(e) => setBrandingConfig({ ...brandingConfig, brandColor: e.target.value })}
                  className="rounded-none font-mono text-sm flex-1"
                  placeholder="#E6DB74"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="rounded-none border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative bg-secondary aspect-[9/16] max-h-[300px] border border-border overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">9:16 Frame Preview</p>
                    <p className="text-[10px] text-muted-foreground mt-1">Video content area</p>
                  </div>
                </div>
                <div
                  className="absolute px-2 py-1 text-xs font-bold"
                  style={{
                    ...getPositionStyle(brandingConfig.watermarkPosition),
                    backgroundColor: brandingConfig.brandColor,
                    opacity: brandingConfig.watermarkOpacity / 100,
                    color: '#000',
                  }}
                >
                  BRAND
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Presets</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Preset name"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  className="rounded-none text-sm flex-1"
                  disabled={sampleMode}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-none"
                  onClick={savePreset}
                  disabled={!newPresetName.trim() || sampleMode}
                >
                  <FiSave className="w-3.5 h-3.5 mr-1" /> Save
                </Button>
              </div>

              <Separator />

              {displayPresets.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">No presets saved yet</p>
              ) : (
                <div className="space-y-1.5">
                  {displayPresets.map((preset) => (
                    <div key={preset.id} className="flex items-center justify-between p-2 bg-secondary/50 border border-border">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border border-border" style={{ backgroundColor: preset.config.brandColor }} />
                        <span className="text-sm">{preset.name}</span>
                        <Badge variant="secondary" className="rounded-none text-xs font-mono">{preset.config.watermarkOpacity}%</Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-none h-7 text-xs"
                          onClick={() => loadPreset(preset)}
                          disabled={sampleMode}
                        >
                          Load
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-none h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => deletePreset(preset.id)}
                          disabled={sampleMode}
                        >
                          <FiTrash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
