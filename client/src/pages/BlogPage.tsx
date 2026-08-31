"use client";

import type React from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { format } from "date-fns";
import { CalendarIcon, User, Tag, ArrowLeft, Eye, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import Navigation from "./user/Navigation";
import Footer from "./user/Footer";

// Define the BlogPost type
interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt?: string;
  authorId?: number;
  category?: string;
  tags?: string[];
  viewCount?: number;
}

// Extended type with author information
interface BlogPostWithAuthor extends Omit<BlogPost, "authorId"> {
  authorName?: string;
  authorId?: number;
}

// API functions for fetching blog data
const fetchAllPosts = async (): Promise<BlogPostWithAuthor[]> => {
  const response = await fetch("/api/blog");
  if (!response.ok) {
    throw new Error("Failed to fetch blog posts");
  }
  return response.json();
};

const fetchPostBySlug = async (slug: string): Promise<BlogPostWithAuthor> => {
  const response = await fetch(`/api/blog/${slug}`);
  if (!response.ok) {
    throw new Error("Failed to fetch blog post");
  }
  return response.json();
};

const BlogListPage: React.FC = () => {
  const { toast } = useToast();

  // Fetch all blog posts
  const {
    data: posts = [],
    isLoading,
    error,
  } = useQuery<BlogPostWithAuthor[]>({
    queryKey: ["/api/blog"],
    queryFn: fetchAllPosts,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="container px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-center">
          Our Blog
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array(6)
            .fill(0)
            .map((_, i) => (
              <Card key={i} className="overflow-hidden flex flex-col h-full">
                <div className="h-40 sm:h-48 bg-muted">
                  <Skeleton className="h-full w-full" />
                </div>
                <CardHeader className="pb-2 px-4 pt-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent className="flex-grow px-4">
                  <Skeleton className="h-16 sm:h-24 w-full" />
                </CardContent>
                <CardFooter className="px-4 pb-4">
                  <Skeleton className="h-9 w-full" />
                </CardFooter>
              </Card>
            ))}
        </div>
      </div>
    );
  }

  if (error) {
    toast({
      title: "Error",
      description: "Failed to load blog posts. Please try again later.",
      variant: "destructive",
    });

    return (
      <div className="container px-4 sm:px-6 py-6 sm:py-8 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">
          Our Blog
        </h1>
        <div className="py-8 sm:py-12">
          <p className="text-red-500 mb-4">
            Failed to load blog posts. Please try again later.
          </p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-7xl mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-6 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-3">
          Our Travel Blog
        </h1>
        <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto px-2">
          Discover travel tips, destination guides, and insider advice for your
          next adventure
        </p>
      </div>

      {!posts || posts.length === 0 ? (
        <div className="text-center py-12 sm:py-16 bg-gray-50 dark:bg-gray-800 rounded-lg border">
          <p className="text-base sm:text-lg text-muted-foreground">
            No blog posts available yet. Check back soon!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {posts.map((post) => (
            <Card
              key={post.id}
              className="overflow-hidden flex flex-col h-full hover:shadow-lg transition-shadow duration-300 border"
            >
              <div className="relative">
                {post.imageUrl ? (
                  <div className="h-40 sm:h-48 md:h-52 overflow-hidden">
                    <img
                      src={post.imageUrl || "/placeholder.svg"}
                      alt={post.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="h-40 sm:h-48 md:h-52 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <Globe className="h-12 w-12 sm:h-16 sm:w-16 text-gray-300 dark:text-gray-600" />
                  </div>
                )}
                {post.category && (
                  <Badge className="absolute top-3 right-3" variant="secondary">
                    {post.category}
                  </Badge>
                )}
              </div>

              <CardHeader className="pb-2 px-4 pt-4">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground mb-2">
                  <CalendarIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span>
                    {post.createdAt
                      ? format(new Date(post.createdAt), "MMM d, yyyy")
                      : "Unknown date"}
                  </span>
                </div>
                <CardTitle className="text-lg sm:text-xl line-clamp-2 hover:text-primary transition-colors">
                  <a
                    href={`/blog/${post.slug}`}
                    className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded"
                  >
                    {post.title}
                  </a>
                </CardTitle>
                <CardDescription className="flex items-center text-xs mt-1">
                  <User className="h-3 w-3 mr-1" />
                  {post.authorName || "Admin"}
                  {post.viewCount !== null && post.viewCount > 0 && (
                    <span className="flex items-center ml-3">
                      <Eye className="h-3 w-3 mr-1" />
                      {post.viewCount} views
                    </span>
                  )}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-grow px-4">
                <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3">
                  {post.excerpt ||
                    (post.content
                      ? post.content.substring(0, 150) + "..."
                      : "No content available")}
                </p>
              </CardContent>

              <CardFooter className="px-4 pb-4">
                <Button
                  variant="default"
                  className="w-full text-sm sm:text-base"
                  asChild
                >
                  <a
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center justify-center"
                  >
                    Read More
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </a>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const BlogPostDetail: React.FC = () => {
  const [, params] = useRoute("/blog/:slug");
  const slug = params?.slug;
  const { toast } = useToast();

  // Fetch blog post by slug
  const {
    data: post,
    isLoading,
    error,
  } = useQuery<BlogPostWithAuthor>({
    queryKey: [`/api/blog/${slug}`],
    queryFn: () => fetchPostBySlug(slug as string),
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="container px-4 sm:px-6 py-6 sm:py-8">
        <Button variant="ghost" className="mb-4" asChild>
          <a href="/blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blog
          </a>
        </Button>
        <div className="space-y-4">
          <Skeleton className="h-8 sm:h-10 w-full sm:w-3/4" />
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <Skeleton className="h-4 w-20 sm:w-32" />
            <Skeleton className="h-4 w-20 sm:w-32" />
          </div>
          <Skeleton className="h-48 sm:h-64 w-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full sm:w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    toast({
      title: "Error",
      description: "Failed to load blog post. Please try again later.",
      variant: "destructive",
    });

    return (
      <div className="container px-4 sm:px-6 py-6 sm:py-8">
        <Button variant="ghost" className="mb-4" asChild>
          <a href="/blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blog
          </a>
        </Button>
        <div className="text-center py-8 sm:py-12">
          <p className="text-red-500 mb-4">
            Failed to load blog post. Please try again later.
          </p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-7xl mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        className="mb-4 sm:mb-6 group hover:bg-primary/10"
        asChild
      >
        <a href="/blog" className="flex items-center">
          <ArrowLeft className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:-translate-x-1" />
          Back to Blog
        </a>
      </Button>

      <div className="max-w-4xl mx-auto">
        {post.imageUrl && (
          <div className="relative w-full h-48 sm:h-64 md:h-80 lg:h-96 mb-6 sm:mb-8 overflow-hidden rounded-lg sm:rounded-xl">
            <img
              src={post.imageUrl || "/placeholder.svg"}
              alt={post.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            {post.category && (
              <Badge
                className="absolute top-3 sm:top-4 right-3 sm:right-4 text-xs sm:text-sm"
                variant="secondary"
              >
                {post.category}
              </Badge>
            )}
          </div>
        )}

        <article className="prose prose-sm sm:prose prose-slate dark:prose-invert lg:prose-lg mx-auto">
          <h1 className="mb-3 sm:mb-4 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center text-xs sm:text-sm text-muted-foreground mb-6 sm:mb-8 pb-4 sm:pb-6 border-b not-prose">
            <div className="flex items-center mr-4 sm:mr-6 mb-2">
              <User className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span>{post.authorName || "Admin"}</span>
            </div>
            <div className="flex items-center mr-4 sm:mr-6 mb-2">
              <CalendarIcon className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span>
                {post.createdAt
                  ? format(new Date(post.createdAt), "MMM d, yyyy")
                  : "Unknown date"}
              </span>
            </div>
            <div className="flex items-center mb-2">
              <Eye className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span>{post.viewCount || 0} views</span>
            </div>
          </div>

          <div className="blog-content">
            <div
              className="prose prose-sm sm:prose prose-slate dark:prose-invert lg:prose-lg max-w-none"
              dangerouslySetInnerHTML={{
                __html: post.content
                  ? post.content
                      .replace(/\n/g, "<br />")
                      .replace(
                        /<h2>/g,
                        '<h2 class="mt-6 sm:mt-8 mb-3 sm:mb-4 text-xl sm:text-2xl font-bold">',
                      )
                      .replace(
                        /<h3>/g,
                        '<h3 class="mt-5 sm:mt-6 mb-2 sm:mb-3 text-lg sm:text-xl font-bold">',
                      )
                  : "",
              }}
            />
          </div>

          {Array.isArray(post.tags) && post.tags.length > 0 && (
            <div className="mt-8 sm:mt-10 pt-4 sm:pt-6 border-t not-prose">
              <h3 className="text-base sm:text-lg font-semibold mb-2">Tags</h3>
              <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
                {post.tags.map((tag: string, index: number) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="px-2 sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm"
                  >
                    <Tag className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-muted-foreground" />
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 sm:mt-12 pt-4 sm:pt-6 border-t not-prose">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">
              Share this post
            </h3>
            <div className="flex items-center gap-2 sm:gap-3">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full w-8 h-8 sm:w-10 sm:h-10 p-0"
                onClick={() => {
                  window.open(
                    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
                    "_blank",
                  );
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  className="sm:w-4 sm:h-4"
                >
                  <path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791.157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951z" />
                </svg>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full w-8 h-8 sm:w-10 sm:h-10 p-0"
                onClick={() => {
                  window.open(
                    `https://twitter.com/intent/tweet?text=${encodeURIComponent(
                      post.title,
                    )}&url=${encodeURIComponent(window.location.href)}`,
                    "_blank",
                  );
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  className="sm:w-4 sm:h-4"
                >
                  <path d="M5.026 15c6.038 0 9.341-5.003 9.341-9.334 0-.14 0-.282-.006-.422A6.685 6.685 0 0 0 16 3.542a6.658 6.658 0 0 1-1.889.518 3.301 3.301 0 0 0 1.447-1.817 6.533 6.533 0 0 1-2.087.793A3.286 3.286 0 0 0 7.875 6.03a9.325 9.325 0 0 1-6.767-3.429 3.289 3.289 0 0 0 1.018 4.382A3.323 3.323 0 0 1 .64 6.575v.045a3.288 3.288 0 0 0 2.632 3.218 3.203 3.203 0 0 1-.865.115 3.23 3.23 0 0 1-.614-.057 3.283 3.283 0 0 0 3.067 2.277A6.588 6.588 0 0 1 .78 13.58a6.32 6.32 0 0 1-.78-.045A9.344 9.344 0 0 0 5.026 15z" />
                </svg>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full w-8 h-8 sm:w-10 sm:h-10 p-0"
                onClick={() => {
                  window.open(
                    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
                    "_blank",
                  );
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  className="sm:w-4 sm:h-4"
                >
                  <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016a5.54 5.54 0 0 1 .016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z" />
                </svg>
              </Button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};

// Component to display blog posts filtered by category
const CategoryBlogList: React.FC<{ category: string }> = ({ category }) => {
  const { toast } = useToast();
  const decodedCategory = decodeURIComponent(category);
  const displayCategory =
    decodedCategory === "weather-updates" ? "Weather Updates" : decodedCategory;

  // Fetch blog posts filtered by category
  const {
    data: posts = [],
    isLoading,
    error,
  } = useQuery<BlogPostWithAuthor[]>({
    queryKey: [`/api/blog/category/${category}`],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/blog`);
        if (!response.ok) {
          throw new Error("Failed to fetch blog posts");
        }
        const allPosts = await response.json();
        // Client-side filtering by category
        return allPosts.filter(
          (post: BlogPostWithAuthor) =>
            post.category &&
            post.category.toLowerCase() === decodedCategory.toLowerCase(),
        );
      } catch (error) {
        console.error("Error fetching category posts:", error);
        throw error;
      }
    },
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="container px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-center">
          {displayCategory} Articles
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array(6)
            .fill(0)
            .map((_, i) => (
              <Card key={i} className="overflow-hidden flex flex-col h-full">
                <div className="h-40 sm:h-48 bg-muted">
                  <Skeleton className="h-full w-full" />
                </div>
                <CardHeader className="pb-2 px-4 pt-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent className="flex-grow px-4">
                  <Skeleton className="h-16 sm:h-24 w-full" />
                </CardContent>
                <CardFooter className="px-4 pb-4">
                  <Skeleton className="h-9 w-full" />
                </CardFooter>
              </Card>
            ))}
        </div>
      </div>
    );
  }

  if (error) {
    toast({
      title: "Error",
      description: `Failed to load ${displayCategory} posts. Please try again later.`,
      variant: "destructive",
    });
  }

  return (
    <div className="container max-w-7xl mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center mb-6">
        <Button variant="ghost" className="group mr-4" asChild>
          <a href="/blog" className="flex items-center">
            <ArrowLeft className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:-translate-x-1" />
            Back to All Posts
          </a>
        </Button>
        <h1 className="text-2xl sm:text-3xl font-bold">
          {displayCategory} Articles
        </h1>
      </div>

      {!posts || posts.length === 0 ? (
        <div className="text-center py-12 sm:py-16 bg-gray-50 dark:bg-gray-800 rounded-lg border">
          <p className="text-base sm:text-lg text-muted-foreground">
            No posts found in the {displayCategory} category. Check back soon!
          </p>
          <Button variant="outline" className="mt-4" asChild>
            <a href="/blog">View all blog posts</a>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {posts.map((post) => (
            <Card
              key={post.id}
              className="overflow-hidden flex flex-col h-full hover:shadow-lg transition-shadow duration-300 border"
            >
              <div className="relative">
                {post.imageUrl ? (
                  <div className="h-40 sm:h-48 md:h-52 overflow-hidden">
                    <img
                      src={post.imageUrl || "/placeholder.svg"}
                      alt={post.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="h-40 sm:h-48 md:h-52 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <Globe className="h-12 w-12 sm:h-16 sm:w-16 text-gray-300 dark:text-gray-600" />
                  </div>
                )}
                {post.category && (
                  <Badge className="absolute top-3 right-3" variant="secondary">
                    {post.category}
                  </Badge>
                )}
              </div>

              <CardHeader className="pb-2 px-4 pt-4">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground mb-2">
                  <CalendarIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span>
                    {post.createdAt
                      ? format(new Date(post.createdAt), "MMM d, yyyy")
                      : "Unknown date"}
                  </span>
                </div>
                <CardTitle className="text-lg sm:text-xl line-clamp-2 hover:text-primary transition-colors">
                  <a
                    href={`/blog/${post.slug}`}
                    className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded"
                  >
                    {post.title}
                  </a>
                </CardTitle>
                <CardDescription className="flex items-center text-xs mt-1">
                  <User className="h-3 w-3 mr-1" />
                  {post.authorName || "Admin"}
                  {post.viewCount !== null && post.viewCount > 0 && (
                    <span className="flex items-center ml-3">
                      <Eye className="h-3 w-3 mr-1" />
                      {post.viewCount} views
                    </span>
                  )}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-grow px-4">
                <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3">
                  {post.excerpt ||
                    (post.content
                      ? post.content.substring(0, 150) + "..."
                      : "No content available")}
                </p>
              </CardContent>

              <CardFooter className="px-4 pb-4">
                <Button
                  variant="default"
                  className="w-full text-sm sm:text-base"
                  asChild
                >
                  <a
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center justify-center"
                  >
                    Read More
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </a>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const BlogPage: React.FC = () => {
  const [slugMatch, slugParams] = useRoute("/blog/:slug");
  const [categoryMatch, categoryParams] = useRoute("/blog/category/:category");

  let content;
  if (slugMatch && slugParams?.slug) {
    content = <BlogPostDetail />;
  } else if (categoryMatch && categoryParams?.category) {
    content = <CategoryBlogList category={categoryParams.category} />;
  } else {
    content = <BlogListPage />;
  }

  return (
    <>
      <Navigation />
      <main>{content}</main>
      <Footer />
    </>
  );
};

export default BlogPage;
