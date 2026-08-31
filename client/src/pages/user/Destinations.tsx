"use client"
import { useState, useEffect } from "react"
import { Link } from "wouter"
import Navigation from "./Navigation"
import { ChevronRight, Search, Mountain, Map, Filter, X } from "lucide-react"

interface District {
  id: string
  name: string
  description: string
  image: string
  highlights: string[]
}

const districtData: District[] = [
  {
    id: "gilgit",
    name: "Gilgit District",
    description:
      "Home to the capital city of Gilgit-Baltistan, featuring historic markets, beautiful valleys, and ancient cultural sites.",
    image: "https://scontent.fkhi10-1.fna.fbcdn.net/v/t1.6435-9/204164183_4674269375919878_7743943895535136259_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=XFeLJ5z4-EUQ7kNvwHFqPWo&_nc_oc=Adk_7CTC20We9SUCwdkrNwr7bX0Oi9PNi0cG8OnPQNXCqpToF2nDl9PoYQ7IQI9Tc_I&_nc_zt=23&_nc_ht=scontent.fkhi10-1.fna&_nc_gid=bI23Pb-JP7erRvGUu_Q34g&oh=00_AfFSgg--sJ8FlftTWIB_5PEI4g-6NiE4gQlTrSwcCrjEBw&oe=683FCDAF",
    highlights: ["Gilgit City", "Naltar Valley", "Kargah Buddha", "Rakaposhi Viewpoint"],
  },
  {
    id: "skardu",
    name: "Skardu District",
    description:
      "Known for its stunning lakes, historic forts, and beautiful resorts, Skardu serves as a gateway to some of the world's highest mountains.",
    image: "https://traveloguers.com/wp-content/uploads/2024/02/Lower-Kachura-Lake-Skardu-Baltistan.webp",
    highlights: ["Skardu City", "Shangrila Resort", "Shigar Valley", "Deosai Plains"],
  },
  {
    id: "diamer",
    name: "Diamer District",
    description:
      "Famous for ancient rock carvings, stunning mountain views, and the gateway to Fairy Meadows and Nanga Parbat.",
    image: "https://rising-pakistan.com/wp-content/uploads/2020/04/Fairy-Meadows-e1599288714567-780x405.jpg",
    highlights: ["Chilas", "Fairy Meadows", "Babusar Pass", "Thalpan Petroglyphs"],
  },
  {
    id: "ghizer",
    name: "Ghizer District",
    description:
      "Often called 'Little Kashmir' for its lush valleys and lakes, Ghizer offers remote natural beauty and historic sites.",
    image: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/15/62/46/08/exploriapk.jpg?w=1200&h=600&s=1",
    highlights: ["Phander Valley", "Gupis Valley", "Yasin Valley", "Ishkoman Valley"],
  },
  {
    id: "ghanche",
    name: "Ghanche District",
    description:
      "Home to traditional Balti villages and some of the most challenging trekking routes leading to major peaks.",
    image: "https://i.dawn.com/primary/2015/04/55320d3fb86be.jpg?r=377803836",
    highlights: ["Khaplu Valley", "Mashabrum Peak Views", "Hushe Valley"],
  },
  {
    id: "hunza",
    name: "Hunza District",
    description:
      "Famous for its longevity, apricots, and stunning landscapes, Hunza features UNESCO-listed forts and the beautiful Attabad Lake.",
    image: "https://porterpakistan.com/uploads/2022/07/Luxus-Hunza-2-300x300.jpg",
    highlights: ["Karimabad", "Attabad Lake", "Baltit Fort", "Khunjerab Pass"],
  },
  {
    id: "nagar",
    name: "Nagar District",
    description:
      "Known for spectacular views of Rakaposhi and impressive glaciers, offering adventurous trekking options.",
    image: "https://imusafir.pk/blog/wp-content/uploads/2024/02/Nagar-1.jpg",
    highlights: ["Nagar Valley", "Hopper Valley", "Minapin Glacier"],
  },
  {
    id: "astore",
    name: "Astore District",
    description:
      "Features stunning meadows, lakes, and access to Nanga Parbat, with lush green valleys and breathtaking landscapes.",
    image: "https://gbhotels.pk/wp-content/uploads/2024/05/Astore-district.jpg",
    highlights: ["Astore Valley", "Rama Lake", "Nanga Parbat Base Camp"],
  },
  {
    id: "shigar",
    name: "Shigar District",
    description: "Known for its wooden mosques, historic fort, and serving as the gateway to K2 trek.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0XkFTPkSF8TwVnJPiiz4JVlFKZrRFSc36HQ&s",
    highlights: ["Shigar Town", "Shigar Fort", "Askole Village"],
  },
  {
    id: "kharmang",
    name: "Kharmang District",
    description:
      "Home to beautiful waterfalls and distant views of K2, with traditional villages and cultural heritage.",
    image: "https://visitgilgitbaltistan.gov.pk/storage/images/FfueNuMlFyaZjG8qTkW6RamZhSSHpV-metaa2hhbW9zaCB3YXRlcmZhbGwxLmpwZw==-.jpg",
    highlights: ["Tolti Village", "Manthoka Waterfall", "Khamosh Waterfall"],
  },
  {
    id: "roundu",
    name: "Roundu District",
    description: "Features spectacular views of Haramosh Peak and remote valleys with traditional cultural heritage.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-o0IIXabOGuQw1AU3ypAf2gYotXWaCKHh5w&s",
    highlights: ["Roundu Valley", "Haramosh Peak Views", "Kandia Valley"],
  },
  {
    id: "darel",
    name: "Darel District",
    description: "Known for ancient rock carvings and traditional villages with rich cultural heritage.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_SS5UhxOIZtJ7BzIfVBV3Y2twSku4IibXqQ&s",
    highlights: ["Darel Valley", "Tangi Village"],
  },
  {
    id: "tangir",
    name: "Tangir District",
    description: "Remote area with traditional culture and unspoiled natural beauty, offering authentic experiences.",
    image: "https://vepakistan.com/wp-content/uploads/2019/04/tangir-valley-autumn-e1651486367272.jpg",
    highlights: ["Tangir Valley"],
  },
  {
    id: "punial",
    name: "Punial District",
    description: "Part of Ghizer sub-region featuring the main town of Gahkuch and historic Sher Qila.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT02nOdjTvcgzoFSC8Q7veGxORa6a6gDhbWKxFPR5ODAArSve2B7Fsu92-rs387vE70mgg&usqp=CAU",
    highlights: ["Sher Qila", "Gahkuch"],
  },
]

