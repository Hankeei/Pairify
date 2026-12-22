import React from 'react'
import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'

function Choice({ label, name, hint, options, previous }) {
  return <label>{label}
    <select name={name} required defaultValue={previous ?? ''}>
      <option value="" disabled>{hint}</option>
      {options.map(item => <option key={item}>{item}</option>)}
    </select>
  </label>
}

function MatchSetup({ types, levels, filters, onJoin }) {
  return <>
    <h1>Matchmaking</h1>
    <p>Choose your preferences to find activities. You decide which ones to join.</p>
    <form onSubmit={onJoin}>
      <div className="filters">
        <Choice name="type" label="Activity type" hint="Choose an activity type"
          options={['Any type', ...types]} previous={filters.type} />
        <label>Activity or place (optional)
          <input name="keyword" placeholder="e.g. badminton or Kowloon" defaultValue={filters.keyword} />
        </label>
        <Choice name="level" label="Your level" hint="Choose a skill level"
          options={levels} previous={filters.level} />
        <Choice name="day" label="Availability" hint="Choose when you’re free"
          options={['Any day', 'Today', 'Tomorrow', 'Weekend']} previous={filters.day} />
      </div>
      <button className="primary">Join queue
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 12h16m-7-7 7 7-7 7"/>
        </svg>
      </button>
    </form>
  </>
}

window.pairify.start((container, types, levels, filters, join) => {
  const root = createRoot(container)
  root.render(<MatchSetup types={types} levels={levels} filters={filters} onJoin={join} />)
  return () => root.unmount()
})

if (Capacitor.getPlatform() === 'android') {
  App.addListener('backButton', () => {
    if (!window.pairify.back()) App.minimizeApp()
  })
}
