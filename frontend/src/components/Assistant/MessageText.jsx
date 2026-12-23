import React from 'react'

// Draws a reply: lines that start with "- " become a bulleted list, a line
// ending in ":" just above one is its heading, the rest are paragraphs.
const blocksOf = (text) => String(text).replace(/\*\*/g, '').split('\n').reduce((blocks, raw) => {
  const line = raw.trim()
  if (!line) return blocks
  const item = /^(?:[-•*]|\d+\.)\s+(.*)$/.exec(line)
  const last = blocks[blocks.length - 1]
  if (item && last?.items) last.items.push(item[1])
  else blocks.push(item ? { items: [item[1]] } : { line })
  return blocks
}, [])

const MessageText = ({ text }) => blocksOf(text).map((block, i, all) => (
  block.items ? (
    <ul key={i} className={block.items.length > 3 && block.items.every((t) => t.length <= 18 && !t.includes('₱')) ? 'is-split' : undefined}>
      {block.items.map((item, n) => <li key={n}>{item}</li>)}
    </ul>
  ) : (
    <p key={i} className={block.line.endsWith(':') && all[i + 1]?.items ? 'is-head' : undefined}>
      {block.line}
    </p>
  )
))

export default MessageText
