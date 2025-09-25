import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useState } from 'react'

export default function Settings() {
  const [dark, setDark] = useState(false)

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm">
            <Switch id="dark-mode" checked={dark} onCheckedChange={v => setDark(Boolean(v))} />
            <Label htmlFor="dark-mode">Enable dark mode</Label>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
