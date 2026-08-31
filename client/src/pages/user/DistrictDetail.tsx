"use client"
import { useState, useEffect } from "react"
import { Link, useRoute } from "wouter"
import Navigation from "./Navigation"
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Mountain,
  Navigation as NavigationIcon,
  Compass,
  Map,
  Activity,
  ChevronRight,
  Heart,
  Share2,
  Camera,
} from "lucide-react"

// Types for our data models
interface Destination {
  id: string
  name: string
  description: string
  image: string
  district: string
  elevation: string
  bestTimeToVisit: string
  nearestTown: string
  distanceFromMajorCities: string
  activities: string[]
}

// This would ideally come from an API or database
// Here's some sample data for Gilgit District
const destinationData: Record<string, Destination[]> = {
  gilgit: [
    {
      id: "gilgit-city",
      name: "Gilgit City",
      district: "Gilgit District",
      description:
        "The capital city of Gilgit-Baltistan, featuring historic markets, beautiful bridges, and a rich cultural heritage. As the administrative center, it offers a blend of modern amenities and traditional architecture.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7b5U1J4qM7IewbriToM4IE5NGDNF9vK1GMQ&s",
      elevation: "1,500 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "0 km from Gilgit, 600 km from Islamabad",
      activities: ["Shopping at local markets", "Visit historic bridges", "Cultural tours"],
    },
    {
      id: "naltar-valley",
      name: "Naltar Valley",
      district: "Gilgit District",
      description:
        "Famous for its colorful lakes, pine forests, and Pakistan's premier ski resort. The valley is known for its breathtaking beauty and pristine natural environment.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuKxFeJlB7yuiLP-ODLt0JO5p2sFBsHt3Puw&s",
      elevation: "3,000 meters above sea level",
      bestTimeToVisit: "May to September for lakes, December to February for skiing",
      nearestTown: "Gilgita City",
      distanceFromMajorCities: "40 km from Gilgit, 640 km from Islamabad",
      activities: ["Skiing", "Trekking", "Photography", "Camping"],
    },
    {
      id: "kargah-buddha",
      name: "Kargah Buddha",
      district: "Gilgit District",
      description:
        "An ancient rock-carved Buddha figure dating back to the 7th century. This historical site offers a glimpse into the region's Buddhist past and archaeological significance.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEG_grq1lQmmPm2nOSu_nViopm92Coccfe1Q&s",
      elevation: "1,550 meters above sea level",
      bestTimeToVisit: "Year-round, best in spring and autumn",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "10 km from Gilgit, 610 km from Islamabad",
      activities: ["Historical sightseeing", "Photography", "Cultural exploration"],
    },
    {
      id: "danyor-sultanabad",
      name: "Danyor & Sultanabad",
      district: "Gilgit District",
      description:
        "Offering panoramic viewpoints of the surrounding mountains and valleys, these areas provide spectacular vistas of the Gilgit region.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSm4k702ZFbNVODx8sAKyQmEoSQOl6f4FKbtBI9zM_PE4s6BscTaBGUtIUiWsxJamXhjSo&usqp=CAU",
      elevation: "1,600 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "5 km from Gilgit, 605 km from Islamabad",
      activities: ["Scenic viewpoints", "Photography", "Local culture exploration"],
    },
    {
      id: "rakaposhi-viewpoint",
      name: "Rakaposhi Viewpoint",
      district: "Gilgit District",
      description:
        "Offers stunning views of Rakaposhi mountain (7,788m), one of the most beautiful peaks in the Karakoram range.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTE-MQ14LuvnugeCM683SsKKQNChSjccXddKg&s",
      elevation: "1,600 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "8 km from Gilgit, 608 km from Islamabad",
      activities: ["Mountain viewing", "Photography", "Sunset/sunrise watching"],
    },
    {
      id: "jutial-waterfall",
      name: "Jutial Waterfall",
      district: "Gilgit District",
      description: "A picturesque waterfall surrounded by lush greenery, offering a peaceful retreat from the city.",
      image: "https://www.pakistantravelguide.pk/wp-content/uploads/2016/04/Tilni-Waterfall.jpg",
      elevation: "1,700 meters above sea level",
      bestTimeToVisit: "April to September",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "6 km from Gilgit, 606 km from Islamabad",
      activities: ["Hiking", "Picnicking", "Photography"],
    },
    {
      id: "bagrot-valley",
      name: "Bagrot Valley",
      district: "Gilgit District",
      description:
        "A beautiful valley offering trekking routes and views of several glaciers, popular among adventure enthusiasts.",
      image: "https://talesofthehiddentrails.wordpress.com/wp-content/uploads/2019/06/62090508_461903917892677_5858527900768141312_n.jpg?w=660",
      elevation: "2,500 meters above sea level",
      bestTimeToVisit: "May to September",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "30 km from Gilgit, 630 km from Islamabad",
      activities: ["Trekking", "Glacier viewing", "Wildlife spotting", "Cultural experiences"],
    },
    {
      id: "oshikhandass-village",
      name: "Oshikhandass Village",
      district: "Gilgit District",
      description:
        "A traditional village showcasing the cultural heritage of the region, with stunning mountain backdrops.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJsEvGHPQDao_ya7cQ3lzjDaE1tNAeEHRuIQ&s",
      elevation: "1,800 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "15 km from Gilgit, 615 km from Islamabad",
      activities: ["Cultural tours", "Village walks", "Traditional crafts"],
    },
    {
      id: "singal-valley",
      name: "Singal (Singul) Valley",
      district: "Gilgit District",
      description: "A remote trekking route offering pristine natural beauty and untouched landscapes.",
      image: "https://c8.alamy.com/comp/EYYGD0/the-picturesque-lake-in-a-small-valley-below-the-mountain-peak-eastern-EYYGD0.jpg",
      elevation: "2,300 meters above sea level",
      bestTimeToVisit: "May to September",
      nearestTown: "Gilgit City",
      distanceFromMajorCities: "35 km from Gilgit, 635 km from Islamabad",
      activities: ["Trekking", "Camping", "Photography", "Nature exploration"],
    },
  ],
  // Sample data for Hunza District
  hunza: [
    {
      id: "karimabad",
      name: "Karimabad",
      district: "Hunza District",
      description:
        "The main town in Hunza, known for its UNESCO-listed forts, terraced fields, and spectacular views of Rakaposhi and other peaks.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRP4lEBnnlTFbk71XWk8mEAC5tAIW9NcA2eEg&s",
      elevation: "2,500 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Karimabad",
      distanceFromMajorCities: "100 km from Gilgit, 700 km from Islamabad",
      activities: ["Heritage site visits", "Local market shopping", "Photography", "Cultural experiences"],
    },
    {
      id: "baltit-fort",
      name: "Baltit Fort",
      district: "Hunza District",
      description:
        "A 700-year-old fort perched on a hill above Karimabad, offering insights into royal history and spectacular views.",
      image: "https://upload.wikimedia.org/wikipedia/commons/f/f3/Baltit_fort%2C_Hunza_Valley.jpg",
      elevation: "2,550 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Karimabad",
      distanceFromMajorCities: "100 km from Gilgit, 700 km from Islamabad",
      activities: ["Historical tour", "Museum visit", "Photography", "Cultural insights"],
    },
    {
      id: "attabad-lake",
      name: "Attabad Lake",
      district: "Hunza District",
      description:
        "A stunning turquoise lake formed after a landslide in 2010, now a popular tourist spot for boating and photography.",
      image: "https://www.shutterstock.com/image-photo/attabad-lake-gojal-hunza-gilgit-600nw-2281522779.jpg",
      elevation: "2,400 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Gulmit",
      distanceFromMajorCities: "120 km from Gilgit, 720 km from Islamabad",
      activities: ["Boating", "Jet skiing", "Photography", "Lakeside relaxation"],
    },
    {
      id: "khunjerab-pass",
      name: "Khunjerab Pass",
      district: "Hunza District",
      description:
        "The highest paved international border crossing in the world and the highest point on the Karakoram Highway, connecting Pakistan with China. This scenic mountain pass sits at a breathtaking altitude and offers spectacular views of surrounding mountains.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSi5zeIcuyi_jAwLd7Pds1Xtsp5N_ZvBrjK5w&s",
      elevation: "4,693 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Sost",
      distanceFromMajorCities: "160 km from Gilgit, 760 km from Islamabad",
      activities: ["Border viewing", "Photography", "Wildlife spotting", "High-altitude experience"],
    },
    {
      id: "passu-cones",
      name: "Passu Cones",
      district: "Hunza District",
      description:
        "A dramatic mountain range with distinctive sharp, cathedral-like spires that create one of the most iconic landscapes in the Karakoram. These jagged peaks are a photographer's dream and a symbol of the region's dramatic beauty.",
      image: "https://www.shutterstock.com/image-photo/fascinating-view-passu-cones-glaciers-260nw-2509006293.jpg",
      elevation: "2,500 meters above sea level (viewpoint)",
      bestTimeToVisit: "May to October",
      nearestTown: "Passu Village",
      distanceFromMajorCities: "140 km from Gilgit, 740 km from Islamabad",
      activities: ["Photography", "Hiking", "Cultural exploration", "Village visits"],
    },
  ],
  // Add more districts with their destinations as needed
  skardu: [
    {
      id: "skardu-city",
      name: "Skardu City",
      district: "Skardu District",
      description:
        "The capital of Skardu District, nestled in the Indus valley and surrounded by towering mountains. A gateway to some of the world's highest peaks, including K2.",
      image: "https://trangoadventure.com/wp-content/uploads/2023/02/skardu-baltistan.jpg",
      elevation: "2,228 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Skardu City",
      distanceFromMajorCities: "0 km from Skardu, 730 km from Islamabad",
      activities: ["Exploring local bazaars", "Visiting historical sites", "Photography", "River walks"],
    },
    {
      id: "shangrila-resort",
      name: "Shangrila Resort (Lower Kachura Lake)",
      district: "Skardu District",
      description:
        "Often called 'Heaven on Earth', featuring a heart-shaped lake and distinctive red-roofed buildings against a backdrop of snow-capped mountains.",
      image: "https://www.shutterstock.com/image-photo/shangrila-resort-lower-kachura-lake-600w-1383453536.jpg",
      elevation: "2,500 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Skardu City",
      distanceFromMajorCities: "25 km from Skardu, 755 km from Islamabad",
      activities: ["Boating on the lake", "Fine dining", "Photography", "Garden walks", "Trout fishing"],
    },
    {
      id: "deosai-plains",
      name: "Deosai National Park",
      district: "Skardu District",
      description:
        "Known as the 'Land of Giants', this is one of the highest plateaus in the world, covered with wildflowers in summer and home to the endangered Himalayan brown bear.",
      image: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/0f/30/78/2c/rama-meadows.jpg?w=1200&h=1200&s=1",
      elevation: "4,114 meters above sea level",
      bestTimeToVisit: "July to September",
      nearestTown: "Skardu City",
      distanceFromMajorCities: "80 km from Skardu, 810 km from Islamabad",
      activities: ["Wildlife watching", "Trekking", "Camping", "Photography", "Stargazing"],
    },
  ],
  diamer: [
    {
      id: "fairy-meadows",
      name: "Fairy Meadows & Nanga Parbat Base Camp",
      district: "Diamer District",
      description:
        "One of the most spectacular mountain views in the world, with mighty Nanga Parbat towering above lush green meadows.",
      image: "https://againstthecompass.com/wp-content/uploads/2017/07/nanga-parbat-base-camp-trek-1024x682.jpg",
      elevation: "3,300 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Raikot Bridge/Chilas",
      distanceFromMajorCities: "80 km from Chilas, 240 km from Gilgit, 480 km from Islamabad",
      activities: ["Trekking", "Camping", "Photography", "Stargazing", "Horse riding"],
    },
    {
      id: "babusar-pass",
      name: "Babusar Pass",
      district: "Diamer District",
      description:
        "A high mountain pass that connects Khyber Pakhtunkhwa to Gilgit-Baltistan, offering breathtaking panoramic views and serving as an alternative route to the Karakoram Highway.",
      image: "https://flypakistan.pk/assets/img/attractions/%20Babusar%20Top.jpg",
      elevation: "4,173 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Chilas",
      distanceFromMajorCities: "65 km from Chilas, 240 km from Islamabad",
      activities: ["Scenic drives", "Photography", "Mountain viewing"],
    },
  ],
  astore: [
    {
      id: "rama-lake",
      name: "Rama Lake & Meadow",
      district: "Astore District",
      description:
        "A stunning alpine lake nestled in a lush meadow surrounded by dense forests and snow-capped mountains, reflecting the majestic Nanga Parbat.",
      image: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/14/17/14/f1/second-lake.jpg?w=1200&h=-1&s=1",
      elevation: "3,300 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Astore",
      distanceFromMajorCities: "16 km from Astore, 140 km from Gilgit, 390 km from Islamabad",
      activities: ["Hiking", "Camping", "Photography", "Fishing", "Horse riding", "Picnicking"],
    },
    {
      id: "rupal-valley",
      name: "Rupal Valley & Nanga Parbat Base Camp",
      district: "Astore District",
      description:
        "Home to the mighty Rupal Face of Nanga Parbat, which at 4,500 meters is the highest mountain face in the world, offering spectacular trekking opportunities.",
      image: "https://www.apricottours.pk/wp-content/uploads/2024/08/Nanga-Parbat-Rupal-Face-4.jpg",
      elevation: "3,500 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Tarashing",
      distanceFromMajorCities: "35 km from Astore, 175 km from Gilgit",
      activities: ["Trekking", "Mountain climbing", "Photography", "Base camp expeditions"],
    },
  ],
  ghizer: [
    {
      id: "phander-valley",
      name: "Phander Valley",
      district: "Ghizer District",
      description:
        "Often called 'Little Kashmir' for its serene lake, lush green meadows, and dense forests. A peaceful paradise largely untouched by mass tourism.",
      image: "https://guidetopakistan.pk/wp-content/uploads/2021/05/Rupal-Valley-5.jpg",
      elevation: "2,850 meters above sea level",
      bestTimeToVisit: "May to October",
      nearestTown: "Gahkuch",
      distanceFromMajorCities: "170 km from Gilgit, 770 km from Islamabad",
      activities: ["Fishing", "Boating", "Hiking", "Village tours", "Photography"],
    },
    {
      id: "yasin-valley",
      name: "Yasin Valley",
      district: "Ghizer District",
      description:
        "A remote and culturally rich valley known for its hospitality, traditional lifestyle, and pristine natural beauty with terraced fields and fruit orchards.",
      image: "https://www.shutterstock.com/image-photo/beautiful-landscape-yasin-valley-pakistan-260nw-1683159160.jpg",
      elevation: "2,600 meters above sea level",
      bestTimeToVisit: "May to September",
      nearestTown: "Gahkuch",
      distanceFromMajorCities: "150 km from Gilgit, 750 km from Islamabad",
      activities: ["Cultural experiences", "Hiking", "Photography", "Fruit picking (in season)"],
    },
  ],
  // Add basic entries for other districts as well
  nagar: [
    {
      id: "hopper-glacier",
      name: "Hopper Glacier & Valley",
      district: "Nagar District",
      description:
        "A massive glacier accessible by a relatively easy trek, offering spectacular views of Spantik and Diran peaks.",
      image: "https://rozefstourism.com/wp-content/uploads/2021/07/Hoper-Glacier.png",
      elevation: "2,900 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Nagar",
      distanceFromMajorCities: "65 km from Gilgit, 665 km from Islamabad",
      activities: ["Glacier trekking", "Photography", "Camping", "Peak viewing"],
    },
  ],
  shigar: [
    {
      id: "shigar-fort",
      name: "Shigar Fort",
      district: "Shigar District",
      description:
        "A 400-year-old fort converted into a heritage hotel, showcasing remarkable Baltistani architecture and cultural heritage.",
      image: "https://i0.wp.com/ismailimail.blog/wp-content/uploads/2018/05/5af4244f6459f.jpg?fit=1200%2C720&ssl=1",
      elevation: "2,300 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Shigar Town",
      distanceFromMajorCities: "32 km from Skardu, 762 km from Islamabad",
      activities: ["Historical tour", "Cultural experiences", "Museum visits", "Architecture appreciation"],
    },
  ],
  ghanche: [
    {
      id: "hushe-valley",
      name: "Hushe Valley",
      district: "Ghanche District",
      description:
        "Gateway to some of the world's highest mountains including K2, Masherbrum, and Chogolisa, offering spectacular mountain scenery and traditional Balti villages.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxWnAGD5I_81ZB-xAVb4RWmRH2c1uSHUafDg&s",
      elevation: "3,100 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Khaplu",
      distanceFromMajorCities: "90 km from Skardu, 820 km from Islamabad",
      activities: ["Trekking", "Mountain viewing", "Cultural experiences", "Photography"],
    },
    {
      id: "khaplu-palace",
      name: "Khaplu Palace",
      district: "Ghanche District",
      description:
        "A 19th-century royal palace restored as a heritage hotel, offering a glimpse into the region's royal history with stunning mountain views and traditional Balti architecture.",
      image: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/19/ee/7f/2d/serena-khaplu-palace.jpg?w=700&h=-1&s=1",
      elevation: "2,600 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Khaplu",
      distanceFromMajorCities: "103 km from Skardu, 833 km from Islamabad",
      activities: ["Historical tour", "Cultural experiences", "Architecture appreciation", "Photography"],
    },
    {
      id: "chaqchan-mosque",
      name: "Chaqchan Mosque",
      district: "Ghanche District",
      description:
        "One of the oldest mosques in the region, built in 1370 AD, featuring beautiful wooden architecture and Islamic calligraphy that showcases the region's spiritual heritage.",
      image: "https://pakheritage.org/wp-content/uploads/2023/07/chaqchan-mosque-is-the-most-beautiful-and-oldest-mosque-in-the-region-3.jpg",
      elevation: "2,600 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Khaplu",
      distanceFromMajorCities: "103 km from Skardu, 833 km from Islamabad",
      activities: ["Historical sightseeing", "Cultural exploration", "Photography", "Spiritual visit"],
    },
  ],
  kharmang: [
    {
      id: "tolti-village",
      name: "Tolti Village & Waterfalls",
      district: "Kharmang District",
      description:
        "A picturesque village along the Indus River known for its terraced fields, fruit orchards, and stunning waterfalls cascading down the mountains.",
      image: "https://pyaraskardu.com/wp-content/uploads/2023/04/Manthokha-Waterfall-900x636.jpg",
      elevation: "2,300 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Tolti",
      distanceFromMajorCities: "55 km from Skardu, 785 km from Islamabad",
      activities: ["Waterfall viewing", "Village walks", "Cultural experiences", "Photography", "Hiking"],
    },
    {
      id: "kharmang-fort",
      name: "Kharmang Fort",
      district: "Kharmang District",
      description:
        "Historical fort overlooking the Indus River, offering insights into the region's feudal past and strategically important location.",
      image: "https://i0.wp.com/skarducity.com/php_assets/uploads/2019/02/Kharmang-Fort.jpg?resize=640%2C607&ssl=1",
      elevation: "2,350 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Tolti",
      distanceFromMajorCities: "60 km from Skardu, 790 km from Islamabad",
      activities: ["Historical sightseeing", "Photography", "Cultural exploration"],
    },
  ],
  roundu: [
    {
      id: "roundu-valley",
      name: "Roundu Valley",
      district: "Roundu District",
      description:
        "A remote valley with traditional villages perched on steep hillsides, offering magnificent views of Haramosh Peak and a glimpse into untouched Balti culture.",
      image: "https://mahraka.com/bilamik/bilamik.jpg",
      elevation: "2,400 meters above sea level",
      bestTimeToVisit: "May to September",
      nearestTown: "Dambudas",
      distanceFromMajorCities: "85 km from Skardu, 815 km from Islamabad",
      activities: ["Trekking", "Village tours", "Cultural experiences", "Photography", "Mountain viewing"],
    },
    {
      id: "haramosh-view",
      name: "Haramosh Viewpoint",
      district: "Roundu District",
      description:
        "Spectacular vantage point offering breathtaking views of Haramosh Peak (7,397m) and surrounding mountains, with incredible sunrise and sunset vistas.",
      image: "https://i.dawn.com/primary/2017/10/59d624e3beb7a.jpg",
      elevation: "2,800 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Dambudas",
      distanceFromMajorCities: "90 km from Skardu, 820 km from Islamabad",
      activities: ["Mountain viewing", "Photography", "Hiking", "Sunrise/sunset watching"],
    },
  ],
  darel: [
    {
      id: "darel-valley",
      name: "Darel Valley",
      district: "Darel District",
      description:
        "A historically significant valley known for ancient rock carvings, traditional villages, and lush forests, showcasing a blend of natural beauty and cultural heritage.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRt8jiC0i800STAwOC14IgrlRX2b7vYr3TmQ&s",
      elevation: "1,900 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Chilas",
      distanceFromMajorCities: "30 km from Chilas, 400 km from Islamabad",
      activities: ["Historical sightseeing", "Cultural exploration", "Hiking", "Rock carving tours", "Photography"],
    },
    {
      id: "darel-petroglyphs",
      name: "Darel Petroglyphs",
      district: "Darel District",
      description:
        "Collection of ancient rock art dating back thousands of years, depicting various animals, humans, and Buddhist symbols carved by ancient travelers along the Silk Road.",
      image: "https://thefridaytimes.com/digital_images/extra-large/2025-01-02/buddhist-petroglyphs-of-chilas-1735841619-8052.jpg",
      elevation: "1,950 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Chilas",
      distanceFromMajorCities: "25 km from Chilas, 395 km from Islamabad",
      activities: ["Archaeological tours", "Historical sightseeing", "Photography", "Cultural exploration"],
    },
  ],
  tangir: [
    {
      id: "tangir-valley",
      name: "Tangir Valley",
      district: "Tangir District",
      description:
        "Remote valley with pristine natural beauty, traditional villages, and rich cultural heritage, largely unexplored by mainstream tourism.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvm_n1laFvbYcK-azFRAx4fmj6qupBkoag8nCkgCQmqunAfxslWmcncboMgH6GKQtRY_Q&usqp=CAU",
      elevation: "2,100 meters above sea level",
      bestTimeToVisit: "May to September",
      nearestTown: "Chilas",
      distanceFromMajorCities: "45 km from Chilas, 415 km from Islamabad",
      activities: ["Trekking", "Village tours", "Cultural experiences", "Photography", "Nature exploration"],
    },
    {
      id: "tangir-forests",
      name: "Tangir Alpine Forests",
      district: "Tangir District",
      description:
        "Dense coniferous forests with diverse flora and fauna, offering excellent hiking and wildlife watching opportunities in a pristine natural setting.",
      image: "https://media.istockphoto.com/id/1038870630/photo/woman-standing-and-looking-at-lago-di-carezza-in-dolomites.jpg?s=612x612&w=0&k=20&c=sRbpFCJ-odpl2cQetrZaxlxL0oqAmxcjDEGN46kmGJ0=",
      elevation: "2,500 meters above sea level",
      bestTimeToVisit: "June to September",
      nearestTown: "Chilas",
      distanceFromMajorCities: "50 km from Chilas, 420 km from Islamabad",
      activities: ["Forest walks", "Wildlife watching", "Hiking", "Photography", "Camping"],
    },
  ],
  punial: [
    {
      id: "gahkuch",
      name: "Gahkuch Town",
      district: "Punial District",
      description:
        "The administrative center of Ghizer sub-division, featuring beautiful surrounding landscapes, traditional bazaars, and access to nearby valleys.",
      image: "https://lakeshorecity.com/wp-content/uploads/2023/12/exploring-nearby-villages-gahkuch-valley-lakeshore-city.jpg",
      elevation: "2,100 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Gahkuch",
      distanceFromMajorCities: "80 km from Gilgit, 680 km from Islamabad",
      activities: ["Local market shopping", "Cultural experiences", "Photography", "Valley excursions"],
    },
    {
      id: "sher-qila",
      name: "Sher Qila",
      district: "Punial District",
      description:
        "Historic fort and village with panoramic views of surrounding mountains and valleys, showcasing the region's strategic importance and cultural heritage.",
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/The_steps_to_the_Sher_Mandal_inside_Purana_Qila.jpg/1280px-The_steps_to_the_Sher_Mandal_inside_Purana_Qila.jpg",
      elevation: "2,200 meters above sea level",
      bestTimeToVisit: "April to October",
      nearestTown: "Gahkuch",
      distanceFromMajorCities: "70 km from Gilgit, 670 km from Islamabad",
      activities: ["Historical sightseeing", "Photography", "Cultural exploration", "Village walks"],
    },
  ],
}

