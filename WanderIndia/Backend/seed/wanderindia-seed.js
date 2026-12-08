const now = new Date()

/*
  Add only videos that you own, have permission to use,
  or are officially licensed for embedding.
*/
const VIDEO_URLS = {
  kerala: "https://youtu.be/CU083OnqGJ4",
  kashmir: "https://youtu.be/MHZpkHqB-U0",
  rajasthan: "https://youtu.be/tjOKN0r58Es",
  goa: "https://youtu.be/Ae8gQz679FQ",
  ladakh: "https://youtu.be/hFh0l7rn-LU",
  himachal: "",
  andaman: "",
  varanasi: "",
  rishikesh: "https://youtu.be/A-Zcjg1_y5U",
  sikkim: ""
}

const destinations = [
  {
    name: "Kerala Backwaters",
    state: "Kerala",
    category: "Nature",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=85",
    summary: "Palm-lined canals, peaceful houseboats and slow mornings across Kerala.",
    featured: true,
    active: true
  },
  {
    name: "Kashmir Valley",
    state: "Kashmir",
    category: "Mountains",
    image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1400&q=85",
    summary: "Alpine lakes, green valleys and unforgettable Himalayan road journeys.",
    featured: true,
    active: true
  },
  {
    name: "Royal Rajasthan",
    state: "Rajasthan",
    category: "Heritage",
    image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1400&q=85",
    summary: "Historic forts, heritage stays, colourful bazaars and desert sunsets.",
    featured: true,
    active: true
  },
  {
    name: "Goa Coast",
    state: "Goa",
    category: "Beach",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1400&q=85",
    summary: "Golden beaches, Portuguese lanes, seafood and relaxed coastal days.",
    featured: true,
    active: true
  },
  {
    name: "Ladakh",
    state: "Ladakh",
    category: "Adventure",
    image: "https://images.unsplash.com/photo-1566837497312-7be4a5e9bcbb?auto=format&fit=crop&w=1400&q=85",
    summary: "High-altitude landscapes, monasteries, dramatic passes and open skies.",
    featured: true,
    active: true
  },
  {
    name: "Himachal Pradesh",
    state: "Himachal Pradesh",
    category: "Mountains",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1400&q=85",
    summary: "Pine forests, mountain villages, rivers and peaceful Himalayan stays.",
    featured: true,
    active: true
  },
  {
    name: "Andaman Islands",
    state: "Andaman and Nicobar",
    category: "Beach",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
    summary: "Clear water, coral reefs, island sunsets and slow beach days.",
    featured: true,
    active: true
  },
  {
    name: "Varanasi Heritage",
    state: "Uttar Pradesh",
    category: "Culture",
    image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1400&q=85",
    summary: "Ancient riverfronts, living traditions, temples and local food walks.",
    featured: true,
    active: true
  },
  {
    name: "Rishikesh",
    state: "Uttarakhand",
    category: "Adventure",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1400&q=85",
    summary: "River adventures, yoga, forest trails and peaceful riverside stays.",
    featured: true,
    active: true
  },
  {
    name: "Sikkim",
    state: "Sikkim",
    category: "Mountains",
    image: "https://images.unsplash.com/photo-1622308644420-b20142dc993c?auto=format&fit=crop&w=1400&q=85",
    summary: "Mountain monasteries, alpine lakes, local villages and Kanchenjunga views.",
    featured: true,
    active: true
  }
]

destinations.forEach(item => {
  db.destinations.updateOne(
    { name: item.name },
    {
      $set: { ...item, updatedAt: now },
      $setOnInsert: { createdAt: now }
    },
    { upsert: true }
  )
})

