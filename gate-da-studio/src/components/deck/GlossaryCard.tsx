import React, { useEffect, useMemo, useState } from 'react'
import type { ChapterData } from '../../types/curriculum'
import {
  collectChapterDeepDiveTerms,
  lookupGlossaryTerm,
  type GlossaryIndex,
  type IndexedGlossaryTerm,
} from '../../utils/glossaryIndex'
import { DeepDiveTermCard } from '../DeepDiveTermCard'
import { MathText } from '../MathText'
import { BookOpen, ArrowRight, Sparkles, Layers } from 'lucide-react'

export interface GlossaryCardProps {
  chapter: ChapterData
  chapterDisplayNumber?: number
  totalCards: number
  glossaryIndex: GlossaryIndex
  onOpenFullGlossary?: () => void
  onGoNextCard?: () => void
}

export const GlossaryCard: React.FC<GlossaryCardProps> = ({
  chapter,
  chapterDisplayNumber,
  totalCards,
  glossaryIndex,
  onOpenFullGlossary,
  onGoNextCard,
}) => {
  const displayNum = chapterDisplayNumber ?? chapter.number
  const { chapterTerms, chapterFoundations } = useMemo(
    () => collectChapterDeepDiveTerms(chapter, glossaryIndex),
    [chapter, glossaryIndex]
  )

  const [scope, setScope] = useState<'chapter' | 'foundations'>('chapter')
  const [expandedUid, setExpandedUid] = useState<string | null>(
    chapterTerms[0]?.uid || chapterFoundations[0]?.uid || null
  )
  const [trail, setTrail] = useState<IndexedGlossaryTerm[]>([])

  useEffect(() => {
    setScope('chapter')
    setExpandedUid(chapterTerms[0]?.uid || chapterFoundations[0]?.uid || null)
    setTrail([])
  }, [chapter.id])

  const openTerm = (term: IndexedGlossaryTerm, fromTerm?: IndexedGlossaryTerm) => {
    setScope(term.source === 'foundation' ? 'foundations' : 'chapter')
    setExpandedUid(term.uid)
    if (fromTerm) {
      setTrail((prev) => [...prev, fromTerm])
    } else {
      setTrail([])
    }
  }

  const handlePrerequisiteClick = (fromTerm: IndexedGlossaryTerm, prereqName: string) => {
    const resolved = lookupGlossaryTerm(prereqName, glossaryIndex, chapter.id)
    if (!resolved) return
    openTerm(resolved, fromTerm)
  }

  const visibleTerms =
    scope === 'foundations' && chapterFoundations.length > 0 ? chapterFoundations : chapterTerms
  const hasAnyTerms = chapterTerms.length > 0 || chapterFoundations.length > 0

  return (
    <article className="min-w-0 w-full overflow-x-clip rounded-2xl border s-surface p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6">
      {/* Header Badges */}
      <div className="space-y-3 pb-5 border-b s-border">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full border s-pill-accent font-mono font-semibold inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Card 1 of {totalCards} · Deep-Dive Glossary &amp; Prerequisites</span>
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {hasAnyTerms && (
              <span className="px-2.5 py-1 rounded-full border s-pill-neutral font-mono">
                {chapterTerms.length} topic + {chapterFoundations.length} foundations
              </span>
            )}
            {onOpenFullGlossary && (
              <button
                type="button"
                onClick={onOpenFullGlossary}
                className="px-2.5 py-1 rounded-full border s-pill-formula font-semibold cursor-pointer hover:opacity-90 transition"
              >
                Full Glossary Tab →
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold s-text-primary tracking-tight">
            Chapter {displayNum}: <MathText text={chapter.title} />
          </h1>
          <p className="text-sm md:text-[15px] s-text-secondary leading-relaxed">
            <MathText text={chapter.tagline} />
          </p>
          <p className="text-xs md:text-sm s-text-muted leading-relaxed">
            Click any term below for a full zero-assumed-knowledge breakdown (
            <strong>What it is</strong>, <strong>Why it exists</strong>,{' '}
            <strong>How it works</strong>, <strong>Toy example</strong>, and clickable{' '}
            <strong>Prerequisite chains</strong> all the way down to the basics).
          </p>
        </div>

        {/* Instant Quick-Jump Pills for Zero-Prereq Foundations used in this chapter */}
        {chapterFoundations.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold s-text-muted mr-1">
              Basics used in this chapter:
            </span>
            {chapterFoundations.map((f) => {
              const isActive = scope === 'foundations' && expandedUid === f.uid
              return (
                <button
                  key={f.uid}
                  type="button"
                  onClick={() => openTerm(f)}
                  className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer transition ${
                    isActive ? 's-pill-accent' : 's-pill-formula hover:opacity-90'
                  }`}
                >
                  {f.term}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Deep-Dive Terms List or Graceful Fallback */}
      {hasAnyTerms ? (
        <div className="space-y-3.5">
          {/* Scope Switcher + Prerequisite Back Trail */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-xl border s-inset gap-1">
              <button
                type="button"
                onClick={() => {
                  setScope('chapter')
                  setTrail([])
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  scope === 'chapter' ? 's-btn-primary' : 's-text-secondary'
                }`}
              >
                This Chapter&apos;s Terms ({chapterTerms.length})
              </button>
              {chapterFoundations.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setScope('foundations')
                    setTrail([])
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    scope === 'foundations' ? 's-btn-primary' : 's-text-secondary'
                  }`}
                >
                  ★ Zero-Prereq Foundations ({chapterFoundations.length})
                </button>
              )}
            </div>

            {trail.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const prev = trail[trail.length - 1]
                  setTrail((t) => t.slice(0, -1))
                  setScope(prev.source === 'foundation' ? 'foundations' : 'chapter')
                  setExpandedUid(prev.uid)
                }}
                className="px-2.5 py-1 rounded-lg border s-pill-accent text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Layers className="w-3 h-3" />
                <span>← Back to {trail[trail.length - 1].term}</span>
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {visibleTerms.map((term) => (
              <DeepDiveTermCard
                key={term.uid}
                term={term}
                isExpanded={expandedUid === term.uid}
                highlight={expandedUid === term.uid && trail.length > 0}
                onToggleExpand={() =>
                  setExpandedUid((cur) => (cur === term.uid ? null : term.uid))
                }
                onSelectPrerequisite={(pName) => handlePrerequisiteClick(term, pName)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border s-inset p-4 s-rail-accent space-y-1.5">
            <div
              className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
              style={{ color: 'var(--accent-text)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Builds Directly On</span>
            </div>
            <p className="text-sm s-text-secondary leading-relaxed">
              <MathText text={chapter.inboundStream} />
            </p>
          </div>
        </div>
      )}

      {/* Bottom Nudge Footer */}
      <div className="pt-4 border-t s-border flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs s-text-muted">
          Ready for the concepts? Click the peeking card on the right or press{' '}
          <kbd className="px-1.5 py-0.5 rounded border s-elevated font-mono text-[11px] s-text-secondary">
            →
          </kbd>
        </p>

        {onGoNextCard && (
          <button
            type="button"
            onClick={onGoNextCard}
            className="px-4 py-2.5 rounded-xl s-btn-primary text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition"
          >
            <span>Ready? Start Topic 1</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </article>
  )
}
