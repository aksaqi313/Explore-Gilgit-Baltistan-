import React from "react";
import { useQuery } from "@tanstack/react-query";
import { User, Calendar, Eye, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface BlogPostType {
  id: number;
  title: string;
  content: string;
  excerpt: string | null;
  slug: string;
  imageUrl: string | null;
  category: string | null;
  tags: string[] | null;
  authorName?: string;
  authorId?: number;
  createdAt: string;
  viewCount: number | null;
  isPublished: boolean;
}

const BlogPost: React.FC = () => {
  const {
    data: posts = [],
    isLoading,
    error,
  } = useQuery<BlogPostType[]>({
    queryKey: ["/api/blog"],
    refetchOnWindowFocus: false,
    select: (data) => data.slice(0, 4), // Get only first 4 posts
  });

  const handlePostClick = (slug: string) => {
    window.location.href = `/blog/${slug}`;
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array(4)
          .fill(0)
          .map((_, index) => (
            <article
              key={index}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden w-full"
            >
              <Skeleton className="h-48 w-full" />
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-6 w-full mb-2" />
                <Skeleton className="h-4 w-full mb-1" />
                <Skeleton className="h-4 w-3/4 mb-4" />
                <div className="flex justify-between">
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            </article>
          ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
        <p className="text-red-500 text-lg mb-4">
          Failed to load blog posts. Please try again later.
        </p>
        <button
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
        <p className="text-gray-500 text-lg">
          No blog posts available yet. Check back soon!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {posts.map((post) => (
        <article
          key={post.id}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 w-full flex flex-col"
          aria-labelledby={`post-title-${post.id}`}
        >
          <div className="relative h-48 flex-shrink-0">
            <img
              src={post.imageUrl || "/placeholder-blog.jpg"}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder-blog.jpg";
              }}
            />
            {post.category && (
              <Badge className="absolute top-3 right-3">
                {post.category}
              </Badge>
            )}
          </div>

          <div className="p-6 flex flex-col flex-grow">
            <div className="flex items-center gap-2 mb-2 text-sm text-gray-600 dark:text-gray-400">
              <Calendar className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">
                {post.createdAt
                  ? format(new Date(post.createdAt), "MMM d, yyyy")
                  : "Unknown date"}
              </span>
            </div>

            <h3
              id={`post-title-${post.id}`}
              className="text-lg font-semibold text-gray-900 dark:text-white hover:text-primary transition-colors line-clamp-2 mb-2 flex-grow"
            >
              <button
                onClick={() => handlePostClick(post.slug)}
                className="text-left w-full"
                aria-label={`Read more about ${post.title}`}
              >
                {post.title}
              </button>
            </h3>

            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-4">
              {post.excerpt ||
                post.content.substring(0, 100) +
                  (post.content.length > 100 ? "..." : "")}
            </p>

            <div className="flex justify-between items-center mt-auto">
              <button
                className="text-sm font-medium text-primary hover:text-primary/80 transition-colors flex items-center"
                onClick={() => handlePostClick(post.slug)}
                aria-label={`Read full article: ${post.title}`}
              >
                Read More
                <ArrowRight className="ml-1 w-3 h-3" />
              </button>

              <div className="flex items-center text-sm text-gray-500">
                <Eye className="mr-1 w-4 h-4 flex-shrink-0" />
                <span>{post.viewCount || 0}</span>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
};

export default BlogPost;