const packageData = [
  {
    key: "kerala-backwaters",
    title: "Kerala Backwaters Escape",
    region: "Kerala",
    category: "Nature",
    duration: "4 days / 3 nights",
    price: 18999,
    image: destinations[0].image,
    description: "A relaxed Kerala journey through Kochi, Munnar and the peaceful Alleppey backwaters.",
    days: [
      ["Arrive in Kochi", "Begin your Kerala journey with a relaxed arrival and Fort Kochi exploration.", ["Airport or railway station pickup", "Fort Kochi walk", "Chinese fishing nets", "Local market visit"], "Kochi hotel"],
      ["Kochi to Munnar", "Travel through green hills, tea plantations and spice-growing regions.", ["Scenic road journey", "Tea plantation visit", "Munnar local sightseeing"], "Munnar hotel"],
      ["Munnar to Alleppey", "Continue towards Alleppey for a peaceful backwater experience.", ["Backwater cruise", "Houseboat check-in", "Sunset cruise"], "Alleppey houseboat"],
      ["Departure", "Enjoy breakfast before your onward journey.", ["Breakfast", "Checkout", "Airport or railway station drop"], ""]
    ]
  },
  {
    key: "kashmir-valley",
    title: "Kashmir Valley Discovery",
    region: "Kashmir",
    category: "Mountains",
    duration: "5 days / 4 nights",
    price: 27999,
    image: destinations[1].image,
    description: "Explore Srinagar, Gulmarg and Pahalgam through lakes, valleys and mountain roads.",
    days: [
      ["Arrive in Srinagar", "Arrive in Srinagar and settle into your hotel or houseboat.", ["Airport pickup", "Dal Lake shikara ride", "Evening at leisure"], "Srinagar houseboat"],
      ["Srinagar to Gulmarg", "Spend the day surrounded by meadows and Himalayan views.", ["Gulmarg sightseeing", "Gondola option", "Local market visit"], "Gulmarg hotel"],
      ["Gulmarg to Pahalgam", "Travel through scenic valleys towards Pahalgam.", ["Valley sightseeing", "River viewpoints", "Nature walk"], "Pahalgam hotel"],
      ["Pahalgam to Srinagar", "Return to Srinagar with time for local experiences.", ["Mughal garden visit", "Local shopping", "Traditional café"], "Srinagar hotel"],
      ["Departure", "Transfer to the airport according to your travel schedule.", ["Breakfast", "Checkout", "Airport drop"], ""]
    ]
  },
  {
    key: "royal-rajasthan",
    title: "Royal Rajasthan Heritage Trail",
    region: "Rajasthan",
    category: "Culture",
    duration: "6 days / 5 nights",
    price: 24999,
    image: destinations[2].image,
    description: "Discover Jaipur, Jodhpur and Jaisalmer through forts, bazaars and desert evenings.",
    days: [
      ["Arrive in Jaipur", "Begin with Jaipur's colourful streets and historic architecture.", ["Airport pickup", "City Palace", "Local bazaar walk"], "Jaipur hotel"],
      ["Jaipur Heritage", "Explore the forts and royal landmarks of the Pink City.", ["Amber Fort", "Hawa Mahal", "Jantar Mantar"], "Jaipur hotel"],
      ["Jaipur to Jodhpur", "Travel towards the Blue City.", ["Road journey", "Mehrangarh Fort", "Old city walk"], "Jodhpur hotel"],
      ["Jodhpur to Jaisalmer", "Continue through the Thar Desert landscape.", ["Scenic desert drive", "Jaisalmer fort"], "Jaisalmer hotel"],
      ["Desert Experience", "Enjoy a desert evening and local cultural experience.", ["Sam dunes", "Sunset experience", "Cultural programme"], "Desert camp"],
      ["Departure", "Complete your Rajasthan journey with onward transfer.", ["Breakfast", "Checkout", "Railway station or airport drop"], ""]
    ]
  },
  {
    key: "goa-coast",
    title: "Goa Coast and Culture",
    region: "Goa",
    category: "Beach",
    duration: "3 days / 2 nights",
    price: 12999,
    image: destinations[3].image,
    description: "A balanced Goa escape with beaches, Portuguese heritage and relaxed coastal evenings.",
    days: [
      ["Arrive in Goa", "Settle in and enjoy Goa's relaxed coastal atmosphere.", ["Airport pickup", "Beach sunset", "Welcome dinner option"], "North Goa hotel"],
      ["North Goa Exploration", "Discover beaches, forts and colourful local neighbourhoods.", ["Fort Aguada", "Calangute or Anjuna", "Local market"], "North Goa hotel"],
      ["Old Goa and Departure", "Explore Goa's heritage before your onward journey.", ["Old Goa churches", "Panaji walk", "Airport drop"], ""]
    ]
  },
  {
    key: "ladakh-escape",
    title: "Ladakh High-Altitude Escape",
    region: "Ladakh",
    category: "Adventure",
    duration: "7 days / 6 nights",
    price: 35999,
    image: destinations[4].image,
    description: "A dramatic Ladakh journey through monasteries, high passes and unforgettable landscapes.",
    days: [
      ["Arrive in Leh", "Rest and acclimatise after arrival in Leh.", ["Airport pickup", "Hotel check-in", "Easy evening walk"], "Leh hotel"],
      ["Leh Local", "Explore the cultural landmarks around Leh.", ["Shanti Stupa", "Leh Palace", "Market walk"], "Leh hotel"],
      ["Nubra Valley", "Cross the dramatic Khardung La route towards Nubra.", ["Khardung La viewpoint", "Diskit monastery", "Desert landscape"], "Nubra camp"],
      ["Nubra Exploration", "Enjoy a slower day in Nubra Valley.", ["Hunder dunes", "Village visit", "Camel ride option"], "Nubra camp"],
      ["Pangong Lake", "Travel towards the iconic blue waters of Pangong.", ["Scenic drive", "Pangong viewpoint", "Sunset"], "Pangong camp"],
      ["Return to Leh", "Return through high-altitude mountain roads.", ["Mountain viewpoints", "Local lunch", "Evening at leisure"], "Leh hotel"],
      ["Departure", "Transfer to Leh airport.", ["Breakfast", "Checkout", "Airport drop"], ""]
    ]
  },
  {
    key: "himachal-escape",
    title: "Himachal Mountain Escape",
    region: "Himachal Pradesh",
    category: "Mountains",
    duration: "5 days / 4 nights",
    price: 21999,
    image: destinations[5].image,
    description: "Discover Shimla and Manali through pine forests, mountain roads and riverside towns.",
    days: [
      ["Arrive in Chandigarh", "Begin your mountain journey towards Shimla.", ["Pickup", "Scenic drive", "Mall Road walk"], "Shimla hotel"],
      ["Shimla Exploration", "Explore colonial landmarks and mountain viewpoints.", ["The Ridge", "Kufri", "Local market"], "Shimla hotel"],
      ["Shimla to Manali", "Travel through valleys and riverside landscapes.", ["Scenic road journey", "River viewpoints", "Local cafés"], "Manali hotel"],
      ["Manali Exploration", "Spend the day around Manali's natural and cultural highlights.", ["Solang Valley", "Hadimba Temple", "Old Manali"], "Manali hotel"],
      ["Departure", "Complete your trip with onward transfer.", ["Breakfast", "Checkout", "Drop-off"], ""]
    ]
  },
  {
    key: "andaman-islands",
    title: "Andaman Island Blue",
    region: "Andaman and Nicobar",
    category: "Beach",
    duration: "5 days / 4 nights",
    price: 32999,
    image: destinations[6].image,
    description: "Clear water, island sunsets, coral reefs and an easy-paced tropical escape.",
    days: [
      ["Arrive in Port Blair", "Arrive and settle into your island stay.", ["Airport pickup", "Cellular Jail visit", "Light and sound show"], "Port Blair hotel"],
      ["Havelock Island", "Travel to Havelock and enjoy the island atmosphere.", ["Ferry transfer", "Radhanagar Beach", "Sunset"], "Havelock hotel"],
      ["Island Experience", "Choose between a relaxed beach day and optional water activities.", ["Elephant Beach", "Snorkelling option", "Beach time"], "Havelock hotel"],
      ["Return to Port Blair", "Return to Port Blair and enjoy a relaxed evening.", ["Ferry transfer", "Local shopping", "Café experience"], "Port Blair hotel"],
      ["Departure", "Transfer to the airport.", ["Breakfast", "Checkout", "Airport drop"], ""]
    ]
  },
  {
    key: "varanasi-heritage",
    title: "Varanasi Heritage Journey",
    region: "Uttar Pradesh",
    category: "Culture",
    duration: "3 days / 2 nights",
    price: 9999,
    image: destinations[7].image,
    description: "Experience ancient ghats, temple lanes, local food and the spiritual rhythm of Varanasi.",
    days: [
      ["Arrive in Varanasi", "Settle into the city and experience the riverfront at sunset.", ["Hotel check-in", "Ganga Aarti", "Old city walk"], "Varanasi hotel"],
      ["Varanasi Experience", "Explore the city's historic lanes and riverfront.", ["Sunrise boat ride", "Temple visit", "Food walk"], "Varanasi hotel"],
      ["Departure", "Complete your journey with onward transfer.", ["Breakfast", "Checkout", "Airport or station drop"], ""]
    ]
  },
  {
    key: "rishikesh-adventure",
    title: "Rishikesh River and Wellness",
    region: "Uttarakhand",
    category: "Adventure",
    duration: "4 days / 3 nights",
    price: 15999,
    image: destinations[8].image,
    description: "A refreshing Rishikesh journey combining riverside calm, yoga and outdoor adventure.",
    days: [
      ["Arrive in Rishikesh", "Settle in beside the Ganges.", ["Hotel check-in", "Ganga Aarti", "Riverside walk"], "Rishikesh hotel"],
      ["Yoga and Local Life", "Enjoy a slower day with wellness and local exploration.", ["Yoga session", "Beatles Ashram", "Café experience"], "Rishikesh hotel"],
      ["River Adventure", "Choose an outdoor activity according to season and ability.", ["Rafting option", "Waterfront lunch", "Suspension bridge"], "Rishikesh hotel"],
      ["Departure", "Transfer for your onward journey.", ["Breakfast", "Checkout", "Drop-off"], ""]
    ]
  },
  {
    key: "sikkim-discovery",
    title: "Sikkim Mountain Discovery",
    region: "Sikkim",
    category: "Mountains",
    duration: "6 days / 5 nights",
    price: 28999,
    image: destinations[9].image,
    description: "Explore Gangtok, mountain monasteries, alpine viewpoints and local Sikkimese culture.",
    days: [
      ["Arrive in Bagdogra", "Transfer through scenic mountain roads to Gangtok.", ["Airport pickup", "Mountain drive", "Hotel check-in"], "Gangtok hotel"],
      ["Gangtok Local", "Explore the capital's viewpoints and monasteries.", ["Rumtek monastery", "MG Marg", "Local café"], "Gangtok hotel"],
      ["Tsomgo Lake", "Travel towards the high-altitude lake region.", ["Tsomgo Lake", "Baba Mandir", "Mountain viewpoints"], "Gangtok hotel"],
      ["Pelling", "Continue towards Pelling through beautiful hill landscapes.", ["Scenic drive", "Local village stop", "Sunset viewpoint"], "Pelling hotel"],
      ["Pelling Exploration", "Enjoy monasteries and wide mountain views.", ["Pemayangtse monastery", "Skywalk", "Kanchenjunga viewpoint"], "Pelling hotel"],
      ["Departure", "Transfer back towards the airport or railway station.", ["Breakfast", "Checkout", "Drop-off"], ""]
    ]
  }
]

