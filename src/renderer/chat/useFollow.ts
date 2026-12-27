import { useEffect, useLayoutEffect, useRef } from 'react'

const reach = 48

/**
 * Keeps new content in view while the reader is near the bottom. `hold` stops
 * that until they scroll down to the bottom themselves.
 */
export function useFollow(growing: boolean, milestone: string) {
  const scroller = useRef<HTMLElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const following = useRef(true)

  function follow() {
    const element = scroller.current
    // A hidden chat has no height. It catches up when it is shown.
    if (element?.clientHeight && following.current) element.scrollTop = element.scrollHeight
  }

  useEffect(() => {
    const element = scroller.current!
    let last = element.scrollTop
    function onScroll() {
      const near = element.scrollHeight - element.clientHeight - element.scrollTop <= reach
      // Shrinking content also scrolls the page up. That alone never resumes following.
      following.current = near && (following.current || element.scrollTop > last)
      last = element.scrollTop
    }
    element.addEventListener('scroll', onScroll, { passive: true })
    return () => element.removeEventListener('scroll', onScroll)
  }, [])

  // After the run, only a new message or the response moves the page.
  useLayoutEffect(follow, [milestone])
  useEffect(() => {
    if (!growing) return
    const observer = new ResizeObserver(follow)
    observer.observe(scroller.current!)
    observer.observe(content.current!)
    return () => observer.disconnect()
  }, [growing])

  return {
    scroller, content,
    hold: () => { following.current = false },
    resume: () => { following.current = true }
  }
}
