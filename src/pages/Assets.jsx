import AssetsPanel from '../components/admin/AssetsPanel.jsx'
import BackupPanel from '../components/admin/BackupPanel.jsx'
import ManualsPanel from '../components/admin/ManualsPanel.jsx'
import Tabs from '../components/ui/Tabs.jsx'

export default function Assets() {
  return (
    <Tabs
      label="Asset and manual management"
      className="h-full"
      tabs={[
        { id: 'assets', label: 'Equipment', content: <AssetsPanel /> },
        { id: 'manuals', label: 'Manuals', content: <ManualsPanel /> },
        { id: 'backup', label: 'Backup', content: <BackupPanel /> },
      ]}
    />
  )
}
