import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  User,
  MapPin,
  Star,
  Search,
  Calendar,
  Languages,
  DollarSign,
  Filter,
  Globe,
  Award,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Navigation from "./user/Navigation";
interface Guide {
  id: number;
  name: string;
  description: string;
  specialties: string[];
  languages: string[];
  experience: number;
  pricePerDay: number;
  city: string;
  country: string;
  contactPhone?: string;
  contactEmail?: string;
  isAvailable?: boolean;
  availability?: string | null;
  images: Array<{ id: string; url: string }>;
  averageRating?: number;
  reviewCount?: number;
}

const PublicGuidesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(
    null,
  );
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [minExperience, setMinExperience] = useState<number | null>(null);

  // Dropdown states
  const [isSpecialtyDropdownOpen, setIsSpecialtyDropdownOpen] = useState(true);
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(true);
  const [isExperienceDropdownOpen, setIsExperienceDropdownOpen] =
    useState(true);

  // Fetch all guides data
  const {
    data: guides,
    isLoading,
    isError,
  } = useQuery<Guide[]>({
    queryKey: ["/api/public/guides"],
    staleTime: 60000, // 1 minute
    // Explicitly set the queryFn to handle the fetch and convert to JSON
    queryFn: async ({ queryKey }) => {
      const response = await fetch(queryKey[0] as string);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    },
  });

  // Get unique specialties and languages for filtering
  const specialties = React.useMemo(() => {
    if (!guides) return [];
    const allSpecialties = guides.flatMap((guide) => guide.specialties || []);
    const uniqueSpecialties = new Set(allSpecialties);
    return Array.from(uniqueSpecialties).sort();
  }, [guides]);

  const languages = React.useMemo(() => {
    if (!guides) return [];
    const allLanguages = guides.flatMap((guide) => guide.languages || []);
    const uniqueLanguages = new Set(allLanguages);
    return Array.from(uniqueLanguages).sort();
  }, [guides]);

  // Filter guides based on search, specialty, language, and experience
  const filteredGuides = React.useMemo(() => {
    if (!guides) return [];

    return guides.filter((guide) => {
      // Search filter
      const matchesSearch =
        !searchQuery ||
        guide.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        guide.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        guide.city.toLowerCase().includes(searchQuery.toLowerCase());

      // Specialty filter
      const matchesSpecialty =
        !selectedSpecialty ||
        (guide.specialties && guide.specialties.includes(selectedSpecialty));

      // Language filter
      const matchesLanguage =
        !selectedLanguage ||
        (guide.languages && guide.languages.includes(selectedLanguage));

      // Experience filter
      const matchesExperience =
        !minExperience || guide.experience >= minExperience;

      return (
        matchesSearch &&
        matchesSpecialty &&
        matchesLanguage &&
        matchesExperience
      );
    });
  }, [guides, searchQuery, selectedSpecialty, selectedLanguage, minExperience]);

  // Function to truncate text
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedSpecialty(null);
    setSelectedLanguage(null);
    setMinExperience(null);
  };

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Tour Guides</h1>
          <div className="bg-red-50 text-red-500 p-4 rounded-md">
            Error loading guides. Please try again later.
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navigation />

      <div className="container mx-auto px-4 py-8 bg-gray-100 min-h-screen">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <h1 className="text-3xl font-bold flex items-center">
            <User className="mr-2 h-8 w-8" />
            Explore Tour Guides
          </h1>

          <div className="mt-4 md:mt-0 relative w-full md:w-1/3">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search guides..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row mb-8">
          <div className="w-full md:w-1/4 mb-6 md:mb-0 md:pr-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="font-semibold text-lg mb-4 flex items-center">
                <Filter className="mr-2 h-5 w-5" />
                Filters
              </h2>

              {/* Specialty filter */}
              <div className="mb-4 border border-gray-200 rounded-md overflow-hidden">
                <div
                  className="flex justify-between items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() =>
                    setIsSpecialtyDropdownOpen(!isSpecialtyDropdownOpen)
                  }
                >
                  <h3 className="font-semibold flex items-center text-gray-700">
                    <Award className="h-4 w-4 mr-2 text-purple-500" />
                    Specialties
                    {selectedSpecialty && (
                      <span className="ml-2 text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                        {selectedSpecialty}
                      </span>
                    )}
                  </h3>
                  <div className="transform transition-transform duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${isSpecialtyDropdownOpen ? "transform rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                {isSpecialtyDropdownOpen && (
                  <div className="space-y-1 max-h-48 overflow-y-auto p-2">
                    {isLoading ? (
                      <>
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                      </>
                    ) : (
                      <>
                        {specialties.map((specialty) => (
                          <div
                            key={specialty}
                            className={`cursor-pointer px-3 py-2 rounded-md transition-colors ${
                              selectedSpecialty === specialty
                                ? "bg-purple-100 text-purple-800 font-medium"
                                : "hover:bg-gray-100"
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSpecialty(
                                selectedSpecialty === specialty
                                  ? null
                                  : specialty,
                              );
                            }}
                          >
                            <span className="flex items-center">
                              <Award
                                className={`h-4 w-4 mr-2 ${selectedSpecialty === specialty ? "text-purple-600" : "text-gray-500"}`}
                              />
                              {specialty}
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Language filter */}
              <div className="mb-4 border border-gray-200 rounded-md overflow-hidden">
                <div
                  className="flex justify-between items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() =>
                    setIsLanguageDropdownOpen(!isLanguageDropdownOpen)
                  }
                >
                  <h3 className="font-semibold flex items-center text-gray-700">
                    <Globe className="h-4 w-4 mr-2 text-blue-500" />
                    Languages
                    {selectedLanguage && (
                      <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                        {selectedLanguage}
                      </span>
                    )}
                  </h3>
                  <div className="transform transition-transform duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${isLanguageDropdownOpen ? "transform rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                {isLanguageDropdownOpen && (
                  <div className="space-y-1 max-h-48 overflow-y-auto p-2">
                    {isLoading ? (
                      <>
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-full" />
                      </>
                    ) : (
                      <>
                        {languages.map((language) => (
                          <div
                            key={language}
                            className={`cursor-pointer px-3 py-2 rounded-md transition-colors ${
                              selectedLanguage === language
                                ? "bg-blue-100 text-blue-800 font-medium"
                                : "hover:bg-gray-100"
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLanguage(
                                selectedLanguage === language ? null : language,
                              );
                            }}
                          >
                            <span className="flex items-center">
                              <Globe
                                className={`h-4 w-4 mr-2 ${selectedLanguage === language ? "text-blue-600" : "text-gray-500"}`}
                              />
                              {language}
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Experience filter */}
              <div className="mb-4 border border-gray-200 rounded-md overflow-hidden">
                <div
                  className="flex justify-between items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() =>
                    setIsExperienceDropdownOpen(!isExperienceDropdownOpen)
                  }
                >
                  <h3 className="font-semibold flex items-center text-gray-700">
                    <Calendar className="h-4 w-4 mr-2 text-amber-500" />
                    Experience Level
                    {minExperience && (
                      <span className="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                        {minExperience}+ years
                      </span>
                    )}
                  </h3>
                  <div className="transform transition-transform duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${isExperienceDropdownOpen ? "transform rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                {isExperienceDropdownOpen && (
                  <div className="space-y-1 p-2">
                    {[1, 2, 5, 10].map((years) => (
                      <div
                        key={years}
                        className={`cursor-pointer px-3 py-2 rounded-md transition-colors ${
                          minExperience === years
                            ? "bg-amber-100 text-amber-800 font-medium"
                            : "hover:bg-gray-100"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setMinExperience(
                            minExperience === years ? null : years,
                          );
                        }}
                      >
                        <span className="flex items-center">
                          <Calendar
                            className={`h-4 w-4 mr-2 ${minExperience === years ? "text-amber-600" : "text-gray-500"}`}
                          />
                          {years === 1 ? "1+ year" : `${years}+ years`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Reset filters button */}
              <Button
                variant="outline"
                onClick={resetFilters}
                className="w-full bg-white hover:bg-gray-100 border-gray-300 mt-2"
              >
                Reset Filters
              </Button>
            </div>
          </div>

          <div className="w-full md:w-3/4">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredGuides.length === 0 ? (
              <div className="text-center p-10 bg-white rounded-lg border border-gray-200 shadow-sm">
                <User className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  No guides found
                </h3>
                <p className="mt-1 text-gray-500 mb-4 max-w-md mx-auto">
                  We couldn't find any guides matching your search criteria. Try adjusting your filters or search terms.
                </p>
                <Button
                  variant="outline"
                  className="mt-2 border-blue-500 text-blue-500 hover:bg-blue-50"
                  onClick={resetFilters}
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGuides.map((guide) => (
                  <Card
                    key={guide.id}
                    className="overflow-hidden hover:shadow-lg transition-shadow border border-gray-200"
                  >
                    <div className="relative h-48 overflow-hidden">
                      {guide.images && guide.images.length > 0 ? (
                        <img
                          src={guide.images[0].url}
                          alt={guide.name}
                          className="w-full h-full object-cover transition-transform hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <User className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-amber-400 px-2 py-1 rounded-full shadow-md flex items-center">
                        <Star
                          className="h-4 w-4 text-white mr-1"
                          fill="currentColor"
                        />
                        <span className="text-sm font-medium text-white">
                          {guide.averageRating
                            ? guide.averageRating.toFixed(1)
                            : "New"}
                        </span>
                      </div>
                    </div>

                    <CardHeader className="pb-2">
                      <CardTitle className="text-xl font-bold text-gray-900">
                        {guide.name}
                      </CardTitle>
                      <CardDescription className="flex items-center text-gray-600">
                        <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                        {guide.city}, {guide.country}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="pb-2">
                      <p className="text-gray-600 mb-3 text-sm line-clamp-2">
                        {truncateText(guide.description, 100)}
                      </p>
                      <div className="flex items-center text-sm text-gray-700 mb-2">
                        <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span>
                          {guide.experience}{" "}
                          {guide.experience === 1 ? "year" : "years"} of
                          experience
                        </span>
                      </div>

                      {/* Languages */}
                      {guide.languages && guide.languages.length > 0 && (
                        <div className="flex items-center text-sm text-gray-700 mb-3">
                          <Globe className="h-4 w-4 mr-2 flex-shrink-0" />
                          <span>{guide.languages.join(", ")}</span>
                        </div>
                      )}

                      {/* Specialties tags */}
                      {guide.specialties && guide.specialties.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {guide.specialties
                            .slice(0, 3)
                            .map((specialty, index) => (
                              <span
                                key={index}
                                className="bg-purple-50 text-purple-600 text-xs px-3 py-1 rounded-full border border-purple-100"
                              >
                                {specialty}
                              </span>
                            ))}
                          {guide.specialties.length > 3 && (
                            <span className="bg-gray-50 text-gray-600 text-xs px-3 py-1 rounded-full border border-gray-200">
                              +{guide.specialties.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </CardContent>

                    <CardFooter className="flex justify-between items-center border-t pt-4 mt-auto">
                      <div>
                        <div className="font-bold text-2xl text-gray-900">
                          PKR {guide.pricePerDay.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">/ day</div>
                      </div>
                      <Link to={`/guides/${guide.id}`}>
                        <Button 
                          size="sm" 
                          disabled={!guide.isAvailable}
                          className={guide.isAvailable ? "bg-blue-500 hover:bg-blue-600 text-white" : ""}
                        >
                          {guide.isAvailable ? "View Details" : "Unavailable"}
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PublicGuidesPage;
