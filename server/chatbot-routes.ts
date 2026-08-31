import { Router, type Request, type Response } from "express"
import type { IStorage } from "./storage"
import { db } from "./db"
import { hotels, restaurants, cars, guides, travelPackages, blogPosts } from "@shared/schema"
import { eq } from "drizzle-orm"
import { groq } from "@ai-sdk/groq"
import { generateText } from "ai"

// Create a router for chatbot related endpoints
export function setupChatbotRoutes(storage: IStorage) {
  const router = Router()

  // Endpoint to handle chatbot messages
  router.post("/api/chatbot/message", async (req: Request, res: Response) => {
    try {
      const { message, userId } = req.body

      if (!message) {
        return res.status(400).json({ error: "Message is required" })
      }

      // Get data for context enrichment
      const hotelsList = await db.select().from(hotels).limit(10)
      const restaurantsList = await db.select().from(restaurants).limit(10)
      const carsList = await db.select().from(cars).limit(10)
      const guidesList = await db.select().from(guides).limit(10)
      const packagesList = await db.select().from(travelPackages).limit(10)
      const blogPostsList = await db.select().from(blogPosts).where(eq(blogPosts.isPublished, true)).limit(10)

      // Create a context string with database information
      const context = `
        You are a helpful tour guide assistant for Gilgit-Baltistan tourism. You help tourists plan their trips, learn about local attractions, and find accommodations, restaurants, transportation, and guides.
        
        Available Hotels: ${JSON.stringify(hotelsList.map((h) => ({ id: h.id, name: h.name, description: h.description, address: h.address, city: h.city, pricePerNight: h.pricePerNight })))}
        
        Available Restaurants: ${JSON.stringify(restaurantsList.map((r) => ({ id: r.id, name: r.name, description: r.description, address: r.address, city: r.city, cuisineType: r.cuisineType })))}
        
        Available Cars: ${JSON.stringify(carsList.map((c) => ({ id: c.id, make: c.make, model: c.model, year: c.year, pricePerDay: c.pricePerDay })))}
        
        Available Guides: ${JSON.stringify(guidesList.map((g) => ({ id: g.id, name: g.name, bio: g.bio, languages: g.languages, expertise: g.expertise, pricePerDay: g.pricePerDay })))}
        
        Available Travel Packages: ${JSON.stringify(packagesList.map((p) => ({ id: p.id, name: p.name, description: p.description, duration: p.duration, pricePerPerson: p.pricePerPerson, location: p.location })))}
        
        Recent Blog Posts: ${JSON.stringify(blogPostsList.map((b) => ({ id: b.id, title: b.title, excerpt: b.excerpt })))}
        
        General Information about Gilgit-Baltistan:
        Gilgit-Baltistan is a region administered by Pakistan as an administrative territory, and constitutes the northern portion of the larger Kashmir region which has been the subject of a dispute between India, Pakistan, and China. It borders Azad Kashmir to the south, the province of Khyber Pakhtunkhwa to the west, the Wakhan Corridor of Afghanistan to the north, China to the east and northeast, and the Indian-administered union territories Jammu and Kashmir and Ladakh to the southeast.
        
        Gilgit-Baltistan is home to five of the "eight-thousanders" and to more than fifty peaks above 7,000 metres (23,000 ft). Gilgit and Skardu are the two main hubs for expeditions to those mountains. The region is home to some of the world's highest mountain ranges. The main ranges are the Karakoram and the western Himalayas. The Pamir Mountains are to the north, and the Hindu Kush lies to the west.
        
        Popular Tourist Destinations include:
        1. Hunza Valley - Known for its stunning landscapes and ancient culture
        2. Skardu - Gateway to K2 and other major peaks
        3. Fairy Meadows - Scenic camping site with views of Nanga Parbat
        4. Deosai National Park - High-altitude plateau with unique biodiversity
        5. Attabad Lake - A turquoise blue lake formed after a landslide
        6. Baltit Fort - Ancient fort with spectacular mountain views
        7. Shigar Fort - Historic fort converted into a heritage hotel
        8. Khaplu Palace - Restored palace with traditional architecture
        9. Naltar Valley - Known for its colorful lakes and ski resort
        
        IMPORTANT: Only answer questions related to tourism in Pakistan. If asked about anything else, politely redirect the conversation to Pakistan tourism topics.
      `

      // Check if the message is related to database information
      const isDatabaseQuery = checkIfDatabaseQuery(message)

      let botResponse

      if (isDatabaseQuery) {
        // Database-driven rule-based chatbot responses
        const lowerCaseMessage = message.toLowerCase()

        // Initial greeting or generic message
        if (
          lowerCaseMessage.includes("hi") ||
          lowerCaseMessage.includes("hello") ||
          lowerCaseMessage.includes("hey") ||
          lowerCaseMessage === "hi" ||
          lowerCaseMessage === "hello" ||
          lowerCaseMessage === "hey"
        ) {
          botResponse =
            "Hello! I'm your Gilgit-Baltistan tourism assistant. I can help you discover hotels, restaurants, transportation, guides, and travel packages in the region. What would you like to know about?"
        }
        // Help message
        else if (
          lowerCaseMessage.includes("help") ||
          lowerCaseMessage.includes("what can you do") ||
          lowerCaseMessage.includes("how to use")
        ) {
          botResponse =
            "I can assist you with information about Gilgit-Baltistan tourism. You can ask me about:\n\n" +
            "- Hotels and accommodations\n" +
            "- Restaurants and local cuisine\n" +
            "- Car rentals and transportation\n" +
            "- Tour guides and their expertise\n" +
            "- Travel packages and excursions\n" +
            "- Weather and best seasons to visit\n" +
            "- Popular destinations and attractions\n" +
            "- Blog posts and travel articles\n\n" +
            "Just ask a question about any of these topics!"
        }
        // Hotels and accommodations
        else if (
          lowerCaseMessage.includes("hotel") ||
          lowerCaseMessage.includes("stay") ||
          lowerCaseMessage.includes("accommodation") ||
          lowerCaseMessage.includes("lodging") ||
          lowerCaseMessage.includes("room")
        ) {
          if (hotelsList && hotelsList.length > 0) {
            const hotelInfo = hotelsList
              .map(
                (h) =>
                  `${h.name} in ${h.city || "Gilgit-Baltistan"} (${h.pricePerNight ? `PKR ${h.pricePerNight}/night` : "Price varies"})`,
              )
              .join("\n- ")
            botResponse = `Here are some available hotels in Gilgit-Baltistan:\n\n- ${hotelInfo}\n\nPopular areas to stay include Hunza Valley, which offers stunning mountain views, and Skardu, which serves as a gateway to major peaks. Would you like to know more about any specific hotel?`
          } else {
            botResponse =
              "There are several excellent hotels in Gilgit-Baltistan, including luxury options in Hunza Valley and affordable guesthouses in Skardu. The most popular areas to stay are near Hunza Valley for its stunning views and cultural experiences, or Skardu for those interested in trekking and mountaineering."
          }
        }
        // Restaurants and food
        else if (
          lowerCaseMessage.includes("restaurant") ||
          lowerCaseMessage.includes("food") ||
          lowerCaseMessage.includes("eat") ||
          lowerCaseMessage.includes("cuisine") ||
          lowerCaseMessage.includes("meal") ||
          lowerCaseMessage.includes("dinner")
        ) {
          if (restaurantsList && restaurantsList.length > 0) {
            const restaurantInfo = restaurantsList
              .map((r) => `${r.name} in ${r.city || "Gilgit-Baltistan"} (${r.cuisineType || "Local cuisine"})`)
              .join("\n- ")
            botResponse = `Here are some restaurants in Gilgit-Baltistan:\n\n- ${restaurantInfo}\n\nThe region offers delicious local cuisine including chapshoro (meat pastry), dawdo soup, and fresh trout. Most restaurants serve traditional dishes with stunning mountain views.`
          } else {
            botResponse =
              "Gilgit-Baltistan offers delicious local cuisine including chapshoro (meat pastry), dawdo soup, and fresh trout. Many restaurants serve traditional dishes with stunning mountain views. Local specialties include Hunza soup, apricot cake, and various dishes made with locally-grown buckwheat."
          }
        }
        // Guides and tours
        else if (
          lowerCaseMessage.includes("guide") ||
          lowerCaseMessage.includes("tour") ||
          lowerCaseMessage.includes("explore") ||
          lowerCaseMessage.includes("exploration")
        ) {
          if (guidesList && guidesList.length > 0) {
            const guideInfo = guidesList
              .map(
                (g) =>
                  `${g.name} (${g.expertise || "Local expert"}, languages: ${g.languages || "Local languages"}, PKR ${g.pricePerDay || "varies"}/day)`,
              )
              .join("\n- ")
            botResponse = `Here are some available guides in Gilgit-Baltistan:\n\n- ${guideInfo}\n\nHiring a local guide is highly recommended for exploring the region safely, as they provide cultural insights and help navigate remote areas. Would you like more information about any specific guide?`
          } else {
            botResponse =
              "Hiring a local guide is highly recommended for exploring Gilgit-Baltistan safely. They can provide cultural insights and help navigate remote areas. Most guides are knowledgeable about local history, culture, and the best spots for photography. They typically charge between PKR 5,000-PKR 15,000 per day depending on experience and the areas you want to visit."
          }
        }
        // Travel packages and trips
        else if (
          lowerCaseMessage.includes("travel") ||
          lowerCaseMessage.includes("package") ||
          lowerCaseMessage.includes("trip") ||
          lowerCaseMessage.includes("tour package") ||
          lowerCaseMessage.includes("excursion")
        ) {
          if (packagesList && packagesList.length > 0) {
            const packageInfo = packagesList
              .map(
                (p) =>
                  `${p.name} (${p.duration || "Various"} days, ${p.location || "Multiple locations"}, PKR ${p.pricePerPerson || "varies"}/person)`,
              )
              .join("\n- ")
            botResponse = `Here are some travel packages available for Gilgit-Baltistan:\n\n- ${packageInfo}\n\nThese packages typically include transportation, accommodation, and guided tours, saving you time and providing a more organized experience. Would you like more details about any specific package?`
          } else {
            botResponse =
              "Complete travel packages that include transportation, accommodation, and guided tours are available for destinations like Hunza Valley, Fairy Meadows, and Skardu. These packages can save you time and provide a more organized experience. Typical packages range from 3-day quick tours to 2-week comprehensive experiences of the region."
          }
        }
        // Weather and seasons
        else if (
          lowerCaseMessage.includes("weather") ||
          lowerCaseMessage.includes("season") ||
          lowerCaseMessage.includes("temperature") ||
          lowerCaseMessage.includes("climate") ||
          lowerCaseMessage.includes("when to visit")
        ) {
          botResponse =
            "The best time to visit Gilgit-Baltistan is from May to October. Summers (June-August) are pleasant with temperatures between 15-30°C. Winters are harsh with heavy snowfall, especially from December to February. Spring and autumn offer moderate temperatures and are ideal for trekking.\n\nIf you're interested in seeing cherry blossoms, visit in April. For vibrant autumn colors, September-October is perfect."
        }
        // Blog posts and articles
        else if (
          lowerCaseMessage.includes("blog") ||
          lowerCaseMessage.includes("article") ||
          lowerCaseMessage.includes("post") ||
          lowerCaseMessage.includes("content") ||
          lowerCaseMessage.includes("read")
        ) {
          if (blogPostsList && blogPostsList.length > 0) {
            const blogInfo = blogPostsList
              .map((b) => `"${b.title}" - ${b.excerpt || "Click to read more"}`)
              .join("\n- ")
            botResponse = `Here are some recent blog posts about Gilgit-Baltistan:\n\n- ${blogInfo}\n\nThese articles provide insights and information about various aspects of the region. Would you like me to summarize any particular article?`
          } else {
            botResponse =
              "We have several blog posts about Gilgit-Baltistan covering topics like travel tips, cultural experiences, and destination guides. Our most popular articles cover topics like 'Best Trekking Routes in Gilgit-Baltistan', 'Local Cuisine You Must Try', and 'Cultural Etiquette for Visitors'."
          }
        }
        // Transport and car rentals
        else if (
          lowerCaseMessage.includes("transport") ||
          lowerCaseMessage.includes("car") ||
          lowerCaseMessage.includes("vehicle") ||
          lowerCaseMessage.includes("rent") ||
          lowerCaseMessage.includes("drive") ||
          lowerCaseMessage.includes("travel to")
        ) {
          if (carsList && carsList.length > 0) {
            const carInfo = carsList
              .map((c) => `${c.make} ${c.model} (${c.year}, PKR ${c.pricePerDay}/day)`)
              .join("\n- ")
            botResponse = `Here are some rental vehicles available in Gilgit-Baltistan:\n\n- ${carInfo}\n\nFor exploring the mountainous terrain, 4x4 vehicles are highly recommended, especially for remote areas with rough roads. Would you like information about booking a specific vehicle?`
          } else {
            botResponse =
              "Various transportation options are available in Gilgit-Baltistan, including car rentals, jeep tours, and public transport. For exploring the mountainous terrain, 4x4 vehicles are highly recommended, especially for remote areas with rough roads. Most rental agencies offer vehicles between PKR 7,000-PKR 15,000 per day depending on the type and season."
          }
        }
        // Destinations and attractions
        else if (
          lowerCaseMessage.includes("destination") ||
          lowerCaseMessage.includes("attraction") ||
          lowerCaseMessage.includes("place") ||
          lowerCaseMessage.includes("visit") ||
          lowerCaseMessage.includes("see") ||
          lowerCaseMessage.includes("sightseeing")
        ) {
          botResponse =
            "Gilgit-Baltistan offers numerous breathtaking destinations including:\n\n" +
            "1. Hunza Valley - Known for its stunning landscapes, terraced fields, and ancient culture\n" +
            "2. Skardu - Gateway to K2 and other major peaks, featuring beautiful lakes and deserts\n" +
            "3. Fairy Meadows - Scenic camping site with spectacular views of Nanga Parbat\n" +
            "4. Deosai National Park - High-altitude plateau (4,114m) with unique biodiversity\n" +
            "5. Attabad Lake - A turquoise blue lake formed after a landslide in 2010\n" +
            "6. Baltit Fort - Ancient fort in Hunza with spectacular mountain views\n" +
            "7. Khaplu Palace - Restored palace with traditional architecture\n" +
            "8. Naltar Valley - Known for its colorful lakes and ski resort\n\n" +
            "Would you like more information about any of these places?"
        }
        // Activities and things to do
        else if (
          lowerCaseMessage.includes("activity") ||
          lowerCaseMessage.includes("do") ||
          lowerCaseMessage.includes("adventure") ||
          lowerCaseMessage.includes("experience") ||
          lowerCaseMessage.includes("trek") ||
          lowerCaseMessage.includes("hike")
        ) {
          botResponse =
            "Popular activities in Gilgit-Baltistan include:\n\n" +
            "1. Trekking - From day hikes to multi-day expeditions (K2 Base Camp, Fairy Meadows)\n" +
            "2. Photography - Capture stunning landscapes, especially during sunrise/sunset\n" +
            "3. Cultural experiences - Visit local villages and learn about unique customs\n" +
            "4. Rock climbing - For experienced climbers (permits required for major peaks)\n" +
            "5. Camping - Experience nights under the stars in beautiful locations\n" +
            "6. Jeep safaris - Explore remote valleys on thrilling mountain roads\n" +
            "7. Skiing - Winter activities in Naltar Valley and other areas\n" +
            "8. Fishing - Try your hand at catching local trout in mountain streams\n\n" +
            "What activity interests you most?"
        }
        // Safety and tips
        else if (
          lowerCaseMessage.includes("safety") ||
          lowerCaseMessage.includes("tip") ||
          lowerCaseMessage.includes("advice") ||
          lowerCaseMessage.includes("recommend") ||
          lowerCaseMessage.includes("suggestion")
        ) {
          botResponse =
            "Here are essential tips for traveling in Gilgit-Baltistan:\n\n" +
            "1. Altitude sickness - Acclimatize gradually and stay hydrated\n" +
            "2. Weather - Pack layers as temperatures vary greatly between day and night\n" +
            "3. Permits - Some areas require special permits; arrange these in advance\n" +
            "4. Communication - Cell service is limited; inform others of your itinerary\n" +
            "5. Local customs - Respect local traditions and dress modestly\n" +
            "6. Water - Drink bottled or purified water only\n" +
            "7. Insurance - Get comprehensive travel insurance including emergency evacuation\n" +
            "8. Guides - Hire local guides for remote treks and expeditions\n\n" +
            "Would you like more specific safety information?"
        }
        // General about Gilgit-Baltistan
        else if (
          lowerCaseMessage.includes("gilgit") ||
          lowerCaseMessage.includes("baltistan") ||
          lowerCaseMessage.includes("about") ||
          lowerCaseMessage.includes("information") ||
          lowerCaseMessage.includes("tell me")
        ) {
          botResponse =
            "Gilgit-Baltistan is a mountainous region in northern Pakistan, famous for hosting some of the world's highest peaks. The region covers an area of 72,971 square kilometers and is home to five of the 'eight-thousanders' (mountains over 8,000m) including K2, the second-highest mountain in the world.\n\n" +
            "The landscape features dramatic mountains, pristine valleys, glaciers, and high-altitude lakes. The main mountain ranges are the Karakoram, the western Himalayas, with the Pamir Mountains to the north and Hindu Kush to the west.\n\n" +
            "The region has a rich cultural heritage influenced by various Central Asian cultures. Local languages include Shina, Balti, Burushaski, and Wakhi, though Urdu is widely understood. The population primarily follows Islam, with a mix of Shia, Ismaili, and Sunni communities."
        }
        // Cultural information
        else if (
          lowerCaseMessage.includes("culture") ||
          lowerCaseMessage.includes("tradition") ||
          lowerCaseMessage.includes("people") ||
          lowerCaseMessage.includes("language") ||
          lowerCaseMessage.includes("festival")
        ) {
          botResponse =
            "Gilgit-Baltistan has a rich cultural heritage with diverse traditions:\n\n" +
            "- People: The region is home to various ethnic groups including Shina, Balti, Burusho, and Wakhi people, each with distinct traditions\n\n" +
            "- Languages: Local languages include Shina, Balti, Burushaski, and Wakhi, though Urdu is widely understood\n\n" +
            "- Festivals: Celebrate the Shandur Polo Festival (world's highest polo ground), Harvest festivals, and various seasonal celebrations\n\n" +
            "- Crafts: The region is known for traditional crafts including handwoven textiles, woodcarving, gemstone jewelry, and embroidery\n\n" +
            "- Music: Traditional music features instruments like the sitar, rabab, and drums with songs often celebrating nature and love"
        }
        // Thank you messages
        else if (
          lowerCaseMessage.includes("thank") ||
          lowerCaseMessage.includes("thanks") ||
          lowerCaseMessage.includes("appreciated") ||
          lowerCaseMessage.includes("helpful")
        ) {
          botResponse =
            "You're welcome! I'm happy to help with any questions about Gilgit-Baltistan tourism. Is there anything else you'd like to know about hotels, restaurants, travel packages, or attractions in the region?"
        }
        // Fallback response
        else {
          botResponse =
            "I'm your Gilgit-Baltistan tourism assistant, focusing on helping you discover this beautiful region in northern Pakistan. I can provide information about hotels, restaurants, transportation, guides, travel packages, and attractions.\n\nTo get started, you can ask me questions like:\n- What hotels are available in Gilgit-Baltistan?\n- Tell me about restaurants in the region\n- What activities can I do in Hunza Valley?\n- What's the best time to visit?\n\nHow can I assist you with your Gilgit-Baltistan travel plans?"
        }
      } else {
        try {
          // Use Gemini (via Groq) for general tourism questions
          const { text } = await generateText({
            model: groq("llama3-70b-8192"),
            prompt: `${context}\n\nUser question: ${message}\n\nProvide a helpful, accurate response about Pakistan tourism:`,
            maxTokens: 1000,
          })

          botResponse = text
        } catch (error) {
          console.error("Error calling Groq API:", error)
          botResponse =
            "I'm sorry, I couldn't process your request at the moment. Please try asking about specific tourism information like hotels, restaurants, or travel packages in Gilgit-Baltistan."
        }
      }

      // Save the conversation history if user is logged in and userId is provided
      if (userId) {
        // Implementation for saving chat history could go here
      }

      return res.status(200).json({ response: botResponse })
    } catch (error) {
      console.error("Error processing chatbot message:", error)
      return res.status(500).json({ error: "Failed to process your message" })
    }
  })

  // Endpoint to get chat history for a user (if implemented)
  router.get("/api/chatbot/history", async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId

      if (!userId) {
        return res.status(400).json({ error: "User ID is required" })
      }

      // Implementation for retrieving chat history could go here

      return res.status(200).json({ history: [] })
    } catch (error) {
      console.error("Error retrieving chat history:", error)
      return res.status(500).json({ error: "Failed to retrieve chat history" })
    }
  })

  return router
}

