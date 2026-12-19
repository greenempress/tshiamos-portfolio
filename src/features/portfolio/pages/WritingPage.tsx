import { useCallback, useEffect, useState } from 'react'
import { getPublishedPosts, type PortfolioPost } from '../api/posts'
import { ErrorState, LoadingState } from '../components/ContentState'
import { PageMetadata } from '../components/PageMetadata'

type PostsState =
  { status: 'loading' } | { status: 'error' } | { status: 'loaded'; posts: PortfolioPost[] }

export function WritingPage() {
  const [state, setState] = useState<PostsState>({ status: 'loading' })

  const fetchPosts = useCallback(async (): Promise<PostsState> => {
    try {
      return { status: 'loaded', posts: await getPublishedPosts(20) }
    } catch (error) {
      console.error('Unable to load published writing.', error)
      return { status: 'error' }
    }
  }, [])

  useEffect(() => {
    let isCurrent = true
    void fetchPosts().then((result) => {
      if (isCurrent) {
        setState(result)
      }
    })

    return () => {
      isCurrent = false
    }
  }, [fetchPosts])

  return (
    <section aria-labelledby="writing-heading" className="page">
      <PageMetadata
        title="Writing | Tshiamo's Portfolio"
        description="Read published notes, observations and writing."
      />
      <p className="section-kicker">Writing</p>
      <h1
        className="page-title"
        id="writing-heading"
      >
        Notes and observations
      </h1>

      {state.status === 'loading' && (
        <div className="mt-10">
          <LoadingState label="Loading writing…" />
        </div>
      )}
      {state.status === 'error' && (
        <div className="mt-10">
          <ErrorState label="Writing could not be loaded. Please try again later." />
        </div>
      )}
      {state.status === 'loaded' && state.posts.length === 0 && (
        <p className="mt-10 text-lg leading-8 text-muted">
          No published writing is available yet.
        </p>
      )}
      {state.status === 'loaded' && state.posts.length > 0 && (
        <ul className="post-list">
          {state.posts.map((post) => (
            <li key={post.id}>
              <article className="reveal">
                <h2 className="item-title">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="mt-3 max-w-2xl leading-7 text-muted">{post.excerpt}</p>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
