/** Manuals whose text, tools or equipment contain every word of the query. */
export function searchManuals(manuals, assets, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return manuals

  return manuals.filter((manual) => {
    const asset = assets.find((item) => item.id === manual.assetId)
    const text = [
      manual.title,
      manual.summary,
      manual.safety,
      ...manual.tools,
      ...manual.steps.flatMap((step) => [step.title, step.instruction]),
      asset?.name,
      asset?.tag,
      asset?.location,
      asset?.category,
    ]
      .join(' ')
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
