'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { sendMessage } from '@/lib/actions';
import { Avatar } from '@/components/ui';

export interface MessageRecipient {
  id: string;
  name: string;
  email: string;
  sub: string;
  avatar?: string | null;
}

export function NewMessageModal({
  users,
  initialOpen = false,
  initialTo,
}: {
  users: MessageRecipient[];
  initialOpen?: boolean;
  initialTo?: MessageRecipient | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(initialOpen);
  const [selected, setSelected] = useState<MessageRecipient | null>(initialTo ?? null);
  const [query, setQuery] = useState('');
  const [showList, setShowList] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users.slice(0, 8);
    return users
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.sub.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [users, query]);

  const close = () => {
    setOpen(false);
    setShowList(false);
    if (initialOpen) {
      router.replace('/app/messages');
    }
  };

  const openModal = () => {
    setOpen(true);
    setShowList(false);
  };

  const handleAction = async (formData: FormData) => {
    setOpen(false);
    setSelected(null);
    setQuery('');
    setShowList(false);
    await sendMessage(formData);
  };

  return (
    <>
      <button type="button" onClick={openModal} className="btn-primary">
        + New Message
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="w-full max-w-[600px] rounded-2xl border border-line bg-surface p-7 shadow-card">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">New Message</h2>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="rounded-lg p-1 text-brand-light hover:bg-surface2 hover:text-brand"
              >
                <X size={20} />
              </button>
            </div>

            <form action={handleAction} className="space-y-4">
              <input type="hidden" name="to" value={selected?.id || ''} />
              <input type="hidden" name="back" value="/app/messages?tab=sent" />

              <div className="relative">
                <label className="mb-1 block text-xs text-muted">To</label>
                {selected ? (
                  <div className="flex items-center justify-between rounded-xl border border-line bg-surface2 px-3.5 py-2.5 text-sm">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={selected.name} src={selected.avatar} size={24} />
                      <div>
                        <span className="font-medium text-ink">{selected.name}</span>
                        <span className="ml-2 text-xs text-muted">{selected.email}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(null);
                        setQuery('');
                        setShowList(true);
                      }}
                      className="text-xs font-medium text-brand-dark hover:underline dark:text-brand-light"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      value={query}
                      onFocus={() => setShowList(true)}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setShowList(true);
                      }}
                      placeholder="Type a name, email, or student number..."
                      autoComplete="off"
                      className="input w-full"
                    />
                    {showList && (
                      <ul className="mt-1 max-h-52 overflow-y-auto rounded-xl border border-line bg-surface shadow-lg">
                        {filtered.length > 0 ? (
                          filtered.map((u) => (
                            <li key={u.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelected(u);
                                  setQuery('');
                                  setShowList(false);
                                }}
                                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-tint"
                              >
                                <Avatar name={u.name} src={u.avatar} size={28} />
                                <span className="min-w-0 flex-1 text-[13px]">
                                  <span className="block truncate font-medium text-ink">{u.name}</span>
                                  <span className="block truncate text-[11px] text-muted">
                                    {u.email}
                                    {u.sub ? ` · ${u.sub}` : ''}
                                  </span>
                                </span>
                              </button>
                            </li>
                          ))
                        ) : (
                          <li className="px-3 py-3 text-center text-xs text-muted">
                            No matching users found.
                          </li>
                        )}
                      </ul>
                    )}
                  </>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs text-muted">Subject</label>
                <input name="subject" placeholder="Message subject" className="input w-full" />
              </div>

              <div>
                <label className="mb-1 block text-xs text-muted">Message</label>
                <textarea
                  name="body"
                  required
                  rows={6}
                  placeholder="Write your message..."
                  className="input w-full"
                />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={close} className="btn-secondary px-6">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selected}
                  className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
