import React from 'react'
import { Link } from 'react-router-dom'
import { UPDATED } from './legalContent'
import './Legal.css'

// Turns any web address inside a line into a link.
const linked = (text) => text.split(/(https:\/\/\S+)/).map((part, i) => (
  part.startsWith('https://')
    ? <a key={i} href={part} target='_blank' rel='noreferrer'>{part}</a>
    : part
))

const LegalPage = ({ page }) => (
  <article className='legal'>
    <h1>{page.title} <span lang='ja'>{page.kanji}</span></h1>
    <p className='legal-date'>Last updated {UPDATED}</p>
    <p className='legal-intro'>{page.intro}</p>
    {page.sections.map((section) => (
      <section key={section.heading}>
        <h2>{section.heading}</h2>
        <ul>
          {section.items.map((item) => <li key={item}>{linked(item)}</li>)}
        </ul>
      </section>
    ))}
    <p className='legal-other'>
      <Link to='/privacy'>Privacy Policy</Link>
      <Link to='/terms'>Terms of Use</Link>
    </p>
  </article>
)

export default LegalPage
