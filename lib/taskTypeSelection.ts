/** Read legacy comma-separated selections without splitting commas inside labels. */
export function parseTaskTypeSelection(value: string, allowedTypes: Iterable<string>): string[] {
  const labels = Array.from(allowedTypes).sort((a, b) => b.length - a.length)
  const selected: string[] = []
  let remaining = value.trim()
  while (remaining) {
    const label = labels.find(candidate => remaining.startsWith(candidate) &&
      (!remaining.slice(candidate.length).trim() || remaining.slice(candidate.length).trimStart().startsWith(',')))
    if (label) {
      if (!selected.includes(label)) selected.push(label)
      remaining = remaining.slice(label.length).trimStart().replace(/^,\s*/, '')
    } else {
      const comma = remaining.indexOf(',')
      remaining = comma < 0 ? '' : remaining.slice(comma + 1).trimStart()
    }
  }
  return selected
}
