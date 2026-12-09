'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, CheckCheck, MessageSquarePlus, Search, Send, Trash2, X } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';
import type { Message } from '@/lib/types';
import type { MessageRecipient } from '@/components/NewMessageModal';
import { Avatar, PageHeader } from '@/components/ui';
import { cn, fmtDate, roleLabel } from '@/lib/utils';

const when = (d: string) => {
  const t = new Date(d);
  const n = new Date();
  const day = (x: Date) => x.toDateString();
  if (day(t) === day(n)) return t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const y = new Date(n);
  y.setDate(n.getDate() - 1);
  if (day(t) === day(y)) return 'Yesterday';
  return fmtDate(d, { month: 'short', day: '2-digit' });
};

interface Thread {
  userId: string;
  name: string;
  email: string;
  sub: string;
  avatar?: string | null;
  lastMessage: Message | null;
  unreadCount: number;
}

export function MessengerView({
  me,
  initialMessages,
  users,
  initialWithId,
  initialOpenModal = false,
}: {
  me: { id: string; name: string; avatar?: string | null };
  initialMessages: Message[];
  users: MessageRecipient[];
  initialWithId?: string;
  initialOpenModal?: boolean;
}) {
  const supabase = useMemo(() => supabaseBrowser(), []);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [activeUserId, setActiveUserId] = useState<string | null>(() => {
    if (initialWithId) return initialWithId;
    const sorted = [...initialMessages].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    const first = sorted[0];
    if (!first) return null;
    return first.from_id === me.id ? first.to_id : first.from_id;
  });

  const [filterTab, setFilterTab] = useState<'all' | 'unread'>('all');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  // New message modal state
  const [modalOpen, setModalOpen] = useState(initialOpenModal);
  const [modalQuery, setModalQuery] = useState('');

  // Floating profile popup state
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const userMap = useMemo(() => {
    const map = new Map<string, MessageRecipient>();
    for (const u of users) map.set(u.id, u);
    return map;
  }, [users]);

  const fetchLatest = useCallback(async () => {
    const { data, error } = await supabase
      .from('messages')
      .select(
        '*, from:profiles!messages_sender_id_fkey(full_name), to:profiles!messages_recipient_id_fkey(full_name)'
      )
      .or(`sender_id.eq.${me.id},recipient_id.eq.${me.id}`)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error || !data) return;
    const mapped: Message[] = data.map((m: any) => ({
      id: m.id,
      from_id: m.sender_id,
      from: m.from?.full_name || userMap.get(m.sender_id)?.name || '',
      to_id: m.recipient_id,
      to: m.to?.full_name || userMap.get(m.recipient_id)?.name || '',
      subject: m.subject || '',
      body: m.body,
      read: m.read,
      created_at: m.created_at,
    }));
    setMessages(mapped);
  }, [me.id, supabase, userMap]);

  // Real-time Supabase subscription + visibility-aware fallback sync
  useEffect(() => {
    const channel = supabase
      .channel(`messages-rt-${me.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        (payload) => {
          const row = (payload.new || payload.old) as any;
          if (!row) return;
          if (row.sender_id !== me.id && row.recipient_id !== me.id) return;
          fetchLatest();
        }
      )
      .subscribe();

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchLatest();
      }
    }, 4000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [fetchLatest, me.id, supabase]);

  // Build conversation threads grouped by other user
  const threads = useMemo<Thread[]>(() => {
    const map = new Map<string, Thread>();

    for (const m of messages) {
      const otherId = m.from_id === me.id ? m.to_id : m.from_id;
      const otherName = m.from_id === me.id ? m.to : m.from;
      const u = userMap.get(otherId);
      const existing = map.get(otherId);
      const isUnread = !m.read && m.to_id === me.id;

      if (!existing) {
        map.set(otherId, {
          userId: otherId,
          name: u?.name || otherName || 'User',
          email: u?.email || '',
          sub: u?.sub || '',
          avatar: u?.avatar,
          lastMessage: m,
          unreadCount: isUnread ? 1 : 0,
        });
      } else {
        if (existing.lastMessage && +new Date(m.created_at) > +new Date(existing.lastMessage.created_at)) {
          existing.lastMessage = m;
        }
        if (isUnread) existing.unreadCount += 1;
      }
    }

    // Ensure activeUserId has a thread entry even if no messages yet
    if (activeUserId && !map.has(activeUserId)) {
      const u = userMap.get(activeUserId);
      if (u) {
        map.set(activeUserId, {
          userId: u.id,
          name: u.name,
          email: u.email,
          sub: u.sub,
          avatar: u.avatar,
          lastMessage: null,
          unreadCount: 0,
        });
      }
    }

    const list = Array.from(map.values()).sort((a, b) => {
      if (!a.lastMessage && !b.lastMessage) return 0;
      if (!a.lastMessage) return -1;
      if (!b.lastMessage) return 1;
      return +new Date(b.lastMessage.created_at) - +new Date(a.lastMessage.created_at);
    });

    const q = search.trim().toLowerCase();
    return list.filter((t) => {
      if (filterTab === 'unread' && t.unreadCount === 0) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.sub.toLowerCase().includes(q) ||
        (t.lastMessage?.body || '').toLowerCase().includes(q)
      );
    });
  }, [activeUserId, filterTab, me.id, messages, search, userMap]);

  // Matching people from directory when searching in sidebar
  const matchingPeople = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const existingIds = new Set(threads.map((t) => t.userId));
    return users
      .filter(
        (u) =>
          !existingIds.has(u.id) &&
          (u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.sub.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [search, threads, users]);

  const activeUser = useMemo(() => {
    if (!activeUserId) return null;
    const u = userMap.get(activeUserId);
    if (u) return u;
    const t = threads.find((th) => th.userId === activeUserId);
    return t
      ? { id: t.userId, name: t.name, email: t.email, sub: t.sub, avatar: t.avatar }
      : null;
  }, [activeUserId, threads, userMap]);

  const activeMessages = useMemo(() => {
    if (!activeUserId) return [];
    return messages
      .filter(
        (m) =>
          (m.from_id === me.id && m.to_id === activeUserId) ||
          (m.from_id === activeUserId && m.to_id === me.id)
      )
      .sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
  }, [activeUserId, me.id, messages]);

  // Auto-mark unread messages in active conversation as read
  useEffect(() => {
    if (!activeUserId) return;
    const unreadIds = activeMessages
      .filter((m) => m.to_id === me.id && !m.read)
      .map((m) => m.id);
    if (!unreadIds.length) return;

    setMessages((prev) =>
      prev.map((m) => (unreadIds.includes(m.id) ? { ...m, read: true } : m))
    );

    supabase
      .from('messages')
      .update({ read: true })
      .in('id', unreadIds)
      .then(() => {});
  }, [activeMessages, activeUserId, me.id, supabase]);

  // Smooth scroll to bottom when conversation changes or new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeUserId, activeMessages.length]);

  const handleSend = async () => {
    const body = draft.trim();
    if (!body || !activeUserId || sending) return;

    const tempId = `temp-${Date.now()}`;
    const optimistic: Message = {
      id: tempId,
      from_id: me.id,
      from: me.name,
      to_id: activeUserId,
      to: activeUser?.name || '',
      subject: '',
      body,
      read: true,
      created_at: new Date().toISOString(),
    };

    setDraft('');
    setMessages((prev) => [optimistic, ...prev]);
    setSending(true);

    const { data, error } = await supabase
      .from('messages')
      .insert({
        sender_id: me.id,
        recipient_id: activeUserId,
        subject: '',
        body,
      })
      .select()
      .single();

    setSending(false);

    if (error || !data) {
      // Revert optimistic message if failed
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setDraft(body);
      return;
    }

    setMessages((prev) =>
      prev.map((m) =>
        m.id === tempId
          ? {
              ...optimistic,
              id: data.id,
              created_at: data.created_at,
            }
          : m
      )
    );
  };

  const handleDeleteMessage = async (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    await supabase.from('messages').delete().eq('id', id);
  };

  const openProfilePopup = async () => {
    if (!activeUser) return;
    setProfileOpen(true);
    setProfileLoading(true);
    setProfileData(null);
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', activeUser.id)
      .single();
    setProfileData(data || null);
    setProfileLoading(false);
  };

  const lastSentIdx = useMemo(() => {
    for (let i = activeMessages.length - 1; i >= 0; i--) {
      if (activeMessages[i].from_id === me.id) return i;
    }
    return -1;
  }, [activeMessages, me.id]);

  const lastSeenIdx = useMemo(() => {
    for (let i = activeMessages.length - 1; i >= 0; i--) {
      if (activeMessages[i].from_id === me.id && activeMessages[i].read) return i;
    }
    return -1;
  }, [activeMessages, me.id]);

  const modalUsers = useMemo(() => {
    const q = modalQuery.trim().toLowerCase();
    if (!q) return users.slice(0, 12);
    return users
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.sub.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [modalQuery, users]);

  return (
    <>
      <PageHeader
        title="Messages"
        sub="Real-time direct messages with officers, faculty and members."
        actions={
          <button
            type="button"
            onClick={() => {
              setModalQuery('');
              setModalOpen(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <MessageSquarePlus size={16} />
            New Message
          </button>
        }
      />

      <div className="card grid h-[calc(100vh-200px)] min-h-[520px] overflow-hidden lg:grid-cols-[340px_1fr]">
        {/* Left Sidebar: Conversations */}
        <aside className="flex min-h-0 flex-col border-b border-line lg:border-b-0 lg:border-r">
          <div className="space-y-2.5 border-b border-line p-3">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Messenger..."
                className="h-9 w-full rounded-full bg-surface2 pl-9 pr-3 text-xs text-ink outline-none placeholder:text-muted focus:ring-2 focus:ring-brand/30"
              />
            </div>
            <div className="flex gap-1.5">
              {(['all', 'unread'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilterTab(k)}
                  className={cn(
                    'rounded-full px-3 py-1 text-[11px] font-semibold capitalize transition',
                    filterTab === k
                      ? 'bg-brand text-white'
                      : 'bg-surface2 text-muted hover:text-ink'
                  )}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto divide-y divide-line">
            {threads.map((t) => {
              const active = t.userId === activeUserId;
              const isMine = t.lastMessage?.from_id === me.id;
              return (
                <button
                  key={t.userId}
                  type="button"
                  onClick={() => {
                    setActiveUserId(t.userId);
                    setTimeout(() => inputRef.current?.focus(), 50);
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 px-3.5 py-3 text-left transition hover:bg-surface2',
                    active && 'bg-tint'
                  )}
                >
                  <div className="relative shrink-0">
                    <Avatar name={t.name} src={t.avatar} size={40} />
                    {t.unreadCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                        {t.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'truncate text-[13px]',
                          t.unreadCount > 0 ? 'font-bold text-ink' : 'font-semibold text-ink'
                        )}
                      >
                        {t.name}
                      </span>
                      {t.lastMessage && (
                        <span className="shrink-0 text-[10px] text-muted">
                          {when(t.lastMessage.created_at)}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1">
                      {isMine && (
                        t.lastMessage?.read ? (
                          <CheckCheck size={12} className="shrink-0 text-brand" />
                        ) : (
                          <Check size={12} className="shrink-0 text-muted" />
                        )
                      )}
                      <p
                        className={cn(
                          'truncate text-xs',
                          t.unreadCount > 0 ? 'font-semibold text-ink' : 'text-muted'
                        )}
                      >
                        {t.lastMessage
                          ? `${isMine ? 'You: ' : ''}${t.lastMessage.body}`
                          : 'Start a conversation'}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}

            {matchingPeople.length > 0 && (
              <div className="p-2">
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                  People
                </p>
                {matchingPeople.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setActiveUserId(u.id);
                      setSearch('');
                      setTimeout(() => inputRef.current?.focus(), 50);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-surface2"
                  >
                    <Avatar name={u.name} src={u.avatar} size={34} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-ink">{u.name}</p>
                      <p className="truncate text-[11px] text-muted">{u.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {threads.length === 0 && matchingPeople.length === 0 && (
              <div className="px-4 py-12 text-center text-xs text-muted">
                No conversations yet. Click <strong>New Message</strong> to start chatting.
              </div>
            )}
          </div>
        </aside>

        {/* Right Pane: Active Chat */}
        <section className="flex min-h-0 flex-col bg-surface">
          {activeUser ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
                <button
                  type="button"
                  onClick={openProfilePopup}
                  className="flex min-w-0 items-center gap-3 text-left transition hover:opacity-80"
                >
                  <Avatar name={activeUser.name} src={activeUser.avatar} size={38} />
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-ink">{activeUser.name}</h2>
                    <p className="truncate text-[11px] text-muted">
                      {activeUser.email || activeUser.sub}
                    </p>
                  </div>
                </button>
              </div>

              {/* Chat Messages */}
              <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
                {activeMessages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <Avatar name={activeUser.name} src={activeUser.avatar} size={56} />
                    <p className="mt-3 text-sm font-semibold text-ink">{activeUser.name}</p>
                    <p className="mt-1 text-xs text-muted">
                      Say hi to start a conversation.
                    </p>
                  </div>
                ) : (
                  activeMessages.map((m, idx) => {
                    const isMine = m.from_id === me.id;
                    const showSubject =
                      m.subject && !m.subject.startsWith('Re:') && m.subject.trim().length > 0;
                    const showSeen = idx === lastSeenIdx;
                    const showSent = !showSeen && idx === lastSentIdx;
                    return (
                      <div key={m.id}>
                        <div
                          className={cn(
                            'group flex items-end gap-2',
                            isMine ? 'justify-end' : 'justify-start'
                          )}
                        >
                          {!isMine && (
                            <Avatar name={activeUser.name} src={activeUser.avatar} size={28} />
                          )}
                          {isMine && !m.id.startsWith('temp-') && (
                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(m.id)}
                              title="Delete message"
                              className="mb-1 rounded p-1 text-muted opacity-0 transition hover:bg-surface2 hover:text-red-500 group-hover:opacity-100"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                          <div
                            className={cn(
                              'max-w-[72%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed',
                              isMine
                                ? 'rounded-br-sm bg-brand text-white'
                                : 'rounded-bl-sm bg-surface2 text-ink'
                            )}
                          >
                            {showSubject && (
                              <p
                                className={cn(
                                  'mb-1 text-[11px] font-semibold',
                                  isMine ? 'text-white/85' : 'text-brand'
                                )}
                              >
                                {m.subject}
                              </p>
                            )}
                            <p className="whitespace-pre-wrap break-words">{m.body}</p>
                            <p
                              className={cn(
                                'mt-1 text-[10px]',
                                isMine ? 'text-right text-white/70' : 'text-muted'
                              )}
                            >
                              {when(m.created_at)}
                            </p>
                          </div>
                        </div>
                        {showSeen && (
                          <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-muted">
                            <CheckCheck size={12} className="text-brand" />
                            <span>Seen</span>
                          </div>
                        )}
                        {showSent && (
                          <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-muted">
                            <Check size={11} />
                            <span>{m.id.startsWith('temp-') ? 'Sending...' : 'Sent'}</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* Chat Composer */}
              <div className="border-t border-line p-3">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Aa"
                    className="max-h-28 min-h-[40px] flex-1 resize-none rounded-2xl bg-surface2 px-4 py-2.5 text-[13px] text-ink outline-none placeholder:text-muted focus:ring-2 focus:ring-brand/30"
                  />
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={!draft.trim() || sending}
                    aria-label="Send message"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <p className="text-sm font-semibold text-ink">Select a conversation</p>
              <p className="mt-1 text-xs text-muted">
                Choose a chat from the left or start a new message.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* New Message Popup Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-[460px] rounded-2xl border border-line bg-surface p-5 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">New Message</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-muted hover:bg-surface2 hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative mb-3">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                autoFocus
                value={modalQuery}
                onChange={(e) => setModalQuery(e.target.value)}
                placeholder="Search by name, email, or student number..."
                className="input w-full pl-9"
              />
            </div>

            <ul className="max-h-72 divide-y divide-line overflow-y-auto rounded-xl border border-line">
              {modalUsers.length > 0 ? (
                modalUsers.map((u) => (
                  <li key={u.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveUserId(u.id);
                        setModalOpen(false);
                        setTimeout(() => inputRef.current?.focus(), 50);
                      }}
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-tint"
                    >
                      <Avatar name={u.name} src={u.avatar} size={34} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-ink">{u.name}</p>
                        <p className="truncate text-[11px] text-muted">
                          {u.email}
                          {u.sub ? ` · ${u.sub}` : ''}
                        </p>
                      </div>
                    </button>
                  </li>
                ))
              ) : (
                <li className="px-4 py-6 text-center text-xs text-muted">
                  No matching users found.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Floating Profile Popup */}
      {profileOpen && activeUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setProfileOpen(false);
          }}
        >
          <div className="w-full max-w-[460px] overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            <div className="relative h-24 bg-gradient-to-r from-charcoal via-navy to-brand">
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                aria-label="Close profile"
                className="absolute right-3 top-3 rounded-full bg-black/30 p-1.5 text-white transition hover:bg-black/50"
              >
                <X size={16} />
              </button>
            </div>
            <div className="px-6 pb-6">
              <div className="-mt-11 mb-3 flex items-end">
                <div className="rounded-full ring-4 ring-surface">
                  <Avatar
                    name={profileData?.full_name || activeUser.name}
                    src={profileData?.avatar_url || activeUser.avatar}
                    size={76}
                  />
                </div>
              </div>

              <h3 className="text-lg font-bold text-ink">
                {profileData?.full_name || activeUser.name}
              </h3>
              <p className="text-xs text-muted">
                {profileData?.email || activeUser.email}
                {profileData?.program ? ` · ${profileData.program}` : ''}
              </p>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {profileData?.role && (
                  <span className="rounded-full bg-tint px-2.5 py-0.5 text-[11px] font-medium text-ink">
                    {roleLabel[profileData.role] || profileData.role}
                  </span>
                )}
                {profileData?.officer_position && (
                  <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-medium text-brand">
                    {profileData.officer_position}
                  </span>
                )}
              </div>

              {profileLoading ? (
                <p className="mt-4 text-xs text-muted">Loading profile...</p>
              ) : (
                <div className="mt-4 space-y-2.5 border-t border-line pt-4 text-xs">
                  <div className="rounded-xl bg-surface2 px-3.5 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                      About
                    </p>
                    <p className="mt-0.5 text-ink">
                      {profileData?.bio || 'No bio yet.'}
                    </p>
                  </div>
                  {(profileData?.program || profileData?.year_level) && (
                    <div className="rounded-xl bg-surface2 px-3.5 py-2.5">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                        Program &amp; Year
                      </p>
                      <p className="mt-0.5 text-ink">
                        {[profileData.program, profileData.year_level].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  )}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {profileData?.created_at && (
                      <div className="rounded-xl bg-surface2 px-3.5 py-2.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                          Member Since
                        </p>
                        <p className="mt-0.5 text-ink">
                          {fmtDate(profileData.created_at, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                    )}
                    <div className="rounded-xl bg-surface2 px-3.5 py-2.5">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                        Contact
                      </p>
                      <p className="mt-0.5 truncate text-ink">
                        {profileData?.privacy_show_contact === false
                          ? 'Hidden by privacy settings'
                          : profileData?.contact || profileData?.email || activeUser.email || '—'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <Link
                href={`/app/users/${activeUser.id}`}
                onClick={() => setProfileOpen(false)}
                className="btn-primary mt-5 flex w-full items-center justify-center py-2.5 text-xs font-semibold"
              >
                View Full Profile
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
