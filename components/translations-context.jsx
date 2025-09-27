"use client"

import { createContext, useContext, useState } from 'react'
import { en } from '@/lib/translations/en'


const translations = {
  en,
//   es,
//   fr,
//   zh
}


const TranslationsContext = createContext(null)

export function TranslationsProvider({ children }) {
  const [locale, setLocale] = useState('en')

  const t = (key) => {
    const keys = key.split('.')
    let value = translations[locale]
    
    for (const k of keys) {
      if (value === undefined) return key
      value = typeof value === 'object' ? value[k] : key
    }

    return typeof value === 'string' ? value : key
  }

  return (
    <TranslationsContext.Provider value={{ t, locale, setLocale }}>
      {children}
    </TranslationsContext.Provider>
  )
}

export function useTranslations() {
  const context = useContext(TranslationsContext)
  if (!context) {
    throw new Error('useTranslations must be used within a TranslationsProvider')
  }
  return context
} 