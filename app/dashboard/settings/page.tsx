import { getUser } from '@/lib/session'
import { SettingsClient } from '@/components/settings/settings-client'

export default async function SettingsPage() {
  const user = await getUser()
  return <SettingsClient user={JSON.parse(JSON.stringify(user))} />
}
