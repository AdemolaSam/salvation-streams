import { createContext, useContext, useEffect, useState } from 'react'

const empty = { events: [], sermons: [], testimonies: [], photos: {}, giving: null, stats: null }
const ContentContext = createContext({ status: 'loading', ...empty })

/** Loads the editor-managed content once per visit. `status` is loading, ready or error. */
export function ContentProvider({ children }) {
  const [content, setContent] = useState({ status: 'loading', ...empty })

  useEffect(() => {
    let current = true
    fetch('/api/content')
      .then((response) => {
        if (!response.ok) throw new Error(`Content request failed: ${response.status}`)
        return response.json()
      })
      .then((data) => current && setContent({ status: 'ready', ...data }))
      .catch((error) => {
        console.error(error)
        if (current) setContent({ status: 'error', ...empty })
      })
    return () => {
      current = false
    }
  }, [])

  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>
}

export const useContent = () => useContext(ContentContext)