// Emoji mapping for highlights
const highlightEmojis: Record<string, string> = {
  City: "🏙️",
  Valley: "🏞️",
  Lake: "🌊",
  Fort: "🏰",
  Peak: "🏔️",
  Glacier: "❄️",
  Waterfall: "💦",
  Village: "🏘️",
  Pass: "🚶‍♂️",
  Resort: "🏨",
  Buddha: "🧘‍♂️",
  Viewpoint: "🔭",
  Plains: "🌿",
  Petroglyphs: "🖼️",
  "Base Camp": "⛺",
  default: "📍",
}

// Function to get appropriate emoji for a highlight
const getEmoji = (highlight: string): string => {
  for (const [key, emoji] of Object.entries(highlightEmojis)) {
    if (highlight.includes(key)) {
      return emoji
    }
  }
  return highlightEmojis.default
}

export default function Destinations() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredDistricts, setFilteredDistricts] = useState<District[]>(districtData)
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null)
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  // Filter districts based on search term
  useEffect(() => {
    const results = districtData.filter(
      (district) =>
        district.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        district.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        district.highlights.some((highlight) => highlight.toLowerCase().includes(searchTerm.toLowerCase())),
    )
    setFilteredDistricts(results)
  }, [searchTerm])

  return (
    <>
      <Navigation />
      <div className="container mx-auto px-4 py-8 bg-gradient-to-b from-blue-50 via-sky-50 to-indigo-50 min-h-screen">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-[#107373] mb-3">✨ Explore Gilgit-Baltistan Districts ✨</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover the breathtaking beauty of Pakistan's northern paradise 🏔️ - from crystal clear lakes to majestic
            mountains and rich cultural heritage
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="mb-8 max-w-2xl mx-auto">
          <div className="relative flex items-center">
            <Search className="absolute left-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search districts, attractions, or landmarks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#107373] focus:border-transparent shadow-sm"
            />
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="absolute right-3 text-gray-500 hover:text-[#107373]"
            >
              <Filter size={18} />
            </button>
          </div>

          {searchTerm && (
            <div className="flex items-center justify-between mt-2 px-3">
              <p className="text-sm text-gray-500">
                Found {filteredDistricts.length} {filteredDistricts.length === 1 ? "district" : "districts"}
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="text-sm text-[#107373] flex items-center hover:underline"
                >
                  <X size={14} className="mr-1" />
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>

        {/* Districts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredDistricts.map((district) => (
            <div
              key={district.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 group"
            >
              <div className="h-56 overflow-hidden relative">
                <img
                  src={district.image || "/placeholder.svg"}
                  alt={district.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                  <div className="p-4 text-white">
                    <p className="text-sm font-light">Discover the beauty of</p>
                    <h3 className="text-xl font-bold">{district.name} 🗺️</h3>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-2xl font-semibold text-gray-800">
                    {district.name} <Mountain className="inline ml-1 text-[#107373]" size={20} />
                  </h2>
                </div>

                <p className="text-gray-600 mb-5 line-clamp-3">{district.description}</p>

                <div className="mb-5">
                  <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <Map className="mr-2 text-[#107373]" size={16} />
                    Top Attractions:
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {district.highlights.map((highlight, index) => (
                      <li
                        key={index}
                        className="bg-sky-100 text-sky-800 text-xs px-3 py-1.5 rounded-full flex items-center transition-all hover:bg-sky-200"
                      >
                        <span className="mr-1">{getEmoji(highlight)}</span>
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/destination/${district.id}`}
                  className="inline-flex items-center text-white bg-[#107373] hover:bg-[#0a5c5c] px-4 py-2 rounded-full font-medium transition-all"
                >
                  Explore district
                  <ChevronRight size={18} className="ml-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* No results message */}
        {filteredDistricts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">😕 No districts found matching "{searchTerm}"</p>
            <button onClick={() => setSearchTerm("")} className="mt-4 text-[#107373] hover:underline">
              Clear search and show all districts
            </button>
          </div>
        )}

        {/* Quick navigation */}
        <div className="mt-16 text-center">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">✨ Popular Destinations ✨</h3>
          <div className="flex flex-wrap justify-center gap-3">
            {["Hunza", "Skardu", "Gilgit", "Astore", "Shigar"].map((name) => (
              <button
                key={name}
                onClick={() => setSearchTerm(name)}
                className="bg-white border border-gray-300 rounded-full px-4 py-2 text-sm hover:bg-[#107373] hover:text-white hover:border-transparent transition-all"
              >
                {name} 🏔️
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
