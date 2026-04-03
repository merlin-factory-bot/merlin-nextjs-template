import { ExportDataClient } from './export-data-client'

export default async function ExportDataPage() {
  const previewMode = process.env.PREVIEW_MODE === 'true'
  return <ExportDataClient previewMode={previewMode} />
}