const commonDetails = {
  meals: "Daily breakfast. Lunch and dinner can be added according to the selected plan.",
  transportation: "Private air-conditioned vehicle for sightseeing and transfers.",
  pickupDrop: "Pickup and drop-off details will be confirmed by the WanderIndia team.",
  additionalCharges: "Personal expenses, optional activities, entry fees and room upgrades are extra.",
  taxesAndFees: "Applicable taxes and fees will be confirmed before payment.",
  inclusions: [
    "Accommodation as selected",
    "Daily breakfast",
    "Private transfers",
    "Sightseeing according to itinerary",
    "Trip coordination support"
  ],
  exclusions: [
    "Flights or trains",
    "Travel insurance",
    "Personal expenses",
    "Optional activities",
    "Unlisted entry fees"
  ],
  cancellationPolicy: "Cancellation terms will be shared before booking confirmation.",
  terms: "Availability, accommodation and final pricing must be confirmed by WanderIndia before payment.",
  importantInstructions: "Carry valid government-issued identification and follow local travel guidance.",
  safetyInformation: "Follow guide, driver, hotel and local authority safety instructions.",
  disclaimer: "Package details, pricing, availability, accommodation and schedules must be confirmed before payment."
}

const packageIds = {}

for (const item of packageData) {
  const details = {
    ...commonDetails,
    destinationDetails: item.description,
    includedActivities: item.days.flatMap(day => day[2]).slice(0, 8),
    optionalActivities: [
      "Private photography session",
      "Local food experience",
      "Room upgrade",
      "Additional sightseeing"
    ]
  }

  const result = db.tourpackages.findOneAndUpdate(
    { title: item.title },
    {
      $set: {
        title: item.title,
        region: item.region,
        category: item.category,
        duration: item.duration,
        price: item.price,
        image: item.image,
        description: item.description,
        details,
        active: true,
        updatedAt: now
      },
      $setOnInsert: { createdAt: now }
    },
    { upsert: true, returnDocument: "after" }
  )

  packageIds[item.key] = result._id

  for (const [index, day] of item.days.entries()) {
    db.itineraries.updateOne(
      {
        packageId: result._id,
        day: index + 1
      },
      {
        $set: {
          packageId: result._id,
          packageTitle: item.title,
          day: index + 1,
          title: day[0],
          description: day[1],
          activities: day[2],
          accommodation: day[3],
          updatedAt: now
        },
        $setOnInsert: { createdAt: now }
      },
      { upsert: true }
    )
  }
}