// Emoji mapping for activities
const activityEmojis: Record<string, string> = {
  Trekking: "🥾",
  Hiking: "🚶‍♂️",
  Camping: "⛺",
  Photography: "📸",
  "Mountain viewing": "🏔️",
  "Scenic viewpoints": "🔭",
  "Cultural tours": "🏛️",
  Shopping: "🛍️",
  "Village walks": "🏘️",
  "Historical sightseeing": "🏺",
  "Cultural exploration": "🎭",
  "Wildlife spotting": "🦌",
  "Glacier viewing": "❄️",
  Skiing: "🎿",
  Picnicking: "🧺",
  Boating: "🚣‍♂️",
  "Jet skiing": "🏄‍♂️",
  "Lakeside relaxation": "🏖️",
  "Border viewing": "🚩",
  "High-altitude experience": "🧗‍♂️",
  "Museum visit": "🖼️",
  "Cultural insights": "📚",
  "Heritage site visits": "🏰",
  "Local market shopping": "🛒",
  "Exploring local bazaars": "🏪",
  "Visiting historical sites": "🗿",
  "River walks": "🌊",
  "Fine dining": "🍽️",
  "Garden walks": "🌷",
  "Trout fishing": "🎣",
  "Wildlife watching": "🦁",
  Stargazing: "✨",
  "Scenic drives": "🚗",
  "Horse riding": "🐎",
  Fishing: "🎣",
  "Village tours": "🏡",
  "Fruit picking": "🍎",
  "Cultural experiences": "👳‍♂️",
  "Mountain climbing": "🧗‍♀️",
  "Base camp expeditions": "🏕️",
  "Museum visits": "🏛️",
  "Architecture appreciation": "🏛️",
  Exploration: "🧭",
  default: "🌟",
}

