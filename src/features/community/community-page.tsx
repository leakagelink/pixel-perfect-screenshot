import { useQuery } from "@tanstack/react-query";
import { Flag, Heart, MessageCircle, UserCheck, UserPlus } from "lucide-react";
import { Fragment, useState, type FormEvent } from "react";
import { Pill, StatusBadge } from "@/components/common/badges";
import { FilterSelect } from "@/components/common/filter-select";
import { InitialsAvatar, PageHeader, Panel } from "@/components/common/page";
import { Async, EmptyState } from "@/components/common/states";
import { ConfirmDialog } from "@/components/modals/confirm-dialog";
import { AdSlot } from "@/components/advertising/ad-slot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { AD_PLACEMENTS } from "@/constants/ads";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { cn } from "@/lib/utils";
import { services } from "@/services";
import type { CommunityPost, PostCategory } from "@/types";
import { shouldInsertNativeAd } from "@/utils/ads";
import { ALL } from "@/utils/filters";
import { formatRelative } from "@/utils/format";

const CATEGORIES: PostCategory[] = [
  "Success Story",
  "Job Vacancy",
  "Interview Experience",
  "Salary Discussion",
  "Career Discussion",
  "Employee Referral",
];

function PostCard({ post }: { post: CommunityPost }) {
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const like = useAction(services.community.toggleLike, { invalidate: ["community"] });
  const follow = useAction(services.community.toggleFollow, { invalidate: ["community"] });
  const report = useAction(services.community.report, {
    invalidate: ["community"],
    success: "Post reported for review",
  });
  const addComment = useAction(services.community.addComment, {
    invalidate: ["community"],
    onDone: () => setComment(""),
  });
  const remove = useAction(services.community.deletePost, { invalidate: ["community"], success: "Post deleted" });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (comment.trim()) addComment.mutate({ postId: post.id, body: comment.trim() });
  };

  return (
    <article className="surface p-5">
      <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
        <InitialsAvatar initials={post.authorInitials} className="rounded-full" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{post.author}</p>
          <p className="truncate text-xs text-muted-foreground">
            {post.authorHeadline} · {post.city} · {formatRelative(post.date)}
          </p>
        </div>
        <Button
          size="sm"
          variant={post.following ? "secondary" : "outline"}
          aria-pressed={post.following}
          disabled={follow.isPending}
          onClick={() => follow.mutate(post.id)}
        >
          {post.following ? (
            <>
              <UserCheck />
              Following
            </>
          ) : (
            <>
              <UserPlus />
              Follow
            </>
          )}
        </Button>
      </header>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Pill tone="brand">{post.category}</Pill>
        {post.moderation === "Under review" && <StatusBadge status="Under review" />}
      </div>
      {post.reported ? (
        <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          You reported this post. It is hidden for you while moderators review it.
        </p>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-foreground">{post.body}</p>
      )}
      <footer className="mt-4 flex flex-wrap items-center gap-1 border-t border-border pt-3">
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={post.liked}
          disabled={like.isPending}
          onClick={() => like.mutate(post.id)}
        >
          <Heart className={cn(post.liked && "fill-destructive text-destructive")} />
          {post.likes}
          <span className="sr-only">likes</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={showComments}
          onClick={() => setShowComments((v) => !v)}
        >
          <MessageCircle />
          {post.comments.length}
          <span className="sr-only">comments</span>
        </Button>
        {!post.reported && (
          <ConfirmDialog
            trigger={
              <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground">
                <Flag />
                Report
              </Button>
            }
            title="Report this post?"
            description="Moderators will review it. Use this for spam, abuse, fake vacancies or requests for money."
            confirmLabel="Report post"
            onConfirm={() => report.mutate(post.id)}
          />
        )}
        {post.mine && (
          <ConfirmDialog
            trigger={<Button variant="ghost" size="sm" className="text-muted-foreground">Delete</Button>}
            title="Delete this post?"
            description="The post will be removed from the community feed."
            confirmLabel="Delete post"
            onConfirm={() => remove.mutate(post.id)}
          />
        )}
      </footer>
      {showComments && (
        <div className="mt-3 space-y-3 border-t border-border pt-3">
          {post.comments.length === 0 && (
            <p className="text-sm text-muted-foreground">No comments yet. Be the first to reply.</p>
          )}
          <ul className="space-y-2">
            {post.comments.map((c) => (
              <li key={c.id} className="rounded-xl bg-muted px-3 py-2 text-sm">
                <span className="font-medium text-foreground">{c.author}</span>{" "}
                <span className="text-xs text-muted-foreground">· {formatRelative(c.date)}</span>
                <p className="text-foreground">{c.body}</p>
              </li>
            ))}
          </ul>
          <form onSubmit={submit} className="flex gap-2">
            <Input
              aria-label="Write a comment"
              placeholder="Write a comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <Button type="submit" disabled={comment.trim() === "" || addComment.isPending}>
              Reply
            </Button>
          </form>
        </div>
      )}
    </article>
  );
}