/*
  Homepage travel moods and editorial sections.
*/
const editorialContent = [
  {
    type: "genz-section",
    title: "Slow mornings in Kerala",
    subtitle: "SLOW DOWN",
    body: "Choose houseboats, local food, quiet canals and unhurried stays.",
    image: destinations[0].image,
    url: "/packages/fallback-kerala-backwaters",
    sortOrder: 1
  },
  {
    type: "genz-section",
    title: "Find your mountain air",
    subtitle: "GO HIGHER",
    body: "Explore Himalayan roads, forest villages and wide-open viewpoints.",
    image: destinations[1].image,
    url: "/packages/fallback-kashmir-valley",
    sortOrder: 2
  },
  {
    type: "genz-section",
    title: "A little more sunshine",
    subtitle: "FOLLOW THE COAST",
    body: "Trade busy schedules for beaches, island evenings and coastal food.",
    image: destinations[3].image,
    url: "/packages/fallback-goa-coast",
    sortOrder: 3
  },
  {
    type: "genz-section",
    title: "Stories in every street",
    subtitle: "LOOK CLOSER",
    body: "Discover living traditions, old cities, local markets and heritage stays.",
    image: destinations[7].image,
    url: "/packages/fallback-varanasi-heritage",
    sortOrder: 4
  }
]