// Function to get appropriate emoji for an activity
const getActivityEmoji = (activity: string): string => {
  for (const [key, emoji] of Object.entries(activityEmojis)) {
    if (activity.includes(key)) {
      return emoji
    }
  }
  return activityEmojis.default
}

// Season emoji mapping
const seasonEmojis: Record<string, string> = {
  January: "❄️",
  February: "❄️",
  March: "🌱",
  April: "🌱",
  May: "🌸",
  June: "☀️",
  July: "☀️",
  August: "☀️",
  September: "🍂",
  October: "🍂",
  November: "🍂",
  December: "❄️",
  Winter: "❄️",
  Spring: "🌱",
  Summer: "☀️",
  Autumn: "🍂",
  Fall: "🍂",
  Year: "📅",
}

// Function to get season emoji
const getSeasonEmoji = (timeString: string): string => {
  for (const [key, emoji] of Object.entries(seasonEmojis)) {
    if (timeString.includes(key)) {
      return emoji
    }
  }
  return "🗓️"
}

export default function DistrictDetail() {
  const [, params] = useRoute("/destination/:districtId")
  const districtId = params?.districtId || ""
  const [destinationsList, setDestinationsList] = useState<Destination[]>([])
  const [districtInfo, setDistrictInfo] = useState({ name: "", description: "" })
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredDestinations, setFilteredDestinations] = useState<Destination[]>([])
  const [activeFilter, setActiveFilter] = useState<string | null>(null)

  useEffect(() => {
    // In a real application, you would fetch this data from an API
    const destinations = destinationData[districtId] || []

    // If there are no destinations, create a placeholder destination
    if (destinations.length === 0 && districtId) {
      const placeholderDestination: Destination = {
        id: `${districtId}-main`,
        name: `${districtId.charAt(0).toUpperCase() + districtId.slice(1)} Main Attraction`,
        district: `${districtId.charAt(0).toUpperCase() + districtId.slice(1)} District`,
        description: "Information about this destination is being updated. Please check back soon for more details.",
        image: "/images/destinations/placeholder.jpg",
        elevation: "Information unavailable",
        bestTimeToVisit: "Information unavailable",
        nearestTown: "Information unavailable",
        distanceFromMajorCities: "Information unavailable",
        activities: ["Exploration", "Photography", "Hiking", "Cultural experiences"],
      }

      setDestinationsList([placeholderDestination])
    } else {
      setDestinationsList(destinations)
    }

    // Get district info from the district data
    const allDistricts = [
      {
        id: "gilgit",
        name: "Gilgit District",
        description:
          "Home to the capital city of Gilgit-Baltistan, featuring historic markets, beautiful valleys, and ancient cultural sites.",
      },
      {
        id: "hunza",
        name: "Hunza District",
        description:
          "Famous for its longevity, apricots, and stunning landscapes, Hunza features UNESCO-listed forts and the beautiful Attabad Lake.",
      },
      {
        id: "skardu",
        name: "Skardu District",
        description:
          "Known for its stunning lakes, historic forts, and beautiful resorts, Skardu serves as a gateway to some of the world's highest mountains.",
      },
      {
        id: "diamer",
        name: "Diamer District",
        description:
          "Famous for ancient rock carvings, stunning mountain views, and the gateway to Fairy Meadows and Nanga Parbat.",
      },
      {
        id: "ghizer",
        name: "Ghizer District",
        description:
          "Often called 'Little Kashmir' for its lush valleys and lakes, Ghizer offers remote natural beauty and historic sites.",
      },
      {
        id: "ghanche",
        name: "Ghanche District",
        description:
          "Home to traditional Balti villages and some of the most challenging trekking routes leading to major peaks.",
      },
      {
        id: "nagar",
        name: "Nagar District",
        description:
          "Known for spectacular views of Rakaposhi and impressive glaciers, offering adventurous trekking options.",
      },
      {
        id: "astore",
        name: "Astore District",
        description:
          "Features stunning meadows, lakes, and access to Nanga Parbat, with lush green valleys and breathtaking landscapes.",
      },
      {
        id: "shigar",
        name: "Shigar District",
        description: "Known for its wooden mosques, historic fort, and serving as the gateway to K2 trek.",
      },
      {
        id: "kharmang",
        name: "Kharmang District",
        description:
          "Home to beautiful waterfalls and distant views of K2, with traditional villages and cultural heritage.",
      },
      {
        id: "roundu",
        name: "Roundu District",
        description:
          "Features spectacular views of Haramosh Peak and remote valleys with traditional cultural heritage.",
      },
      {
        id: "darel",
        name: "Darel District",
        description: "Known for ancient rock carvings and traditional villages with rich cultural heritage.",
      },
      {
        id: "tangir",
        name: "Tangir District",
        description:
          "Remote area with traditional culture and unspoiled natural beauty, offering authentic experiences.",
      },
      {
        id: "punial",
        name: "Punial District",
        description: "Part of Ghizer sub-region featuring the main town of Gahkuch and historic Sher Qila.",
      },
    ]

    const district = allDistricts.find((d) => d.id === districtId)
    if (district) {
      setDistrictInfo(district)
    } else if (districtId) {
      // Create a fallback district if not found
      const fallbackDistrict = {
        id: districtId,
        name: `${districtId.charAt(0).toUpperCase() + districtId.slice(1)} District`,
        description: "Information about this district is being updated. Please check back soon for more details.",
      }
      setDistrictInfo(fallbackDistrict)
    }
  }, [districtId])

  // Filter destinations based on search term and activity filter
  useEffect(() => {
    let results = destinationsList

    if (searchTerm) {
      results = results.filter(
        (destination) =>
          destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          destination.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          destination.activities.some((activity) => activity.toLowerCase().includes(searchTerm.toLowerCase())),
      )
    }

    if (activeFilter) {
      results = results.filter((destination) =>
        destination.activities.some((activity) => activity.toLowerCase().includes(activeFilter.toLowerCase())),
      )
    }

    setFilteredDestinations(results)
  }, [searchTerm, activeFilter, destinationsList])

  // Get all unique activities from destinations
  const getAllActivities = () => {
    const allActivities = new Set<string>()
    destinationsList.forEach((destination) => {
      destination.activities.forEach((activity) => {
        // Extract main activity type (e.g., "Trekking" from "Mountain trekking")
        const mainActivity = activity.split(" ")[0]
        allActivities.add(mainActivity)
      })
    })
    return Array.from(allActivities).sort()
  }

  return (
    <>
      <Navigation />
      <div className="container mx-auto px-4 py-8 bg-gradient-to-b from-blue-50 via-sky-50 to-indigo-50 min-h-screen">
        <Link
          href="/destinations"
          className="inline-flex items-center text-[#107373] mb-6 hover:underline transition-all hover:text-[#0a5c5c]"
        >
          <ArrowLeft size={18} className="mr-2" />
          Back to all districts
        </Link>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
            <h1 className="text-3xl md:text-4xl font-bold text-[#107373] mb-2 md:mb-0">✨ {districtInfo.name} ✨</h1>
            <div className="flex items-center space-x-3">
              <button className="bg-[#107373] text-white px-4 py-2 rounded-full flex items-center hover:bg-[#0a5c5c] transition-all">
                <Heart size={16} className="mr-2" />
                Save
              </button>
              <button className="bg-white text-[#107373] border border-[#107373] px-4 py-2 rounded-full flex items-center hover:bg-sky-50 transition-all">
                <Share2 size={16} className="mr-2" />
                Share
              </button>
            </div>
          </div>
          <p className="text-gray-600 mb-6 max-w-4xl text-lg">{districtInfo.description}</p>

          <div className="flex flex-wrap gap-2 mb-2">
            <span className="bg-sky-100 text-sky-800 text-xs px-3 py-1.5 rounded-full flex items-center">
              <Map className="mr-1" size={14} />
              Northern Pakistan
            </span>
            <span className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1.5 rounded-full flex items-center">
              <Mountain className="mr-1" size={14} />
              Karakoram Range
            </span>
            <span className="bg-amber-100 text-amber-800 text-xs px-3 py-1.5 rounded-full flex items-center">
              <Camera className="mr-1" size={14} />
              Scenic Beauty
            </span>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
              <MapPin className="mr-2 text-[#107373]" size={22} />
              Destinations in {districtInfo.name} ({destinationsList.length})
            </h2>
            <div className="relative w-full md:w-auto md:min-w-[300px]">
              <input
                type="text"
                placeholder="Search destinations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#107373] focus:border-transparent"
              />
              <Compass className="absolute left-3 top-2.5 text-gray-400" size={18} />
            </div>
          </div>

          {/* Activity filters */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
              <Activity className="mr-2 text-[#107373]" size={16} />
              Filter by activity:
            </h3>
            <div className="flex flex-wrap gap-2">
              {getAllActivities().map((activity) => (
                <button
                  key={activity}
                  onClick={() => setActiveFilter(activeFilter === activity ? null : activity)}
                  className={`text-xs px-3 py-1.5 rounded-full flex items-center transition-all ${
                    activeFilter === activity ? "bg-[#107373] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  <span className="mr-1">{getActivityEmoji(activity)}</span>
                  {activity}
                </button>
              ))}
              {activeFilter && (
                <button
                  onClick={() => setActiveFilter(null)}
                  className="text-xs px-3 py-1.5 rounded-full flex items-center bg-red-100 text-red-700 hover:bg-red-200 transition-all"
                >
                  Clear filter ✖️
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Destinations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredDestinations.map((destination) => (
            <div
              key={destination.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 group"
            >
              <div className="h-56 overflow-hidden relative">
                <img
                  src={destination.image || "/placeholder.svg"}
                  alt={destination.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                  <div className="p-4 text-white">
                    <p className="text-sm font-light">Explore the beauty of</p>
                    <h3 className="text-xl font-bold">{destination.name} 🏔️</h3>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-start">
                  <span className="mr-2">{destination.name}</span>
                  {destination.name.includes("Lake") ? "🌊" : destination.name.includes("Fort") ? "🏰" : "🗻"}
                </h3>

                <p className="text-gray-600 mb-5 line-clamp-3">{destination.description}</p>

                <div className="space-y-3 mb-5">
                  <div className="flex items-start">
                    <Mountain size={18} className="text-[#107373] mt-0.5 mr-2 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{destination.elevation}</span>
                  </div>
                  <div className="flex items-start">
                    <Calendar size={18} className="text-[#107373] mt-0.5 mr-2 flex-shrink-0" />
                    <span className="text-sm text-gray-700">
                      Best time: {getSeasonEmoji(destination.bestTimeToVisit)} {destination.bestTimeToVisit}
                    </span>
                  </div>
                  <div className="flex items-start">
                    <NavigationIcon size={18} className="text-[#107373] mt-0.5 mr-2 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{destination.distanceFromMajorCities}</span>
                  </div>
                </div>

                <div className="mb-5">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Activities:</h4>
                  <div className="flex flex-wrap gap-2">
                    {destination.activities.map((activity, index) => (
                      <span
                        key={index}
                        className="bg-sky-100 text-sky-800 text-xs px-3 py-1.5 rounded-full flex items-center"
                      >
                        <span className="mr-1">{getActivityEmoji(activity)}</span>
                        {activity}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/destination/${districtId}/${destination.id}`}
                  className="inline-flex items-center text-white bg-[#107373] hover:bg-[#0a5c5c] px-4 py-2 rounded-full font-medium transition-all"
                >
                  View details
                  <ChevronRight size={18} className="ml-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* No results message */}
        {filteredDestinations.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-lg">
            <p className="text-xl text-gray-600 mb-3">😕 No destinations found</p>
            <p className="text-gray-500 mb-4">
              {searchTerm
                ? `No destinations matching "${searchTerm}"`
                : activeFilter
                  ? `No destinations with "${activeFilter}" activity`
                  : "No destinations available for this district yet"}
            </p>
            {(searchTerm || activeFilter) && (
              <button
                onClick={() => {
                  setSearchTerm("")
                  setActiveFilter(null)
                }}
                className="text-[#107373] hover:underline"
              >
                Clear filters and show all destinations
              </button>
            )}
          </div>
        )}

        {/* Related districts */}
        <div className="mt-16">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">✨ Nearby Districts ✨</h3>
          <div className="flex flex-wrap justify-center gap-3">
            {["Hunza", "Skardu", "Gilgit", "Astore", "Shigar"]
              .filter((name) => name.toLowerCase() !== districtId)
              .map((name) => (
                <Link
                  key={name}
                  href={`/destination/${name.toLowerCase()}`}
                  className="bg-white border border-gray-300 rounded-full px-4 py-2 text-sm hover:bg-[#107373] hover:text-white hover:border-transparent transition-all flex items-center"
                >
                  {name} 🏔️
                </Link>
              ))}
          </div>
        </div>

        {/* Footer info */}
        
      </div>
    </>
  )
}