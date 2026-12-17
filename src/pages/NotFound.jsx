import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/navbar'
import useDocumentTitle from '../hooks/useDocumentTitle'

const NotFound = ({ theme, onToggleTheme }) => {
  useDocumentTitle('Not found')
  return (
    <div className="container mx-auto px-4 pt-3 pb-10">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <div className="mx-auto mt-24 max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-steel">404</p>
        <h1 className="font-display text-3xl text-haze mt-2">Wrong turn</h1>
        <p className="text-steel mt-3">This page doesn't exist.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/work" className="btn-primary">See my work</Link>
          <Link to="/" className="btn-secondary">Go home</Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound
