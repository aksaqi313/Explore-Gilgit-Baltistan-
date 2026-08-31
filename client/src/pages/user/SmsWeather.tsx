"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  RefreshCw,
  Clock,
  MessageSquare,
  Archive,
  AlertCircle,
  Inbox,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Navigation from "./Navigation";
import Footer from "./Footer";
// Types for better type safety
interface Message {
  id: string;
  time?: string;
  key?: string;
  phoneNumber?: string;
  message?: string;
  [key: string]: any;
}

const SmsWeather = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [recentMessages, setRecentMessages] = useState<Message[]>([]);
  const [previousMessages, setPreviousMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState("recent");

  // Filter out duplicate messages based on ID
  const filterDuplicates = useCallback((data: Message[]) => {
    const uniqueIds = new Set();
    return data.filter((message) => {
      if (uniqueIds.has(message.id)) {
        return false;
      }
      uniqueIds.add(message.id);
      return true;
    });
  }, []);

  // Format the date/time for better readability
  const formatDateTime = useCallback((timeString?: string) => {
    if (!timeString) return "Unknown time";

    const [datePart, timePart] = timeString.split(", ");
    return `${datePart} at ${timePart}`;
  }, []);

  // Format the last refreshed time
  const formatLastRefreshed = useCallback((date: Date | null) => {
    if (!date) return "";

    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const seconds = date.getSeconds().toString().padStart(2, "0");

    return `${hours}:${minutes}:${seconds}`;
  }, []);

  // Parse message time into a Date object
  const parseMessageTime = useCallback((message: Message): Date => {
    const now = new Date();

    if (message.time) {
      // Handle messages with time field (format: "DD/MM, h:mm am/pm")
      const [datePart, timePart] = message.time.split(", ");
      const [day, month] = datePart.split("/");
      const currentYear = now.getFullYear();

      // Create a date object from the parsed parts
      const timeStr = timePart.toLowerCase();
      const [hourMin, ampm] = timeStr.split(" ");
      let [hours, minutes] = hourMin.split(":");

      // Convert to 24-hour format
      hours = Number.parseInt(hours);
      if (ampm === "pm" && hours < 12) hours += 12;
      if (ampm === "am" && hours === 12) hours = 0;

      // Current month and day for comparison
      const currentMonth = now.getMonth() + 1; // JavaScript months are 0-indexed
      const currentDay = now.getDate();

      // Assume the message is from the current year
      const messageTime = new Date(
        currentYear,
        Number.parseInt(month) - 1,
        Number.parseInt(day),
        hours,
        Number.parseInt(minutes),
      );

      // If the parsed date is in the future, it's probably from last year
      if (
        messageTime > now &&
        (Number.parseInt(month) > currentMonth ||
          (Number.parseInt(month) === currentMonth &&
            Number.parseInt(day) > currentDay))
      ) {
        messageTime.setFullYear(currentYear - 1);
      }

      return messageTime;
    } else {
      // For messages without time field, use current time
      return new Date();
    }
  }, []);

  // Categorize messages as recent (< 24 hours) or previous
  const categorizeMessages = useCallback(
    (messageList: Message[]) => {
      const now = new Date();
      const recent: Message[] = [];
      const previous: Message[] = [];

      messageList.forEach((message) => {
        // Parse the time from the message
        const messageTime = parseMessageTime(message);

        // Check if the message is less than 24 hours old
        const hoursDiff =
          (now.getTime() - messageTime.getTime()) / (1000 * 60 * 60);

        if (hoursDiff < 24) {
          recent.push(message);
        } else {
          previous.push(message);
        }
      });

      // Sort messages by time (newest first) - ensure consistent sorting
      const sortMessagesByTime = (a: Message, b: Message) => {
        if (!a.time) return -1;
        if (!b.time) return 1;

        // Parse dates for comparison
        const aTime = parseMessageTime(a);
        const bTime = parseMessageTime(b);

        // Compare timestamps (newest first)
        return bTime.getTime() - aTime.getTime();
      };

      recent.sort(sortMessagesByTime);
      previous.sort(sortMessagesByTime);

      setRecentMessages(recent);
      setPreviousMessages(previous);
    },
    [parseMessageTime],
  );

  // Format message content based on message structure
  const formatMessageContent = useCallback((message: Message) => {
    if (message.key) {
      return message.key;
    } else if (message.phoneNumber && message.message) {
      return {
        from: message.phoneNumber,
        content: message.message,
      };
    }
    return { content: "No content available" };
  }, []);

  // Function to fetch messages (memoized with useCallback)
  const fetchMessages = useCallback(async () => {
    if (refreshing) return; // Prevent multiple simultaneous fetches

    setRefreshing(true);

    try {
      const response = await fetch(
        "https://67ee84bec11d5ff4bf79e390.mockapi.io/sms/asif0285",
        {
          cache: "no-store", // Ensure we always get fresh data
        },
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch messages: ${response.status} ${response.statusText}`,
        );
      }

      const data = await response.json();
      const uniqueMessages = filterDuplicates(data);
      setMessages(uniqueMessages);
      categorizeMessages(uniqueMessages);

      const now = new Date();
      setLastRefreshed(now);

      // Clear any previous errors on successful fetch
      if (error) setError(null);
    } catch (err) {
      console.error("Error fetching messages:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch messages");
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [refreshing, error, filterDuplicates, categorizeMessages]);

  // Handle manual refresh
  const handleRefresh = useCallback(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Initial data fetch only - no auto refresh
  useEffect(() => {
    fetchMessages();
    // No dependencies in the dependency array to ensure it only runs once on mount
  }, []);

  // Calculate time since last message
  const getTimeSince = useCallback(
    (message: Message) => {
      if (!message.time) return "Unknown";

      const messageTime = parseMessageTime(message);
      const now = new Date();
      const diffMs = now.getTime() - messageTime.getTime();

      // Convert to appropriate time unit
      const diffSecs = Math.floor(diffMs / 1000);
      if (diffSecs < 60)
        return `${diffSecs} sec${diffSecs !== 1 ? "s" : ""} ago`;

      const diffMins = Math.floor(diffSecs / 60);
      if (diffMins < 60)
        return `${diffMins} min${diffMins !== 1 ? "s" : ""} ago`;

      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24)
        return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;

      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
    },
    [parseMessageTime],
  );

  // Calculate time since last refresh
  const getTimeSinceLastRefresh = useCallback(() => {
    if (!lastRefreshed) return "";

    const now = new Date();
    const diffMs = now.getTime() - lastRefreshed.getTime();

    // Convert to appropriate time unit
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? "s" : ""}`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? "s" : ""}`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays !== 1 ? "s" : ""}`;
  }, [lastRefreshed]);

  // Memoize total message count
  const totalMessages = useMemo(
    () => recentMessages.length + previousMessages.length,
    [recentMessages.length, previousMessages.length],
  );

  // Message component with improved styling
  const MessageBox = ({
    message,
    isRecent,
  }: {
    message: Message;
    isRecent: boolean;
  }) => {
    const formattedMessage = formatMessageContent(message);
    const timeSince = getTimeSince(message);

    return (
      <Card
        className={`transition-all duration-200 ${isRecent ? "border-blue-200 hover:border-blue-300" : "border-gray-200 hover:border-gray-300"}`}
      >
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">
                {message.time ? formatDateTime(message.time) : "No timestamp"}
              </span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant={isRecent ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {timeSince}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Time since message received</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <span className="text-xs text-gray-500">ID: {message.id}</span>
          </div>

          <div className="whitespace-pre-wrap break-words">
            {typeof formattedMessage === "object" && formattedMessage.from && (
              <div className="mb-2 font-medium text-gray-700 flex items-center">
                <MessageSquare className="h-4 w-4 mr-1 text-gray-500" />
                From: {formattedMessage.from}
              </div>
            )}
            <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
              {typeof formattedMessage === "object"
                ? formattedMessage.content
                : formattedMessage}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Loading skeleton component
  const MessageSkeleton = () => (
    <div className="space-y-3">
      <div className="flex justify-between">
        <Skeleton className="h-4 w-[120px]" />
        <Skeleton className="h-4 w-[60px]" />
      </div>
      <Skeleton className="h-4 w-[180px]" />
      <Skeleton className="h-20 w-full" />
    </div>
  );

  if (loading && !lastRefreshed) {
    return (
      <Card className="max-w-xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Inbox className="mr-2 h-5 w-5" />
            SMS Messages
          </CardTitle>
          <CardDescription>Loading your messages...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <MessageSkeleton />
          <MessageSkeleton />
          <MessageSkeleton />
        </CardContent>
      </Card>
    );
  }

  if (error && !lastRefreshed) {
    return (
      <Card className="max-w-xl mx-auto border-red-200">
        <CardHeader className="text-red-700">
          <CardTitle className="flex items-center">
            <AlertCircle className="mr-2 h-5 w-5" />
            Error Loading Messages
          </CardTitle>
          <CardDescription className="text-red-600">{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleRefresh}
            variant="outline"
            className="w-full border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Navigation />
      <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="flex-grow pt-8 pb-24 px-4">
          <Card className="max-w-xl mx-auto my-8 shadow-md hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center">
                  <Inbox className="mr-2 h-5 w-5" />
                  SMS Messages
                </CardTitle>
                {/* More prominent refresh button */}
                <Button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  variant="default"
                  size="sm"
                  className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                  />
                  {refreshing ? "Refreshing..." : "Refresh Messages"}
                </Button>
              </div>
              <CardDescription>
                <div className="flex justify-between items-center text-sm mt-1">
                  <span>
                    {totalMessages} message{totalMessages !== 1 ? "s" : ""}
                  </span>
                  {lastRefreshed && (
                    <span className="text-xs text-gray-500 flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      Last updated: {formatLastRefreshed(lastRefreshed)}
                      {lastRefreshed && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="ml-1 text-xs text-gray-400">
                                ({getTimeSinceLastRefresh()} ago)
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Time since last refresh</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </span>
                  )}
                </div>
              </CardDescription>
            </CardHeader>

            {error && (
              <div className="mx-4 mb-4 bg-red-50 p-3 rounded-lg border border-red-200 text-red-700 text-sm flex items-center">
                <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                <span className="flex-grow">{error}</span>
                <Button
                  onClick={handleRefresh}
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-800 hover:bg-red-100"
                >
                  Try again
                </Button>
              </div>
            )}

            <CardContent className="pt-0">
              {totalMessages === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-lg border border-gray-200">
                  <Inbox className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No messages available</p>
                  <div className="text-sm text-gray-500 mt-1">
                    Click the refresh button to check for new messages
                  </div>
                </div>
              ) : (
                <Tabs
                  defaultValue={activeTab}
                  onValueChange={setActiveTab}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-2 mb-4">
                    <TabsTrigger value="recent" className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Recent
                      {recentMessages.length > 0 && (
                        <Badge variant="default" className="ml-1">
                          {recentMessages.length}
                        </Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="previous" className="flex items-center gap-2">
                      <Archive className="h-4 w-4" />
                      Previous
                      {previousMessages.length > 0 && (
                        <Badge variant="secondary" className="ml-1">
                          {previousMessages.length}
                        </Badge>
                      )}
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="recent" className="mt-0">
                    {recentMessages.length === 0 ? (
                      <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-gray-500">
                          No recent messages in the last 24 hours
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {recentMessages.map((message) => (
                          <MessageBox
                            key={message.id}
                            message={message}
                            isRecent={true}
                          />
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="previous" className="mt-0">
                    {previousMessages.length === 0 ? (
                      <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-gray-500">No previous messages</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {previousMessages.map((message) => (
                          <MessageBox
                            key={message.id}
                            message={message}
                            isRecent={false}
                          />
                        ))}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              )}

              {refreshing && (
                <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm shadow-lg flex items-center z-10">
                  <RefreshCw className="animate-spin h-3 w-3 mr-2" />
                  Refreshing...
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="mt-32">
          <Footer />
        </div>
      </div>
    </>
  );
};

export default SmsWeather;
