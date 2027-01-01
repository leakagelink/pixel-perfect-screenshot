import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { isoDate } from "../../common/dates";
import { assertPrivateContent, hasGovernmentContent } from "../../common/listing-policy";
import { initialsOf } from "../../common/text";
import { text } from "../../common/validate";

@Injectable()
export class CommunityService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId?: string) {
    const posts = await this.prisma.communityPost.findMany({
      where: { moderation: { not: "Removed" } },
      include: { author: { include: { candidateProfile: true } }, comments: { include: { author: true }, orderBy: { createdAt: "asc" } }, likes: true, reports: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    const following = userId ? new Set((await this.prisma.follow.findMany({ where: { followerId: userId } })).map((item) => item.followeeId)) : new Set<string>();
    return posts.filter((post) => !hasGovernmentContent(post.body)).map((post) => this.toPost(post, userId, following.has(post.authorId)));
  }

  async create(userId: string, category: string, body: string) {
    const cleanedCategory = text(category, "Category", { min: 2, max: 40 });
    const cleanedBody = text(body, "Post", { min: 10, max: 2000 });
    assertPrivateContent([cleanedCategory], [cleanedBody]);
    const post = await this.prisma.communityPost.create({ data: { authorId: userId, category: cleanedCategory, body: cleanedBody } });
    return (await this.list(userId)).find((item) => item.id === post.id);
  }

  async toggleLike(userId: string, postId: string) {
    const existing = await this.prisma.communityLike.findUnique({ where: { postId_userId: { postId, userId } } });
    if (existing) await this.prisma.communityLike.delete({ where: { postId_userId: { postId, userId } } });
    else await this.prisma.communityLike.create({ data: { postId, userId } });
    return this.requirePost(userId, postId);
  }

  async toggleFollow(userId: string, postId: string) {
    const post = await this.prisma.communityPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException("Post not found");
    if (post.authorId === userId) return this.requirePost(userId, postId);
    const existing = await this.prisma.follow.findUnique({ where: { followerId_followeeId: { followerId: userId, followeeId: post.authorId } } });
    if (existing) await this.prisma.follow.delete({ where: { followerId_followeeId: { followerId: userId, followeeId: post.authorId } } });
    else await this.prisma.follow.create({ data: { followerId: userId, followeeId: post.authorId } });
    return this.requirePost(userId, postId);
  }

  async addComment(userId: string, postId: string, body: string) {
    const cleaned = text(body, "Comment", { min: 2, max: 1000 });
    assertPrivateContent([], [cleaned]);
    await this.prisma.communityComment.create({ data: { postId, authorId: userId, body: cleaned } });
    return this.requirePost(userId, postId);
  }

  async deletePost(userId: string, postId: string) {
    const post = await this.prisma.communityPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException("Post not found");
    if (post.authorId !== userId) throw new ForbiddenException("You can delete only your own posts");
    await this.prisma.communityPost.update({ where: { id: postId }, data: { moderation: "Removed" } });
    return { ok: true };
  }

  async report(userId: string, postId: string) {
    await this.prisma.communityReport.create({ data: { postId, reporterId: userId } });
    await this.prisma.communityPost.update({ where: { id: postId }, data: { moderation: "Under review" } });
    return this.requirePost(userId, postId);
  }

  private async requirePost(userId: string, postId: string) {
    const post = (await this.list(userId)).find((item) => item.id === postId);
    if (!post) throw new NotFoundException("Post not found");
    return post;
  }

  private toPost(
    post: {
      id: string; category: string; body: string; moderation: string; createdAt: Date; authorId: string;
      author: { name: string; candidateProfile: { headline: string; city: string; showCityInCommunity: boolean } | null };
      comments: { id: string; body: string; createdAt: Date; author: { name: string } }[];
      likes: { userId: string }[];
      reports: { reporterId: string }[];
    },
    userId: string | undefined,
    following: boolean,
  ) {
    return {
      id: post.id,
      author: post.author.name,
      authorInitials: initialsOf(post.author.name),
      authorHeadline: post.author.candidateProfile?.headline ?? "",
      city: post.author.candidateProfile?.showCityInCommunity === false ? "" : (post.author.candidateProfile?.city ?? ""),
      category: post.category,
      body: post.body,
      likes: post.likes.length,
      liked: Boolean(userId && post.likes.some((like) => like.userId === userId)),
      following,
      reported: Boolean(userId && post.reports.some((report) => report.reporterId === userId)),
      mine: Boolean(userId && post.authorId === userId),
      moderation: post.moderation === "Under review" ? "Under review" : "Published",
      comments: post.comments.filter((comment) => !hasGovernmentContent(comment.body)).map((comment) => ({ id: comment.id, author: comment.author.name, body: comment.body, date: isoDate(comment.createdAt) })),
      date: isoDate(post.createdAt),
    };
  }
}
