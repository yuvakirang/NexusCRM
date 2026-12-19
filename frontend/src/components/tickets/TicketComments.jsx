import { useEffect, useState } from "react";
import { MessageSquare, Send, Lock, Globe, RefreshCw } from "lucide-react";
import api from "../../services/api";

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function TicketComments({
  ticket,
  user,
  onCommentAdded,
}) {
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const canAddInternal = [
    "admin",
    "manager",
    "support_agent",
  ].includes(user?.role);

  const fetchComments = async () => {
    if (!ticket?.id) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/tickets/${ticket.id}/comments/`
      );

      const data = response.data;
      setComments(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load ticket comments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setComments([]);
    setComment("");
    setIsInternal(false);
    fetchComments();
  }, [ticket?.id]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedComment = comment.trim();

    if (!trimmedComment) {
      setError("Please enter a comment.");
      return;
    }

    try {
      setSending(true);
      setError("");

      await api.post(`/tickets/${ticket.id}/add-comment/`, {
        comment: trimmedComment,
        is_internal: canAddInternal && isInternal,
      });

      setComment("");
      setIsInternal(false);

      await fetchComments();

      if (onCommentAdded) {
        onCommentAdded();
      }
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.comment?.[0] ||
          data?.detail ||
          "Unable to add comment. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mt-6 border-t border-slate-200 pt-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <MessageSquare size={18} />
            Conversation
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Ticket updates and discussion
          </p>
        </div>

        <button
          type="button"
          onClick={fetchComments}
          disabled={loading}
          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
          title="Refresh comments"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {error && (
        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-5 max-h-72 space-y-3 overflow-y-auto pr-1">
        {loading ? (
          <p className="py-5 text-center text-sm text-slate-500">
            Loading comments...
          </p>
        ) : comments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
            <MessageSquare
              size={25}
              className="mx-auto mb-2 text-slate-300"
            />
            <p className="text-sm text-slate-500">
              No comments yet.
            </p>
          </div>
        ) : (
          comments.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-3"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.author_username || "Unknown user"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatDate(item.created_at)}
                  </p>
                </div>

                {item.is_internal ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                    <Lock size={11} />
                    Internal
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                    <Globe size={11} />
                    Public
                  </span>
                )}
              </div>

              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                {item.comment}
              </p>
            </article>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Add a comment
        </label>

        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={3}
          placeholder="Write your message..."
          className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {canAddInternal && (
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={isInternal}
              onChange={(event) =>
                setIsInternal(event.target.checked)
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Mark as internal note
          </label>
        )}

        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={sending || !comment.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={15} />
            {sending ? "Sending..." : "Send comment"}
          </button>
        </div>
      </form>
    </section>
  );
}