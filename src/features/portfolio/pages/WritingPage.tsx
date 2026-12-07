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
    <section aria-labelledby="writing-heading" className="mx-auto w-full max-w-4xl">
      <PageMetadata
        title="Writing | Tshiamo's Portfolio"
        description="Read published notes, observations and writing."
      />
      <p className="section-kicker">Writing</p>
      <h1
        className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-[#242033] sm:text-6xl"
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
        <p className="mt-10 text-lg leading-8 text-[#69627B]">
          No published writing is available yet.
        </p>
      )}
      {state.status === 'loaded' && state.posts.length > 0 && (
        <ul className="mt-10 divide-y divide-[#DDD8EA] border-y border-[#DDD8EA]">
          {state.posts.map((post) => (
            <li key={post.id} className="py-8">
              <article>
                <h2 className="text-2xl font-semibold tracking-tight text-[#242033]">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="mt-3 max-w-2xl leading-7 text-[#69627B]">{post.excerpt}</p>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