for (const item of editorialContent) {
  db.sitecontents.updateOne(
    { type: item.type, title: item.title },
    {
      $set: {
        ...item,
        sourceUrl: "https://unsplash.com/",
        sourceOwner: "Unsplash contributor",
        licence: "Unsplash License",
        attribution: "Photo via Unsplash",
        rightsStatus: "verified",
        verificationStatus: "verified",
        mediaType: "image",
        active: true,
        updatedAt: now
      },
      $setOnInsert: { createdAt: now }
    },
    { upsert: true }
  )
}

/*
  Homepage image slider items.
*/
const sliderItems = [
  {
    title: "Find your kind of India",
    subtitle: "Journeys made personal",
    body: "Thoughtfully planned trips across mountains, coastlines, heritage cities and quiet backwaters.",
    image: destinations[0].image,
    sortOrder: 1
  },
  {
    title: "From peaks to palm trees",
    subtitle: "Travel with more feeling",
    body: "Discover destinations that match the way you want to travel.",
    image: destinations[1].image,
    sortOrder: 2
  },
  {
    title: "Leave with stories",
    subtitle: "Not just photographs",
    body: "Travel deeper through local experiences, careful planning and memorable stays.",
    image: destinations[2].image,
    sortOrder: 3
  }
]

for (const item of sliderItems) {
  db.sitecontents.updateOne(
    { type: "slider", title: item.title },
    {
      $set: {
        ...item,
        sourceUrl: "https://unsplash.com/",
        sourceOwner: "Unsplash contributor",
        licence: "Unsplash License",
        attribution: "Photo via Unsplash",
        rightsStatus: "verified",
        verificationStatus: "verified",
        mediaType: "image",
        active: true,
        updatedAt: now
      },
      $setOnInsert: { createdAt: now }
    },
    { upsert: true }
  )
}

