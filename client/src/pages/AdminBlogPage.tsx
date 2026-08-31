"use client";

import React, { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";
import {
  Loader2,
  Trash2,
  Edit,
  PlusCircle,
  X,
  Check,
  ImageIcon,
  Calendar,
  User,
  Eye,
  FileText,
  Search,
  Filter,
  SortAsc,
  SortDesc,
  RefreshCw,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from "lucide-react";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { BlogPost } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import AdminLayout from "@/components/admin/AdminLayout";

// Form validation schema for blog posts
const formSchema = z.object({
  title: z.string().min(3, {
    message: "Title must be at least 3 characters.",
  }),
  content: z.string().min(10, {
    message: "Content must be at least 10 characters.",
  }),
  excerpt: z
    .string()
    .max(200, {
      message: "Excerpt must be no more than 200 characters.",
    })
    .optional(),
  category: z.string().optional(),
  tags: z.string().optional(),
  isPublished: z.boolean().default(true),
  scheduledPublish: z.boolean().default(false),
  publishDate: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface PostWithAuthor extends BlogPost {
  users?: {
    name: string;
  };
}

const CATEGORIES = [
  "Travel Tips",
  "Destinations",
  "Food & Cuisine",
  "Adventure",
  "Culture",
  "Budget Travel",
  "Luxury Travel",
  "Photography",
  "Solo Travel",
  "Family Travel",
];

const AdminBlogPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedPost, setSelectedPost] = useState<PostWithAuthor | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [postsPerPage] = useState(5);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();

  // Fetch blog posts
  const {
    data: posts = [],
    isLoading,
    error,
    refetch,
  } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/admin/blog"],
    refetchOnWindowFocus: false,
    retry: 1,
    enabled: !!user && user.user_type === "admin",
  });

  // Initialize form with React Hook Form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      excerpt: "",
      category: "",
      tags: "",
      isPublished: true,
      scheduledPublish: false,
      publishDate: "",
    },
  });

  // Watch form values for preview
  const watchedValues = form.watch();

  // Create a new blog post
  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return apiRequest({
        method: "POST",
        endpoint: "/api/admin/blog",
        data,
        isFormData: true,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Blog post created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog"] });
      resetForm();
    },
    onError: (error) => {
      console.error("Error creating blog post:", error);
      toast({
        title: "Error",
        description: "Failed to create blog post. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update an existing blog post
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: FormData }) => {
      return apiRequest({
        method: "PUT",
        endpoint: `/api/admin/blog/${id}`,
        data,
        isFormData: true,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Blog post updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog"] });
      resetForm();
    },
    onError: (error) => {
      console.error("Error updating blog post:", error);
      toast({
        title: "Error",
        description: "Failed to update blog post. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete a blog post
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest({
        method: "DELETE",
        endpoint: `/api/admin/blog/${id}`,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Blog post deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog"] });
      setSelectedPost(null);
    },
    onError: (error) => {
      console.error("Error deleting blog post:", error);
      toast({
        title: "Error",
        description: "Failed to delete blog post. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Toggle publish status
  const togglePublishMutation = useMutation({
    mutationFn: async ({
      id,
      isPublished,
    }: {
      id: number;
      isPublished: boolean;
    }) => {
      return apiRequest({
        method: "PATCH",
        endpoint: `/api/admin/blog/${id}/publish`,
        data: { isPublished },
      });
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Post status updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog"] });
    },
    onError: (error) => {
      console.error("Error updating publish status:", error);
      toast({
        title: "Error",
        description: "Failed to update post status. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  const onSubmit = (values: FormValues) => {
    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("content", values.content);

    if (values.excerpt) {
      formData.append("excerpt", values.excerpt);
    }

    if (values.category) {
      formData.append("category", values.category);
    }

    if (values.tags) {
      formData.append(
        "tags",
        JSON.stringify(values.tags.split(",").map((tag) => tag.trim())),
      );
    }

    formData.append("isPublished", values.isPublished.toString());

    if (values.scheduledPublish && values.publishDate) {
      formData.append("scheduledPublish", "true");
      formData.append("publishDate", values.publishDate);
    }

    if (image) {
      formData.append("image", image);
    }

    if (isEditing && selectedPost) {
      // Get the correct ID from the post object
      const postId = selectedPost.id;

      if (!postId || isNaN(postId)) {
        toast({
          title: "Error",
          description: "Invalid blog post ID. Cannot update this post.",
          variant: "destructive",
        });
        return;
      }

      console.log("Updating blog post with ID:", postId);
      updateMutation.mutate({ id: postId, data: formData });
    } else {
      console.log("Creating new blog post");
      createMutation.mutate(formData);
    }
  };

  // Handle image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);

      // Create preview URL
      const fileReader = new FileReader();
      fileReader.onload = () => {
        setPreviewUrl(fileReader.result as string);
      };
      fileReader.readAsDataURL(file);
    }
  };

  // Handle drag and drop for images
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        setImage(file);

        // Create preview URL
        const fileReader = new FileReader();
        fileReader.onload = () => {
          setPreviewUrl(fileReader.result as string);
        };
        fileReader.readAsDataURL(file);
      } else {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file.",
          variant: "destructive",
        });
      }
    }
  };

  // Reset form
  const resetForm = () => {
    form.reset({
      title: "",
      content: "",
      excerpt: "",
      category: "",
      tags: "",
      isPublished: true,
      scheduledPublish: false,
      publishDate: "",
    });
    setImage(null);
    setPreviewUrl(null);
    setIsEditing(false);
    setSelectedPost(null);
    setIsPreviewMode(false);
  };

  // Edit a blog post
  const handleEdit = (postItem: any) => {
    // Handle different response formats - the API may return nested objects
    const post = postItem.blog_posts || postItem;

    // Log the post data for debugging
    console.log("Editing post:", post);

    // Make sure we have a valid post
    if (!post || !post.id || isNaN(post.id)) {
      toast({
        title: "Error",
        description: "Invalid blog post data. Cannot edit this post.",
        variant: "destructive",
      });
      return;
    }

    setSelectedPost(post);
    setIsEditing(true);

    // Set form values with safety checks for undefined values
    form.reset({
      title: post.title || "",
      content: post.content || "",
      excerpt: post.excerpt || "",
      category: post.category || "",
      tags: Array.isArray(post.tags) ? post.tags.join(", ") : "",
      isPublished: post.isPublished !== undefined ? post.isPublished : true,
      scheduledPublish: post.scheduledPublish || false,
      publishDate: post.publishDate || "",
    });

    // Set preview image if it exists
    if (post.imageUrl) {
      setPreviewUrl(post.imageUrl);
    }

    // Automatically switch to the create/edit tab
    setTimeout(() => {
      const createTabTrigger = document.querySelector(
        '[data-state="inactive"][value="create"]',
      );
      if (createTabTrigger) {
        (createTabTrigger as HTMLElement).click();
      }
    }, 100);
  };

  // Delete a blog post
  const handleDelete = (id: number) => {
    if (!id || isNaN(id)) {
      toast({
        title: "Error",
        description: "Invalid blog post ID. Cannot delete this post.",
        variant: "destructive",
      });
      return;
    }
    console.log("Deleting blog post with ID:", id);
    deleteMutation.mutate(id);
  };

  // Toggle publish status
  const handleTogglePublish = (id: number, currentStatus: boolean) => {
    if (!id || isNaN(id)) {
      toast({
        title: "Error",
        description: "Invalid blog post ID. Cannot update status.",
        variant: "destructive",
      });
      return;
    }
    togglePublishMutation.mutate({ id, isPublished: !currentStatus });
  };

  // Insert text at cursor position in textarea
  const insertTextAtCursor = (text: string) => {
    if (!editorRef.current) return;

    const textarea = editorRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const value = textarea.value;

    textarea.value = value.substring(0, start) + text + value.substring(end);

    // Update form value
    form.setValue("content", textarea.value);

    // Set cursor position after inserted text
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = start + text.length;
      textarea.selectionEnd = start + text.length;
    }, 0);
  };

  // Filter and sort posts
  const filteredPosts = posts
    .filter((post) => {
      const postData = post.blog_posts || post;
      const matchesSearch =
        searchTerm === "" ||
        (postData.title &&
          postData.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (postData.content &&
          postData.content.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCategory =
        filterCategory === "" || postData.category === filterCategory;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      const postA = a.blog_posts || a;
      const postB = b.blog_posts || b;

      if (sortBy === "newest") {
        return (
          new Date(postB.createdAt || 0).getTime() -
          new Date(postA.createdAt || 0).getTime()
        );
      } else if (sortBy === "oldest") {
        return (
          new Date(postA.createdAt || 0).getTime() -
          new Date(postB.createdAt || 0).getTime()
        );
      } else if (sortBy === "title-asc") {
        return (postA.title || "").localeCompare(postB.title || "");
      } else if (sortBy === "title-desc") {
        return (postB.title || "").localeCompare(postA.title || "");
      } else if (sortBy === "views") {
        return (postB.viewCount || 0) - (postA.viewCount || 0);
      }
      return 0;
    });

  // Pagination
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

  // Change page
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  // Render blog posts list
  const renderPosts = () => {
    if (isLoading) {
      return Array(3)
        .fill(0)
        .map((_, index) => (
          <Card key={index} className="mb-4">
            <CardHeader className="pb-2">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-24 w-full mb-4" />
              <div className="flex justify-between items-center">
                <Skeleton className="h-8 w-20" />
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
              </div>
            </CardContent>
          </Card>
        ));
    }

    if (error) {
      return (
        <div className="text-center py-10">
          <p className="text-red-500">
            Error loading blog posts. Please try again.
          </p>
          <Button onClick={() => refetch()} className="mt-4">
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </div>
      );
    }

    if (!filteredPosts || filteredPosts.length === 0) {
      return (
        <div className="text-center py-10">
          {searchTerm || filterCategory ? (
            <>
              <p className="text-gray-500">No matching blog posts found.</p>
              <Button
                onClick={() => {
                  setSearchTerm("");
                  setFilterCategory("");
                }}
                className="mt-4"
              >
                Clear Filters
              </Button>
            </>
          ) : (
            <>
              <p className="text-gray-500">
                No blog posts found. Create your first post!
              </p>
              <Button
                onClick={() => {
                  resetForm();
                  setTimeout(() => {
                    const createTabTrigger = document.querySelector(
                      '[data-state="inactive"][value="create"]',
                    );
                    if (createTabTrigger) {
                      (createTabTrigger as HTMLElement).click();
                    }
                  }, 100);
                }}
                className="mt-4"
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New Post
              </Button>
            </>
          )}
        </div>
      );
    }

    return currentPosts
      .map((postItem: any) => {
        // Handle different response formats - the API may return nested objects
        const post = postItem.blog_posts || postItem;
        const user = postItem.users || {};

        // Make sure we have a valid ID for this post
        if (!post.id || isNaN(post.id)) {
          console.error("Invalid post data:", post);
          return null;
        }

        return (
          <Card
            key={post.id}
            className="mb-4 group hover:shadow-md transition-shadow duration-200"
          >
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors duration-200">
                    {post.title}
                  </CardTitle>
                  <CardDescription className="flex flex-wrap items-center mt-1 gap-x-3 gap-y-1">
                    <span className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {post.createdAt
                        ? format(new Date(post.createdAt), "MMM d, yyyy")
                        : "Unknown date"}
                    </span>
                    <span className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      {user.name || "Admin"}
                    </span>
                    {post.viewCount && post.viewCount > 0 && (
                      <span className="flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        {post.viewCount} views
                      </span>
                    )}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Switch
                          checked={post.isPublished}
                          onCheckedChange={() =>
                            handleTogglePublish(post.id, post.isPublished)
                          }
                          className="data-[state=checked]:bg-green-500"
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        {post.isPublished ? "Published" : "Draft"}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  <Badge
                    variant={post.isPublished ? "default" : "outline"}
                    className={cn(
                      "transition-colors",
                      post.isPublished
                        ? "bg-green-500 hover:bg-green-600"
                        : "text-amber-500 border-amber-200",
                    )}
                  >
                    {post.isPublished ? "Published" : "Draft"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-[1fr_2fr] gap-4">
                {post.imageUrl ? (
                  <div className="relative w-full h-32 md:h-40 overflow-hidden rounded-md">
                    <img
                      src={post.imageUrl || "/placeholder.svg"}
                      alt={post.title}
                      className="absolute w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="relative w-full h-32 md:h-40 bg-muted flex items-center justify-center rounded-md">
                    <ImageIcon className="h-10 w-10 text-muted-foreground" />
                  </div>
                )}
                <div className="flex flex-col justify-between">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {post.excerpt ||
                      (post.content
                        ? post.content.substring(0, 150) + "..."
                        : "No content")}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {post.category && (
                      <Badge
                        variant="secondary"
                        className="bg-slate-100 text-slate-800"
                      >
                        {post.category}
                      </Badge>
                    )}
                    {post.tags &&
                      Array.isArray(post.tags) &&
                      post.tags.slice(0, 3).map((tag, index) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className="text-xs"
                        >
                          {tag}
                        </Badge>
                      ))}
                    {post.tags &&
                      Array.isArray(post.tags) &&
                      post.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{post.tags.length - 3} more
                        </Badge>
                      )}
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEdit(postItem)}
                className="group-hover:border-primary group-hover:text-primary transition-colors duration-200"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleEdit(postItem)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      handleTogglePublish(post.id, post.isPublished)
                    }
                  >
                    {post.isPublished ? (
                      <>
                        <X className="h-4 w-4 mr-2" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Publish
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleDelete(post.id)}
                    className="text-red-500 focus:text-red-500"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardFooter>
          </Card>
        );
      })
      .filter(Boolean);
  };

  // Render blog post form
  const renderForm = () => {
    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex gap-4 flex-col md:flex-row">
            <div className="flex-1">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Post Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter post title"
                        {...field}
                        className="transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-1"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full md:w-1/3">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-1">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-slate-50 dark:bg-slate-900">
            <div className="flex justify-between items-center mb-2">
              <FormLabel className="mb-0">Content</FormLabel>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsPreviewMode(!isPreviewMode)}
                  className="text-xs h-8"
                >
                  {isPreviewMode ? "Edit" : "Preview"}
                </Button>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-xs h-8"
                    >
                      Insert
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-56 p-2">
                    <div className="grid gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() => insertTextAtCursor("# Heading 1")}
                      >
                        Heading 1
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() => insertTextAtCursor("## Heading 2")}
                      >
                        Heading 2
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() => insertTextAtCursor("### Heading 3")}
                      >
                        Heading 3
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() => insertTextAtCursor("**Bold text**")}
                      >
                        Bold
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() => insertTextAtCursor("*Italic text*")}
                      >
                        Italic
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() =>
                          insertTextAtCursor("[Link text](https://example.com)")
                        }
                      >
                        Link
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() =>
                          insertTextAtCursor(
                            "- List item\n- List item\n- List item",
                          )
                        }
                      >
                        Bullet List
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() =>
                          insertTextAtCursor(
                            "1. List item\n2. List item\n3. List item",
                          )
                        }
                      >
                        Numbered List
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() => insertTextAtCursor("> Blockquote text")}
                      >
                        Blockquote
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="justify-start"
                        onClick={() =>
                          insertTextAtCursor("```\ncode block\n```")
                        }
                      >
                        Code Block
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {isPreviewMode ? (
              <div className="min-h-[200px] p-4 border rounded-md bg-white dark:bg-gray-800 prose prose-sm max-w-none">
                {/* This would be a markdown preview component in a real app */}
                <div
                  dangerouslySetInnerHTML={{
                    __html: watchedValues.content.replace(/\n/g, "<br />"),
                  }}
                />
              </div>
            ) : (
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="Write your blog content here..."
                        className="min-h-[200px] transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-1"
                        {...field}
                        ref={(e) => {
                          editorRef.current = e as HTMLTextAreaElement;
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>

          <FormField
            control={form.control}
            name="excerpt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Excerpt</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="A short summary of your post (optional)"
                    className="min-h-[80px] transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-1"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  If left empty, an excerpt will be generated from the content.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-4 flex-col md:flex-row">
            <div className="flex-1">
              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter tags separated by commas"
                        {...field}
                        className="transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-1"
                      />
                    </FormControl>
                    <FormDescription>
                      E.g. travel, adventure, europe
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="w-full md:w-1/3">
              <div className="grid gap-4">
                <FormField
                  control={form.control}
                  name="isPublished"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Published</FormLabel>
                        <FormDescription>Make this post public</FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="data-[state=checked]:bg-green-500"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="scheduledPublish"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Schedule</FormLabel>
                        <FormDescription>Schedule for later</FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          {form.watch("scheduledPublish") && (
            <FormField
              control={form.control}
              name="publishDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Publish Date</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      {...field}
                      className="transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-1"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <div
            className={cn(
              "border rounded-lg p-4 transition-colors",
              dragActive
                ? "bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800"
                : "bg-slate-50 dark:bg-slate-900",
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <FormLabel className="mb-2 block">Featured Image</FormLabel>
            <div className="flex items-center gap-4">
              {previewUrl ? (
                <div className="relative w-32 h-32 rounded-lg overflow-hidden border">
                  <img
                    src={previewUrl || "/placeholder.svg"}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6 rounded-full"
                    onClick={() => {
                      setPreviewUrl(null);
                      setImage(null);
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <div
                  className="w-32 h-32 rounded-lg border flex flex-col items-center justify-center bg-muted cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImageIcon className="h-10 w-10 text-muted-foreground mb-2" />
                  <span className="text-xs text-muted-foreground">
                    Click or drop
                  </span>
                </div>
              )}
              <div className="flex-1">
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="mb-2 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-1"
                />
                <FormDescription>
                  Upload a featured image for your blog post (optional). You can
                  also drag and drop an image onto this area.
                </FormDescription>
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="transition-all duration-200 hover:bg-slate-100"
            >
              {isEditing ? "Cancel" : "Reset"}
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="transition-all duration-200 bg-green-600 hover:bg-green-700"
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isEditing ? "Update Post" : "Create Post"}
            </Button>
          </div>
        </form>
      </Form>
    );
  };

  return (
    <AdminLayout title="Blog Management">
      <div className="space-y-6">
        <Tabs defaultValue="list" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="list">Blog Posts</TabsTrigger>
            <TabsTrigger value="create">{isEditing ? "Edit Post" : "Create Post"}</TabsTrigger>
            {isPreviewMode && <TabsTrigger value="preview">Preview</TabsTrigger>}
          </TabsList>

          <TabsContent value="list" className="mt-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border p-4 mb-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                <h2 className="text-xl font-semibold">All Blog Posts</h2>
                <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search posts..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="pl-8"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select
                      value={filterCategory}
                      onValueChange={(value) => {
                        setFilterCategory(value);
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger className="w-full sm:w-40">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={sortBy}
                      onValueChange={(value) => {
                        setSortBy(value);
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger className="w-full sm:w-40">
                        <ArrowUpDown className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">
                          <SortDesc className="h-4 w-4 mr-2 inline" />
                          Newest First
                        </SelectItem>
                        <SelectItem value="oldest">
                          <SortAsc className="h-4 w-4 mr-2 inline" />
                          Oldest First
                        </SelectItem>
                        <SelectItem value="title-asc">
                          <SortAsc className="h-4 w-4 mr-2 inline" />
                          Title (A-Z)
                        </SelectItem>
                        <SelectItem value="title-desc">
                          <SortDesc className="h-4 w-4 mr-2 inline" />
                          Title (Z-A)
                        </SelectItem>
                        <SelectItem value="views">
                          <Eye className="h-4 w-4 mr-2 inline" />
                          Most Views
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <ScrollArea className="h-[calc(100vh-280px)] rounded-md">
                <div className="p-1">{renderPosts()}</div>
              </ScrollArea>

              {filteredPosts.length > postsPerPage && (
                <div className="flex justify-center mt-6">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => paginate(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(
                        (page) =>
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1),
                      )
                      .map((page, i, arr) => (
                        <React.Fragment key={page}>
                          {i > 0 && arr[i - 1] !== page - 1 && (
                            <span className="text-sm text-muted-foreground">
                              ...
                            </span>
                          )}
                          <Button
                            variant={currentPage === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => paginate(page)}
                            className={
                              currentPage === page ? "pointer-events-none" : ""
                            }
                          >
                            {page}
                          </Button>
                        </React.Fragment>
                      ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        paginate(Math.min(totalPages, currentPage + 1))
                      }
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="create" className="mt-2">
            <Card className="border shadow-sm">
              <CardHeader className="bg-gray-50 dark:bg-gray-800 border-b">
                <CardTitle className="flex items-center">
                  {isEditing ? (
                    <>
                      <Edit className="mr-2 h-5 w-5 text-amber-500" />
                      Edit Blog Post
                    </>
                  ) : (
                    <>
                      <PlusCircle className="mr-2 h-5 w-5 text-green-500" />
                      Create New Blog Post
                    </>
                  )}
                </CardTitle>
                <CardDescription>
                  {isEditing
                    ? "Update your existing blog post with the form below"
                    : "Fill out the form below to create a new blog post"}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <ScrollArea className="h-[calc(100vh-280px)]">
                  <div className="pr-4">{renderForm()}</div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminBlogPage;
