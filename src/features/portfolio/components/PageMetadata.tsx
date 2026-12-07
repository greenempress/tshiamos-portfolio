import { useEffect } from 'react'

type PageMetadataProps = {
  title: string
  description: string
}

function setMetaTag(selector: string, attribute: 'name' | 'property', content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${selector}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, selector)
    document.head.appendChild(element)
  }

  element.content = content
}

export function PageMetadata({ title, description }: PageMetadataProps) {
  useEffect(() => {
    document.title = title
    setMetaTag('description', 'name', description)
    setMetaTag('og:title', 'property', title)
    setMetaTag('og:description', 'property', description)
    setMetaTag('twitter:title', 'name', title)
    setMetaTag('twitter:description', 'name', description)
  }, [description, title])

  return null
}