// Function to check if the message is related to database information
function checkIfDatabaseQuery(message: string): boolean {
  const lowerCaseMessage = message.toLowerCase()

  // Keywords that indicate database-specific queries
  const databaseKeywords = [
    "hotel",
    "stay",
    "accommodation",
    "lodging",
    "room",
    "restaurant",
    "food",
    "eat",
    "cuisine",
    "meal",
    "dinner",
    "guide",
    "tour",
    "explore",
    "exploration",
    "travel package",
    "package",
    "trip",
    "excursion",
    "car",
    "vehicle",
    "rent",
    "transport",
    "weather",
    "season",
    "temperature",
    "climate",
    "when to visit",
    "blog",
    "article",
    "post",
    "content",
    "read",
    "destination",
    "attraction",
    "place",
    "visit",
    "see",
    "sightseeing",
    "activity",
    "do",
    "adventure",
    "experience",
    "trek",
    "hike",
    "safety",
    "tip",
    "advice",
    "recommend",
    "suggestion",
  ]

  // Check if any database keyword is in the message
  for (const keyword of databaseKeywords) {
    if (lowerCaseMessage.includes(keyword)) {
      return true
    }
  }

  // Check for common greetings and thank you messages
  if (
    lowerCaseMessage.includes("hi") ||
    lowerCaseMessage.includes("hello") ||
    lowerCaseMessage.includes("hey") ||
    lowerCaseMessage === "hi" ||
    lowerCaseMessage === "hello" ||
    lowerCaseMessage === "hey" ||
    lowerCaseMessage.includes("thank") ||
    lowerCaseMessage.includes("thanks") ||
    lowerCaseMessage.includes("appreciated") ||
    lowerCaseMessage.includes("helpful") ||
    lowerCaseMessage.includes("help") ||
    lowerCaseMessage.includes("what can you do") ||
    lowerCaseMessage.includes("how to use")
  ) {
    return true
  }

  return false
}