export function CommunityPage() {
  const posts = useQuery(q.posts());
  const [category, setCategory] = useState(ALL);
  const [draft, setDraft] = useState("");
  const [draftCategory, setDraftCategory] = useState<string>("Career Discussion");
  const create = useAction(services.community.createPost, {
    invalidate: ["community"],
    success: "Post published",
    onDone: () => setDraft(""),
  });
  const tooShort = draft.trim().length < 15;
  return (
    <div className="space-y-5">
      <PageHeader
        title="Community"
        description="Success stories, interview experiences, salary discussions, vacancies and referrals from other job seekers."
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-5">
          <Panel title="Share with the community">
            <Textarea
              aria-label="Write a post"
              rows={3}
              placeholder="Share an experience, a private-sector vacancy or a question (at least 15 characters)"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <FilterSelect
                label="Category"
                includeAll={false}
                className="sm:w-56"
                value={draftCategory}
                options={CATEGORIES}
                onChange={setDraftCategory}
              />
              <Button
                disabled={tooShort || create.isPending}
                onClick={() =>
                  create.mutate({ category: draftCategory as PostCategory, body: draft.trim() })
                }
              >
                Post
              </Button>
            </div>
          </Panel>
          <Tabs value={category} onValueChange={setCategory}>
            <TabsList className="no-scrollbar h-auto max-w-full justify-start overflow-x-auto">
              <TabsTrigger value={ALL}>All</TabsTrigger>
              {CATEGORIES.map((c) => (
                <TabsTrigger key={c} value={c}>
                  {c}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Async query={posts}>
            {(all) => {
              const visible = all.filter((p) => category === ALL || p.category === category);
              return visible.length === 0 ? (
                <EmptyState
                  title="No posts in this category yet"
                  description="Start the conversation."
                />
              ) : (
                <div className="space-y-4">
                  {visible.map((p, index) => (
                    <Fragment key={p.id}>
                      <PostCard post={p} />
                      {shouldInsertNativeAd(index, visible.length) && (
                        <AdSlot placement="native" slotId={AD_PLACEMENTS.communityFeedNative} />
                      )}
                    </Fragment>
                  ))}
                </div>
              );
            }}
          </Async>
        </div>
        <aside className="space-y-5">
          <Panel title="People you follow">
            <Async query={posts} loading={null}>
              {(all) => {
                const following = Array.from(
                  new Map(all.filter((p) => p.following).map((p) => [p.author, p])).values(),
                );
                return following.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Follow members to see them here.</p>
                ) : (
                  <ul className="space-y-3">
                    {following.map((p) => (
                      <li key={p.author} className="flex items-center gap-3">
                        <InitialsAvatar
                          initials={p.authorInitials}
                          className="size-9 rounded-full text-xs"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-foreground">
                            {p.author}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {p.authorHeadline}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                );
              }}
            </Async>
          </Panel>
          <Panel title="Community guidelines">
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              <li>Be respectful and genuine.</li>
              <li>Never ask for or offer money for a job.</li>
              <li>Referrals go through the employer's process.</li>
              <li>Report anything suspicious.</li>
            </ul>
          </Panel>
          <AdSlot placement="native" slotId={AD_PLACEMENTS.communitySideNative} />
        </aside>
      </div>
    </div>
  );
}