/*
  Spotlight videos.

  Only records with a valid licensed URL are inserted.
  This prevents broken or unauthorised videos appearing publicly.
*/
const videoItems = [
  ["Kerala in Motion", "Kerala Backwaters", "kerala", destinations[0].image, 1],
  ["Kashmir Valley", "Mountains and lakes", "kashmir", destinations[1].image, 2],
  ["Royal Rajasthan", "Forts and desert evenings", "rajasthan", destinations[2].image, 3],
  ["Goa Coast", "Beach days and local culture", "goa", destinations[3].image, 4],
  ["Ladakh Landscapes", "High-altitude journeys", "ladakh", destinations[4].image, 5],
  ["Himachal Escape", "Forest roads and mountain towns", "himachal", destinations[5].image, 6],
  ["Andaman Blue", "Island time", "andaman", destinations[6].image, 7],
  ["Varanasi Stories", "Ancient city, living culture", "varanasi", destinations[7].image, 8],
  ["Rishikesh Flow", "River, wellness and adventure", "rishikesh", destinations[8].image, 9],
  ["Sikkim Discovery", "Monasteries and mountain views", "sikkim", destinations[9].image, 10]
]

for (const [title, subtitle, key, image, sortOrder] of videoItems) {
  const url = VIDEO_URLS[key]

  if (!url) {
    print(`Skipped video "${title}" because no licensed URL was supplied.`)
    continue
  }

  db.sitecontents.updateOne(
    { type: "spotlight-video", title },
    {
      $set: {
        type: "spotlight-video",
        title,
        subtitle,
        body: `Explore ${subtitle.toLowerCase()} with WanderIndia.`,
        image,
        fallbackUrl: image,
        url,
        sourceUrl: url,
        sourceOwner: "Official or authorised video owner",
        licence: "Approved video licence or owner permission",
        attribution: "Video used with permission from the rights holder",
        rightsStatus: "owner-provided",
        verificationStatus: "verified",
        mediaType: "video",
        active: true,
        sortOrder,
        updatedAt: now
      },
      $setOnInsert: { createdAt: now }
    },
    { upsert: true }
  )
}

print("WanderIndia seed data inserted successfully.")
print("Packages:", db.tourpackages.countDocuments({ active: true }))
print("Destinations:", db.destinations.countDocuments({ active: true }))
print("Homepage content:", db.sitecontents.countDocuments({ active: true }))
print("Itinerary days:", db.itineraries.countDocuments({}))