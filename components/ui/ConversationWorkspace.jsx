"use client";

import React, { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Loader2,
  MessageSquare,
  Search,
  Send,
  X,
} from "@/components/ui/icons";

/**
 * Shared full-height two-panel conversation workspace used across ticket,
 * dispute, and production clarification interfaces.
 */
export default function ConversationWorkspace({
  title,
  subtitle,
  headerActions,
  toast,
  onDismissToast,

  // Left conversation list panel
  listTitle = "Conversations",
  totalCount,
  threads = [],
  selectedThreadId,
  onSelectThread,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search conversations...",
  searchAriaLabel = "Search conversations",
  listFilters,
  isLoadingList = false,
  loadingListText = "Loading conversations...",
  emptyListText = "No conversations match the current filter.",
  onClearFilters,

  // Right active conversation panel
  showMobileDetail = false,
  onMobileBack,
  mobileBackLabel = "Threads",
  activeThread,
  activeHeaderMeta,
  activeHeaderActions,
  activeHeaderTitle,
  activeHeaderSubtitle,
  activeContextBanner,
  messages = [],
  isLoadingThread = false,
  emptyThreadText = "No messages in this conversation yet.",
  emptySelectionText = "Select a conversation to view its history.",

  // Bottom multiline composer
  composerValue = "",
  onComposerChange,
  onSubmitMessage,
  composerPlaceholder = "Write a message...",
  composerLabel = "Message input",
  composerError,
  isSending = false,
  sendLabel = "Send",
  sendingLabel = "Sending...",
  composerHelper = "Enter to send · Shift + Enter for new line",
  composerExtra,
}) {
  const scrollContainerRef = useRef(null);
  const textareaRef = useRef(null);
  const prevThreadIdRef = useRef(selectedThreadId);
  const prevMsgCountRef = useRef(messages.length);
  const isNearBottomRef = useRef(true);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);

  const resolvedTotal = typeof totalCount === "number" ? totalCount : threads.length;

  // Auto-resize multiline composer textarea cleanly within compact bounds
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(Math.max(el.scrollHeight, 40), 140);
    el.style.height = `${nextHeight}px`;
  }, [composerValue]);

  const scrollToBottom = (behavior = "auto") => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    });
    isNearBottomRef.current = true;
    setShowJumpToLatest(false);
  };

  // Track whether operator is reading near bottom vs scrolled up into history
  const handleMessagesScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const nearBottom = distanceFromBottom <= 96;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) {
      setShowJumpToLatest(false);
    }
  };

  // Scroll to bottom on conversation switch, and gently follow new messages only when near bottom
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const switchedThread = prevThreadIdRef.current !== selectedThreadId;
    const messageCountChanged = messages.length > prevMsgCountRef.current;

    if (switchedThread) {
      prevThreadIdRef.current = selectedThreadId;
      prevMsgCountRef.current = messages.length;
      requestAnimationFrame(() => scrollToBottom("auto"));
      return;
    }

    if (messageCountChanged) {
      prevMsgCountRef.current = messages.length;
      if (isNearBottomRef.current) {
        requestAnimationFrame(() => scrollToBottom("smooth"));
      } else {
        setShowJumpToLatest(true);
      }
      return;
    }

    prevMsgCountRef.current = messages.length;
  }, [selectedThreadId, messages.length]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent?.isComposing) {
      e.preventDefault();
      if (!isSending) {
        onSubmitMessage?.(e);
      }
    }
  };

  return (
    <div
      data-page-scroll
      data-conversation-workspace
      className="flex-1 flex flex-col min-h-0 overflow-hidden bg-[var(--bg-workspace)]"
    >
      {/* Compact Workspace Top Header Bar */}
      {(title || subtitle || headerActions) && (
        <header className="shrink-0 px-4 sm:px-6 lg:px-7 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-workspace)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            {title && (
              <h1 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] tracking-[-0.02em] leading-snug truncate">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>

          {headerActions && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {headerActions}
            </div>
          )}
        </header>
      )}

      {/* Compact Dismissible Toast Notification */}
      {toast && (
        <div className="shrink-0 px-4 sm:px-6 lg:px-7 py-2 bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] text-[var(--text-primary)] text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="truncate">{toast}</span>
          </div>
          {onDismissToast && (
            <button
              type="button"
              onClick={onDismissToast}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Full-Height Split Conversation Workspace */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* Left Panel: Independent Scrollable Conversation List */}
        <aside
          data-conversation-list-panel
          className={`w-full md:w-[300px] lg:w-[340px] xl:w-[370px] shrink-0 border-b md:border-b-0 md:border-r border-[var(--border-subtle)] bg-[var(--bg-card)] flex-col min-h-0 overflow-hidden ${
            showMobileDetail ? "hidden md:flex" : "flex flex-1 md:flex-initial"
          }`}
        >
          {/* Sticky List Search & Filter Header */}
          <div className="shrink-0 px-4 py-3 border-b border-[var(--border-subtle)] space-y-2.5 bg-[var(--bg-card)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                {listTitle}
              </h2>
              <span className="text-xs text-[var(--text-muted)] tabular-nums shrink-0">
                {threads.length} of {resolvedTotal}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {onSearchChange && (
                <div className="relative flex-1 min-w-0">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    placeholder={searchPlaceholder}
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    aria-label={searchAriaLabel}
                    className="w-full h-8 pl-8 pr-7 text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                  />
                  {searchValue && (
                    <button
                      type="button"
                      onClick={() => onSearchChange("")}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {listFilters}
            </div>
          </div>

          {/* Independently Scrollable List Body */}
          <div
            data-conversation-list-scroll
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[var(--border-subtle)]"
          >
            {isLoadingList ? (
              <div className="p-6 text-xs text-[var(--text-muted)]">{loadingListText}</div>
            ) : threads.length === 0 ? (
              <div className="p-6 text-xs text-[var(--text-muted)] text-center space-y-2">
                <p>{emptyListText}</p>
                {onClearFilters && (
                  <button
                    type="button"
                    onClick={onClearFilters}
                    className="text-xs font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              threads.map((item) => {
                const isSelected = selectedThreadId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectThread?.(item.id)}
                    aria-current={isSelected ? "true" : undefined}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer space-y-1 ${
                      isSelected
                        ? "bg-[var(--bg-secondary)] border-l-2 border-l-[#18181B] dark:border-l-[#F4F4F5]"
                        : "hover:bg-[var(--bg-hover)] border-l-2 border-l-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-medium text-[var(--text-muted)] tabular-nums truncate">
                        {item.metaLeft || item.id}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {item.metaRight}
                        {typeof item.unreadCount === "number" && item.unreadCount > 0 && (
                          <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white text-[10px] font-semibold tabular-nums">
                            {item.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-[13px] font-medium text-[var(--text-primary)] leading-snug line-clamp-2">
                      {item.title}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] pt-0.5">
                      <span className="truncate">{item.participant}</span>
                      {item.statusLabel && (
                        <span className="shrink-0 font-medium">{item.statusLabel}</span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Panel: Full-Height Active Conversation View */}
        <section
          data-conversation-thread-panel
          className={`flex-1 min-w-0 flex-col min-h-0 overflow-hidden bg-[var(--bg-workspace)] ${
            showMobileDetail ? "flex" : "hidden md:flex"
          }`}
        >
          {activeThread ? (
            <>
              {/* Active Thread Header */}
              <div className="shrink-0 px-4 sm:px-6 py-3.5 bg-[var(--bg-card)] border-b border-[var(--border-subtle)] space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap text-xs text-[var(--text-muted)] min-w-0">
                    {onMobileBack && (
                      <button
                        type="button"
                        onClick={onMobileBack}
                        className="md:hidden inline-flex items-center gap-1 text-[var(--text-primary)] font-medium pr-1 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>{mobileBackLabel}</span>
                      </button>
                    )}
                    {activeHeaderMeta}
                  </div>

                  {activeHeaderActions && (
                    <div className="flex items-center gap-2 shrink-0">{activeHeaderActions}</div>
                  )}
                </div>

                {activeHeaderTitle && (
                  <h2 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-snug">
                    {activeHeaderTitle}
                  </h2>
                )}

                {activeHeaderSubtitle && (
                  <div className="text-xs text-[var(--text-muted)] truncate">
                    {activeHeaderSubtitle}
                  </div>
                )}

                {activeContextBanner}
              </div>

              {/* Independently Scrollable Chronological Message History */}
              <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
                <div
                  ref={scrollContainerRef}
                  data-conversation-messages
                  onScroll={handleMessagesScroll}
                  className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 space-y-3"
                >
                  {isLoadingThread ? (
                    <div className="flex items-center justify-center py-12 text-xs text-[var(--text-muted)]">
                      Loading messages...
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center text-xs text-[var(--text-muted)] gap-2">
                      <MessageSquare className="w-5 h-5 text-[var(--text-muted)]" />
                      <span>{emptyThreadText}</span>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-2xl px-4 py-3 border border-[var(--border-subtle)] space-y-1.5 max-w-[92%] sm:max-w-[82%] ${
                          msg.isSelf
                            ? "ml-auto bg-[var(--bg-secondary)]"
                            : "mr-auto bg-[var(--bg-card)]"
                        }`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="font-semibold text-[var(--text-primary)]">
                              {msg.author}
                            </span>
                            {msg.designation && (
                              <span className="text-[var(--text-muted)] ml-1.5">
                                · {msg.designation}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                            {msg.timestamp}
                          </span>
                        </div>
                        <p className="text-xs sm:text-[13px] text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {showJumpToLatest && (
                  <div className="pointer-events-none absolute bottom-3 inset-x-0 flex justify-center z-10">
                    <button
                      type="button"
                      onClick={() => scrollToBottom("smooth")}
                      className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-md text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>Jump to latest</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Anchored Bottom Multiline Message Composer */}
              <div
                data-conversation-composer
                className="shrink-0 px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[var(--bg-card)] border-t border-[var(--border-subtle)]"
              >
                <form
                  onSubmit={(e) => {
                    onSubmitMessage?.(e);
                  }}
                  noValidate
                  className="space-y-1.5"
                >
                  <div className="flex items-end gap-2.5">
                    {composerExtra}

                    <div className="flex-1 min-w-0">
                      <label htmlFor="conversation-composer-input" className="sr-only">
                        {composerLabel}
                      </label>
                      <textarea
                        ref={textareaRef}
                        id="conversation-composer-input"
                        rows={1}
                        placeholder={composerPlaceholder}
                        value={composerValue}
                        onChange={(e) => onComposerChange?.(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className={`w-full min-h-[40px] max-h-[140px] px-3 py-2 text-xs sm:text-sm rounded-xl border bg-[var(--bg-workspace)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none resize-none overflow-y-auto leading-relaxed ${
                          composerError
                            ? "border-red-300 dark:border-red-500/40"
                            : "border-[var(--border-subtle)] focus:border-[#9CA3AF]"
                        }`}
                      />
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      type="submit"
                      disabled={isSending}
                      className="h-9 px-3.5 rounded-xl shrink-0"
                      leftIcon={
                        isSending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )
                      }
                    >
                      {isSending ? sendingLabel : sendLabel}
                    </Button>
                  </div>

                  <div className="flex items-center justify-between gap-2 min-h-[16px]">
                    {composerError ? (
                      <p role="alert" className="text-[11px] text-red-700 dark:text-red-400">
                        {composerError}
                      </p>
                    ) : (
                      <span className="hidden sm:inline text-[11px] text-[var(--text-muted)]">
                        {composerHelper}
                      </span>
                    )}
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-xs text-[var(--text-muted)] p-8 gap-2">
              <MessageSquare className="w-5 h-5 text-[var(--text-muted)]" />
              <span>{emptySelectionText}</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
