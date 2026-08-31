import React from "react";
import MainLayout from "@/components/MainLayout";
import ChatInterface from "@/components/ChatInterface";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const AssistantPage: React.FC = () => {
  return (
    <MainLayout title="AI Travel Assistant">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="h-[600px] shadow-lg">
            <CardHeader className="bg-sky-600 text-white">
              <CardTitle>Gilgit-Baltistan Travel Guide</CardTitle>
              <CardDescription className="text-sky-100">
                Ask me anything about your Gilgit-Baltistan journey
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 h-[calc(100%-5rem)]">
              <ChatInterface onClose={() => {}} />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1">
          <Card className="shadow-md mb-6">
            <CardHeader>
              <CardTitle>How Can I Help You?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border p-3 bg-gray-50">
                <p className="font-medium text-sky-600">Find Accommodations</p>
                <p className="text-sm text-gray-600">
                  Ask about hotels, guest houses, or camping sites in Gilgit-Baltistan
                </p>
              </div>
              <div className="rounded-lg border p-3 bg-gray-50">
                <p className="font-medium text-sky-600">Discover Attractions</p>
                <p className="text-sm text-gray-600">
                  Learn about top destinations, hidden gems, and must-see places
                </p>
              </div>
              <div className="rounded-lg border p-3 bg-gray-50">
                <p className="font-medium text-sky-600">Plan Your Itinerary</p>
                <p className="text-sm text-gray-600">
                  Get suggestions for multi-day trips and travel routes
                </p>
              </div>
              <div className="rounded-lg border p-3 bg-gray-50">
                <p className="font-medium text-sky-600">Local Tips</p>
                <p className="text-sm text-gray-600">
                  Weather information, cultural etiquette, and safety advice
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Sample Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• What are the best hotels in Hunza Valley?</li>
                <li>• Tell me about Fairy Meadows and how to get there</li>
                <li>• What's the best time to visit Deosai National Park?</li>
                <li>• Can you recommend a 7-day itinerary for first-time visitors?</li>
                <li>• What traditional foods should I try in Gilgit?</li>
                <li>• How do I get from Islamabad to Skardu?</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};

export default AssistantPage;