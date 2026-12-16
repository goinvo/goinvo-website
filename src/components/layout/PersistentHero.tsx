'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { useHero, type HeroConfig, type HeroEditTarget } from '@/context/HeroContext'
import { EditInStudioLink } from '@/components/sanity/EditInStudioLink'
import { cloudfrontImage } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { ease, useReducedMotion } from '@/lib/motion'
import { ServicesHeroCopy } from '@/components/services/ServicesHeroCopy'

/* ------------------------------------------------------------------ */
/*  Slide variants — matching the work-page category switching         */
/* ------------------------------------------------------------------ */

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({
    x: dir > 0 ? '-100%' : '100%',
    opacity: 0,
  }),
}

const textVariants = {
  enter: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

const containerVariants = {
  enter: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
}

const localHeroImagePrefixes = [
  '/images/features/ebola-care-guideline/',
  '/images/services/',
  // The homepage study's review artwork (a prototype still as a case-study header).
  '/design-lab/',
]

export function heroImageSrc(src: string) {
  if (localHeroImagePrefixes.some((prefix) => src.startsWith(prefix))) {
    return src
  }

  return cloudfrontImage(src)
}

/* ------------------------------------------------------------------ */
/*  Multi-image hero content (e.g. vision page panorama)               */
/* ------------------------------------------------------------------ */

function MultiImageContent({
  config,
  onImageLoad,
}: {
  config: HeroConfig
  onImageLoad: (e: React.SyntheticEvent<HTMLImageElement>) => void
}) {
  const desktop = config.desktopImages!
  const mobile = config.mobileImages ?? desktop

  return (
    <>
      {/* Desktop: side-by-side */}
      <div
        className={cn(
          'hidden sm:grid w-full h-full',
          `grid-cols-${desktop.length}`,
        )}
        style={{ gridTemplateColumns: `repeat(${desktop.length}, 1fr)` }}
      >
        {desktop.map((src, i) => (
          <div key={src} className="relative h-full">
            <Image
              src={heroImageSrc(src)}
              alt=""
              fill
              className="object-cover"
              style={{ objectPosition: 'center' }}
              onLoad={i === 0 ? onImageLoad : undefined}
              quality={95}
              sizes={`${Math.ceil(100 / desktop.length)}vw`}
              priority
            />
          </div>
        ))}
      </div>
      {/* Mobile: stacked (first image fills, rest hidden in collapsed) */}
      <div className="sm:hidden w-full h-full relative">
        <Image
          src={heroImageSrc(mobile[0])}
          alt=""
          fill
          className="object-cover"
          style={{ objectPosition: 'center' }}
          quality={95}
          sizes="100vw"
          priority
        />
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function PersistentHero() {
  const { state, slideDone } = useHero()
  const reduced = useReducedMotion()
  const services = state.pathname === '/services'
  const waiting = !reduced && state.phase === 'sliding'
  const { config, displayImage, bgPosition, direction, imageKey, pathname } = state
  // When the hero config ships intrinsic image dimensions, reserve the
  // final hero size at SSR via CSS aspect-ratio. Eliminates two bugs:
  //   1. persistent-hero-gap CLS (container expanding after image load)
  //   2. cached-image second-visit cropping (handleImageLoad race when
  //      onLoad does not refire on a cached <img>)
  // Routes without imageDimensions fall back to the legacy compact->expand
  // path below.
  const intrinsicAspect = config?.imageDimensions
    ? `${config.imageDimensions.width} / ${config.imageDimensions.height}`
    : null
  const [expanded, setExpanded] = useState(false)
  const expandTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const containerRef = useRef<HTMLDivElement>(null)
  // Height (in px) that shows the full image at the container's current width
  const [fullImageHeight, setFullImageHeight] = useState<number | null>(null)

  const isMultiImage = !!(config?.desktopImages && config.desktopImages.length > 0)

  // Ref tracks the current route's expandAfterSlide — survives stale closures
  // from exiting AnimatePresence children whose onAnimationComplete still fires
  const shouldExpandRef = useRef(false)
  shouldExpandRef.current = config?.expandAfterSlide ?? false

  const heroOuterRef = useRef<HTMLDivElement>(null)

  // Reset expanded state and cancel any pending expand when navigating
  useEffect(() => {
    setExpanded(false)
    setFullImageHeight(null)
    clearTimeout(expandTimerRef.current)
    expandTimerRef.current = undefined
  }, [pathname])

  function handleSlideComplete() {
    slideDone()
    if (shouldExpandRef.current) {
      expandTimerRef.current = setTimeout(() => {
        if (shouldExpandRef.current) {
          setExpanded(true)
        }
      }, 120)
    }
  }

  // Measure natural image dimensions to compute the exact expanded height.
  // For multi-image heroes, each image occupies 1/N of the container width.
  function handleImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    if (config?.expandAfterSlide && containerRef.current) {
      const img = e.currentTarget
      const containerWidth = containerRef.current.clientWidth
      const imageCount = config.desktopImages?.length ?? 1
      const effectiveWidth = containerWidth / imageCount
      const aspect = img.naturalWidth / img.naturalHeight
      setFullImageHeight(Math.round(effectiveWidth / aspect))
    }
  }

  // initial={false}: a hero present on first load renders visible from the server
  // HTML instead of waiting at opacity 0 for hydration to fade it in (it is the
  // page's largest paint). Heroes that mount on client navigation still fade.
  return (
    <AnimatePresence mode="wait" initial={false}>
      {config && displayImage ? (
        <motion.section
          ref={heroOuterRef}
          data-design-only={services ? 'classic' : undefined}
          aria-label="Page hero"
          key="persistent-hero"
          variants={containerVariants}
          // Replacing SetCaseStudyHero's server-rendered stand-in: appear at once, since
          // the stand-in is hidden in the same frame and a fade would flash a gap.
          initial={
            typeof document !== 'undefined' && document.querySelector('[data-hero-ssr]')
              ? false
              : 'enter'
          }
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3, ease: ease.standard }}
          className="relative pt-[var(--spacing-header-height)]"
        >
          {/* Mobile stacked images — rendered outside animation container.
              When mobileImageDimensions are provided we forward width and
              height to each <img>, so the browser knows the aspect ratio
              before the file finishes downloading (zero CLS as the stack
              paints). */}
          {config?.mobileImages && config.mobileImages.length > 0 && (
            <div className="sm:hidden">
              {config.mobileImages.map((mobileSrc, i) => {
                const dims = config.mobileImageDimensions?.[i]
                return (
                  <img
                    key={mobileSrc}
                    src={heroImageSrc(mobileSrc)}
                    alt=""
                    width={dims?.width}
                    height={dims?.height}
                    className="w-full h-auto block"
                    loading={i === 0 ? 'eager' : 'lazy'}
                  />
                )
              })}
            </div>
          )}

          {/* Image container.
              - Routes with imageDimensions: container uses aspect-ratio
                from SSR so the final size is reserved at first paint
                (no expand-after-load CLS, no cached onLoad race).
              - Routes without imageDimensions: container starts compact
                and expands once the inner Image fires onLoad (legacy). */}
          <div
            ref={containerRef}
            className={cn(
              'overflow-hidden relative',
              services && 'min-h-[220px] lg:min-h-[450px]',
              !services && !intrinsicAspect &&
                'transition-[height] duration-600 ease-[cubic-bezier(0.4,0,0.2,1)]',
              !services && !intrinsicAspect &&
                (config?.mobileImages
                  ? 'hidden sm:block sm:h-[220px] lg:h-[450px]'
                  : 'h-[220px] lg:h-[450px]'),
              intrinsicAspect && config?.mobileImages && 'hidden sm:block',
              intrinsicAspect && 'w-full',
            )}
            style={{
              viewTransitionName: 'hero-image',
              ...(intrinsicAspect
                ? { aspectRatio: intrinsicAspect }
                : (expanded ? { height: fullImageHeight ?? '70vh' } : {})),
            }}
          >
            <AnimatePresence
              initial={false}
              custom={direction}
              mode="popLayout"
            >
              <motion.div
                key={imageKey}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: reduced ? 0 : 0.45, ease: ease.standard }}
                onAnimationComplete={handleSlideComplete}
                className="absolute inset-0"
              >
                {config.editTarget ? (
                  <HeroEditPlaceholder editTarget={config.editTarget} />
                ) : isMultiImage ? (
                  <MultiImageContent
                    config={config}
                    onImageLoad={handleImageLoad}
                  />
                ) : (
                  <Image
                    src={heroImageSrc(displayImage)}
                    alt=""
                    fill
                    className="object-cover"
                    style={{ objectPosition: bgPosition }}
                    onLoad={handleImageLoad}
                    quality={95}
                    sizes="100vw"
                    priority
                    // The hero is the page's largest paint: without this Next 16 emits the
                    // preload and <img> at default priority and the browser raises it only
                    // after layout, so the download queued behind scripts.
                    fetchPriority="high"
                  />
                )}
              </motion.div>
            </AnimatePresence>
            {services && (
              <div data-services-hero className="gi-root relative grid" style={{
                background: 'transparent',
                gridTemplateRows: waiting ? '0fr' : '1fr',
                transition: reduced ? 'none' : 'grid-template-rows 520ms cubic-bezier(.4,0,.2,1)',
              }}>
                <div className="min-h-0 overflow-hidden">
                  <div aria-hidden="true" className="absolute inset-0" style={{
                    background: 'linear-gradient(95deg, rgba(20,18,17,.96), rgba(20,18,17,.81) 48%, rgba(20,18,17,.54))',
                    opacity: waiting ? 0 : 1,
                    transition: reduced ? 'none' : 'opacity 360ms ease',
                  }} />
                  <div inert={waiting} style={{
                    position: 'relative',
                    opacity: waiting ? 0 : 1,
                    transition: reduced ? 'none' : 'opacity 300ms ease 520ms',
                  }}>
                    <ServicesHeroCopy />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Text box — hidden for image-only heroes */}
          {!config.hideTextBox && (
            <div className="max-width relative">
              <div
                data-hero-text
                className="content-padding py-8 bg-white/80 lg:absolute lg:bottom-0 lg:left-0 lg:w-[385px]"
                style={{ viewTransitionName: 'page-title' }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={pathname}
                    variants={textVariants}
                    initial="enter"
                    animate="visible"
                    exit="exit"
                    transition={{ duration: 0.25, ease: ease.standard }}
                  >
                    <h1 className="font-serif text-[1.75rem] leading-[2.0625rem] lg:text-[2.25rem] lg:leading-[2.625rem] font-light m-0">
                      {config.title}
                    </h1>
                    {config.subtitle && (
                      <p className="font-serif text-[1.5rem] leading-[2.125rem] text-black mt-3 mb-0">
                        {config.subtitle}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
        </motion.section>
      ) : null}
    </AnimatePresence>
  )
}

/**
 * Fills the hero slot with a gray dashed placeholder and a "Click to
 * replace hero image…" call-to-action. Rendered in draft mode only,
 * when the underlying document hasn't had a hero image uploaded yet.
 * Matches the visual language of EmptyContentPlaceholder so the
 * whole page reads as "two editable slots" for new drafts.
 */
function HeroEditPlaceholder({ editTarget }: { editTarget: HeroEditTarget }) {
  return (
    <EditInStudioLink
      documentType={editTarget.documentType}
      documentId={editTarget.documentId}
      fieldPath={editTarget.fieldPath}
      ariaLabel="Click to replace hero image in Sanity Studio"
      className="group h-full w-full bg-gray-light transition-colors hover:bg-primary-lightest"
    >
      <div className="flex h-full w-full items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-gray-medium group-hover:border-primary bg-white/40 group-hover:bg-white/70 transition-colors px-8 py-6 text-center">
          <HeroPlusBadge />
          <span className="font-serif text-xl font-light text-black">
            Click to replace hero image…
          </span>
          <span className="text-gray text-md">
            Opens the Image field in Sanity Studio
          </span>
        </div>
      </div>
    </EditInStudioLink>
  )
}

function HeroPlusBadge() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden
      className="text-gray group-hover:text-primary transition-colors"
    >
      <circle
        cx="22"
        cy="22"
        r="20"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <path
        d="M22 14V30M14 22H30"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
